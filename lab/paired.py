"""Matched PEFT experiment. The trainer never needs participants or an Ollama service.

Arms differ only in the text put in front of half the training questions:
  N  nothing                       is any lesson better than none?
  E  a worked example              the comparison the experiment was built on
  S  M's own words, shuffled       does M help by what it says, or by being there?
  M  the candidate
"""
import hashlib
import json
import os
import random
import subprocess
import time
from pathlib import Path
from statistics import mean

import core
import gym
import stats

ARMS = 'NESM'


def write(path, value):
    tmp = path.with_suffix('.tmp')
    tmp.write_text(json.dumps(value, indent=2))
    tmp.replace(path)


def scramble(text):
    """The same words in an order that says nothing. Fixed for a given lesson."""
    words = text.split()
    random.Random(core.digest(text)).shuffle(words)
    return ' '.join(words)


def banks(seed, tiny, excluded):
    # Rejection sampling preserves exact balance even across the retest.
    blocked = set(excluded)
    def sample(split, counts, offset):
        result = []
        for k in range(200):
            d = gym.Exchange(seed+offset+k, split, 3)
            for item in d.entries:
                q = item['question']
                key = (item['metadata']['kind'],item['answer'])
                if counts.get(key,0) and q not in blocked:
                    counts[key] -= 1
                    blocked.add(q)
                    result.append(item)
            if not any(counts.values()):
                random.Random(seed+offset).shuffle(result)
                return result
        raise ValueError(f'Bank exhausted {counts}')

    def quota(sizes):
        return {(k,y):n//2 for k,n in sizes.items() for y in ('yes','no')}

    n = 64 if tiny else 512
    train = sample('discover',quota(dict(chain=n,gate=n)),0)
    practice = sample('test',quota(dict(ordering=16 if tiny else 256)),300)
    sizes = {k:4 if tiny else 60 for k in core.STRUCTURAL}
    sizes.update(gate=4 if tiny else 120,ordering=4 if tiny else 120)
    pre = sample('test',quota(sizes),600)
    post = sample('test',quota(sizes),900)
    return train,practice,pre,post


def answer_logits(model, ids, mask):
    """Scores for the token after each prompt, and only that one.

    The same numbers as model(...).logits at the last real position, without building a
    vocabulary-sized row for every other position (1.2 GB for eight prompts on a 3B model).
    """
    import torch
    lm = model.get_base_model() if hasattr(model,'get_base_model') else model
    hidden = lm.model(input_ids=ids,attention_mask=mask,use_cache=False).last_hidden_state
    last = hidden[torch.arange(len(ids),device=ids.device),mask.sum(1)-1]
    return lm.lm_head(last).float()


def too_old(capability, architectures):
    """Whether a card is older than every card this PyTorch was built for.

    capability is (6,1); architectures are names such as sm_70 and sm_120.
    """
    built = [int(a[3:]) for a in architectures if a.startswith('sm_') and a[3:].isdigit()]
    return bool(built) and capability[0]*10+capability[1]<min(built)


def gpu_facts():
    import torch
    if not torch.cuda.is_available():
        return None
    free,total = torch.cuda.mem_get_info()
    facts = dict(name=torch.cuda.get_device_name(0),free=free,total=total,cuda=torch.version.cuda)
    try:
        facts['driver'] = Path('/proc/driver/nvidia/version').read_text().splitlines()[0].split('  ')[1].strip()
    except (OSError,IndexError):
        pass
    return facts


def train_arm(root, seed, arm):
    # Before torch, which reads them once.
    os.environ.setdefault('CUBLAS_WORKSPACE_CONFIG',':4096:8')
    import torch
    import transformers as hf
    import peft
    root = Path(root)
    config = json.loads((root/'plan.json').read_text())
    tiny = config['profile']=='cpu-check'
    knobs = {**dict(lr=1e-4,rank=16,alpha=32,batch=16,micro=2,epochs=1),**config.get('knobs',{})}
    directory = root/f'{seed}-{arm}'
    directory.mkdir()
    parent = os.getppid()
    metrics = dict(seed=seed,arm=arm,torch=torch.__version__,transformers=hf.__version__,
                   peft=peft.__version__,losses=[],grad_norms=[],knobs=knobs,
                   device=os.getenv('CUDA_VISIBLE_DEVICES','cpu'),gpu=None if tiny else gpu_facts())
    def progress(phase,done=0,total=0):
        # The supervisor is gone, so nobody will collect this and it holds the GPU.
        if os.getppid()!=parent:
            raise SystemExit('The supervisor stopped')
        metrics.update(phase=phase,done=done,total=total,updated=time.time())
        write(directory/'status.json',metrics)
    progress('Loading')
    hf.set_seed(seed)
    torch.use_deterministic_algorithms(True,warn_only=True)
    if tiny:
        torch.set_num_threads(2)
        model = hf.Qwen2ForCausalLM(hf.Qwen2Config(
            vocab_size=260,hidden_size=32,intermediate_size=64,num_hidden_layers=1,
            num_attention_heads=4,num_key_value_heads=2,max_position_embeddings=1024))
        def encode(text):
            return [v+1 for v in text.encode()]
        def prompt(text):
            return encode('User: '+text+'\nAssistant:')
        answers = [encode(x) for x in ('N','Y')]
    else:
        if not torch.cuda.is_available():
            raise RuntimeError('No CUDA device. Check nvidia-smi and the driver.')
        if too_old(torch.cuda.get_device_capability(0),torch.cuda.get_arch_list()):
            raise RuntimeError(f'PyTorch {torch.__version__} has dropped {torch.cuda.get_device_name(0)}. '
                               'Install lab/requirements-train.txt and set BZA_TRAIN_PYTHON.')
        # Emulated on cards before Ampere: slow, and the same arithmetic.
        if not torch.cuda.is_bf16_supported():
            raise RuntimeError('Select a BF16-capable CUDA device')
        source = config['model']
        tok = hf.AutoTokenizer.from_pretrained(source,local_files_only=True)
        dtype = 'dtype' if int(hf.__version__.split('.')[0])>=5 else 'torch_dtype'
        model = hf.AutoModelForCausalLM.from_pretrained(source,local_files_only=True,use_safetensors=True,
                    attn_implementation='sdpa',**{dtype:torch.bfloat16}).to('cuda')
        def prompt(text):
            return tok.apply_chat_template([dict(role='user',content=text)],tokenize=True,
                                           add_generation_prompt=True,return_dict=False)
        answers = [tok.encode(x,add_special_tokens=False) for x in ('N','Y')]
    if any(len(x)!=1 for x in answers) or answers[0]==answers[1]:
        raise ValueError('Use a tokenizer with distinct single-token N and Y answers')
    choices = [x[0] for x in answers]
    metrics['answer_ids'] = choices
    train,interference,pre,post = banks(seed,tiny,config['exclude'])
    metrics['banks'] = [core.digest(b) for b in (train,interference,pre,post)]
    lesson = config['lessons'][arm]
    shown = set(random.Random(seed).sample(range(len(train)),len(train)//2))
    metrics['schedule'] = core.digest(sorted(shown))
    def encode_item(example,card=''):
        text = (card+'\n' if card else '')+example['question']+'\nReply Y for yes or N for no.'
        tokens = prompt(text)
        if len(tokens)+1>1024:
            raise ValueError('Lesson exceeds context. Shorten before starting both arms.')
        return tokens, choices[int(example['answer']=='yes')]

    def pad(batch):
        ids = torch.nn.utils.rnn.pad_sequence([torch.tensor(t) for t in batch],batch_first=True)
        lengths = torch.tensor([len(t) for t in batch])
        return ids.to(model.device), (torch.arange(ids.size(1))<lengths[:,None]).to(model.device)

    @torch.no_grad()
    def assess(bank,phase,card=''):
        model.eval()
        results = {}
        records = []
        for i in range(0,len(bank),8):
            items = bank[i:i+8]
            ids,mask = pad([encode_item(e,card)[0] for e in items])
            margin = answer_logits(model,ids,mask)[:,choices].diff(dim=1)[:,0].tolist()
            for item,m in zip(items,margin):
                answer = 'yes' if m>0 else 'no'
                score = gym.Exchange.score_answer(answer,item)
                results.setdefault(item['metadata']['kind'],[]).append(score)
                records.append([core.digest(item['question']),answer,score,round(m,4),
                                item['metadata']['kind'],item['metadata']['group']])
            if i%40==0:
                progress(phase,i+len(items),len(bank))
        write(directory/(phase+'.json'),records)
        metrics[phase] = {k:mean(v) for k,v in results.items()}
        metrics[phase]['structural'] = mean(metrics[phase][k] for k in core.STRUCTURAL)
        # Near 0 or 1, accuracy is the balance of the bank and not an ability.
        metrics[phase]['said_yes'] = mean(r[1]=='yes' for r in records)

    assess(pre,'baseline')
    assess(post,'baseline_after')
    if lesson:
        # Can the model use the lesson when it is in front of it, before any training?
        assess(pre,'baseline_shown',lesson)
    hf.set_seed(seed)
    # No dropout. Prompts of different lengths draw different masks from one seed, which
    # is noise between arms that nothing in the comparison can remove.
    model = peft.get_peft_model(model,peft.LoraConfig(
        task_type='CAUSAL_LM',r=knobs['rank'],lora_alpha=knobs['alpha'],lora_dropout=0.0,
        target_modules=['q_proj','v_proj'],bias='none'))
    params = [p for p in model.parameters() if p.requires_grad]
    metrics['trainable'] = sum(p.numel() for p in params)
    initial = [p.detach().cpu().clone() for p in params]
    metrics['initial'] = hashlib.sha256(b''.join(p.float().numpy().tobytes() for p in initial)).hexdigest()
    optimizer = torch.optim.AdamW(params,lr=knobs['lr'])
    size,micro = knobs['batch'],knobs['micro']
    def fit(bank,stage,epochs=1):
        model.train()
        metrics[stage+'_tokens'] = 0
        steps = len(bank)//size*epochs
        for step in range(steps):
            i = step*size%len(bank)
            optimizer.zero_grad(set_to_none=True)
            total = 0
            for j in range(i,i+size,micro):
                batch = [encode_item(bank[t],lesson if stage=='train' and t in shown else '')
                         for t in range(j,j+micro)]
                # The answer is never fed in. Only the token after the prompt is scored.
                ids,mask = pad([x for x,_ in batch])
                metrics[stage+'_tokens'] += int(mask.sum())
                target = torch.tensor([y for _,y in batch],device=ids.device)
                loss = torch.nn.functional.cross_entropy(answer_logits(model,ids,mask),target)*micro/size
                if not torch.isfinite(loss):
                    raise ValueError('Nonfinite loss')
                loss.backward()
                total += loss.detach().item()
            norm = torch.nn.utils.clip_grad_norm_(params,float('inf')).item()
            if not 0<norm<float('inf'):
                raise ValueError(f'Gradient norm {norm}')
            optimizer.step()
            metrics['losses'].append(total)
            metrics['grad_norms'].append(norm)
            progress(stage,step+1,steps)
        model.save_pretrained(directory/stage,safe_serialization=True)
        metrics[stage+'_moved'] = sum(((p.detach().cpu()-v).float()**2).sum().item()
                                      for p,v in zip(params,initial))**.5

    fit(train,'train',1 if tiny else knobs['epochs'])
    if not metrics['train_moved']:
        raise ValueError('Adapter did not change')
    assess(pre,'transfer')
    if lesson:
        assess(pre,'transfer_shown',lesson)
    fit(interference,'interference')
    assess(post,'retention')
    if not tiny:
        metrics['peak_memory'] = torch.cuda.max_memory_allocated()
    progress('complete')


def groups_of(root, seed, arm, phase):
    out = {}
    for _,_,score,_,kind,group in json.loads((root/f'{seed}-{arm}'/(phase+'.json')).read_text()):
        if kind in core.STRUCTURAL:
            out.setdefault(kind,{}).setdefault(group,[]).append(score)
    return {k:{g:mean(v) for g,v in d.items()} for k,d in out.items()}


def summarize(root, plan):
    arms = [a for a in ARMS if a in plan['lessons']]
    runs = {(s,a):json.loads((root/f'{s}-{a}'/'status.json').read_text()) for s in plan['seeds'] for a in arms}
    pairs = []
    for seed in plan['seeds']:
        e,m = runs[seed,'E'],runs[seed,'M']
        for arm in arms:
            for key in ('initial','banks','schedule'):
                if runs[seed,arm][key]!=e[key]:
                    raise ValueError('Unmatched '+key)
            # One untouched model, asked the same things. Two cards may round one item apart.
            if abs(runs[seed,arm]['baseline']['structural']-e['baseline']['structural'])>.01:
                raise ValueError('Unmatched baseline. The arms did not start from one model.')
        result = dict(seed=seed,input_token_gap=m['train_tokens']-e['train_tokens'])
        for stage in ('transfer','retention'):
            result[stage] = {k:m[stage][k]-e[stage][k] for k in e[stage]}
        pairs.append(result)

    def gain(seed,arm,stage='transfer',kind='structural'):
        base = 'baseline' if stage=='transfer' else 'baseline_after'
        return runs[seed,arm][stage][kind]-runs[seed,arm][base][kind]
    learned = {a:stats.contrast([gain(s,a) for s in plan['seeds']]) for a in arms}
    # Gain that is left after unrelated training, each bank against its own baseline.
    kept = {a:stats.contrast([gain(s,a,'retention') for s in plan['seeds']]) for a in arms}
    against = {a:stats.contrast([runs[s,'M']['transfer']['structural']-runs[s,a]['transfer']['structural']
                                 for s in plan['seeds']]) for a in arms if a!='M'}
    spread = {}
    try:
        for seed in plan['seeds']:
            e,m = (groups_of(root,seed,a,'transfer') for a in 'EM')
            for kind in e:
                spread.setdefault(kind,[]).extend(m[kind][g]-e[kind][g] for g in e[kind])
    except (OSError,ValueError):
        spread = {}
    delta = mean(p['transfer']['structural'] for p in pairs)
    # Whether M did worse than E elsewhere. Only a loss the seeds agree on counts: a fixed
    # three-point limit on 120 yes/no items failed two good lessons in five by chance.
    other = {k:stats.contrast([p['transfer'][k] for p in pairs]) for k in ('gate','ordering')}
    checks = dict(
        real_model=plan['profile']!='cpu-check',
        all_controls='N' in arms and 'S' in arms,
        learned_something=learned['M']['above'],
        five_points=delta>=.05,
        above_every_control=bool(against) and all(c['above'] for c in against.values()),
        no_harm=all(c['ci95'][1]>=0 if c['ci95'] else c['mean']>=-.03 for c in other.values()))
    return dict(pairs=pairs,delta=delta,retained=mean(p['retention']['structural'] for p in pairs),
                learned=learned,kept=kept,against=against,other=other,
                puzzle_ci95=stats.bank_interval(spread) if spread else None,
                checks=checks,screen=all(checks.values()))
