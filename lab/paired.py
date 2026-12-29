"""Matched PEFT experiment. The trainer never needs participants or an Ollama service."""
import json
import os
import random
import time
from pathlib import Path
from statistics import mean

import core
import gym


def write(path, value):
    tmp = path.with_suffix('.tmp')
    tmp.write_text(json.dumps(value, indent=2))
    tmp.replace(path)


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


def train_arm(root, seed, arm):
    import torch
    import transformers as hf
    import peft
    root = Path(root)
    config = json.loads((root/'plan.json').read_text())
    tiny = config['profile']=='cpu-check'
    directory = root/f'{seed}-{arm}'
    directory.mkdir()
    metrics = dict(seed=seed,arm=arm,torch=torch.__version__,transformers=hf.__version__,
                   peft=peft.__version__,losses=[],device=os.getenv('CUDA_VISIBLE_DEVICES','cpu'))
    def progress(phase,done=0,total=0):
        metrics.update(phase=phase,done=done,total=total,updated=time.time())
        write(directory/'status.json',metrics)
    progress('Loading')
    hf.set_seed(seed)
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
        if not torch.cuda.is_available() or not torch.cuda.is_bf16_supported():
            raise RuntimeError('Select a BF16-capable CUDA device')
        source = config['model']
        tok = hf.AutoTokenizer.from_pretrained(source,local_files_only=True)
        model = hf.AutoModelForCausalLM.from_pretrained(source,torch_dtype=torch.bfloat16,
                    local_files_only=True,use_safetensors=True).to('cuda')
        def prompt(text):
            return tok.apply_chat_template([dict(role='user',content=text)],
                                           tokenize=True,add_generation_prompt=True)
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
    def assess(bank,phase):
        model.eval()
        results = {}
        records = []
        for i in range(0,len(bank),8):
            items = bank[i:i+8]
            batch = [encode_item(e)[0] for e in items]
            ids,mask = pad(batch)
            logits = model(input_ids=ids,attention_mask=mask,use_cache=False).logits
            last = logits[torch.arange(len(batch),device=ids.device),mask.sum(1)-1]
            for item,c in zip(items,last[:,choices].argmax(1).tolist()):
                kind = item['metadata']['kind']
                answer = ('no','yes')[c]
                score = gym.Exchange.score_answer(answer,item)
                results.setdefault(kind,[]).append(score)
                records.append([core.digest(item['question']),answer,score])
            if i%40==0:
                progress(phase,i+len(items),len(bank))
        write(directory/(phase+'.json'),records)
        metrics[phase] = {k:mean(v) for k,v in results.items()}
        metrics[phase]['structural'] = mean(metrics[phase][k] for k in core.STRUCTURAL)

    assess(pre,'baseline')
    assess(post,'baseline_after')
    hf.set_seed(seed)
    model = peft.get_peft_model(model,peft.LoraConfig(
        task_type='CAUSAL_LM',r=16,lora_alpha=32,lora_dropout=0.05,
        target_modules=['q_proj','v_proj'],bias='none'))
    params = [p for p in model.parameters() if p.requires_grad]
    initial = [p.detach().cpu().clone() for p in params]
    import hashlib
    metrics['initial'] = hashlib.sha256(b''.join(p.float().numpy().tobytes() for p in initial)).hexdigest()
    optimizer = torch.optim.AdamW(params,lr=1e-4)
    def fit(bank,stage):
        model.train()
        metrics[stage+'_tokens'] = 0
        for i in range(0,len(bank),16):
            optimizer.zero_grad(set_to_none=True)
            total = 0
            for j in range(i,i+16,2):
                batch = [encode_item(bank[t],lesson if stage=='train' and t in shown else '')
                         for t in (j,j+1)]
                ids,mask = pad([x+[y] for x,y in batch])
                metrics[stage+'_tokens'] += int(mask.sum())
                labels = torch.full_like(ids,-100)
                for b,(x,y) in enumerate(batch):
                    labels[b,len(x)] = y
                loss = model(input_ids=ids,attention_mask=mask,labels=labels,use_cache=False).loss/8
                if not torch.isfinite(loss):
                    raise ValueError('Nonfinite loss')
                loss.backward()
                total += loss.detach().item()
            optimizer.step()
            metrics['losses'].append(total)
            progress(stage,i//16+1,len(bank)//16)
        model.save_pretrained(directory/stage,safe_serialization=True)

    fit(train,'train')
    if all(torch.equal(p.detach().cpu(),v) for p,v in zip(params,initial)):
        raise ValueError('Adapter did not change')
    assess(pre,'transfer')
    fit(interference,'interference')
    assess(post,'retention')
    progress('complete')


def summarize(root, plan):
    pairs = []
    for seed in plan['seeds']:
        e,m = [json.loads((root/f'{seed}-{arm}'/'status.json').read_text()) for arm in 'EM']
        for key in ('initial','banks','schedule'):
            if e[key]!=m[key]:
                raise ValueError('Unmatched '+key)
        result = dict(seed=seed,input_token_gap=m['train_tokens']-e['train_tokens'])
        for stage in ('transfer','retention'):
            result[stage] = {k:m[stage][k]-e[stage][k] for k in e[stage]}
        pairs.append(result)
    avg = {k:mean(p['transfer'][k] for p in pairs) for k in ('structural','gate','ordering')}
    screen = (plan['profile']!='cpu-check' and avg['structural']>=.05
              and sum(p['transfer']['structural']>0 for p in pairs)>=2
              and min(avg['gate'],avg['ordering'])>=-.03)
    return dict(pairs=pairs,delta=avg['structural'],screen=screen,
                retained=mean(p['retention']['structural'] for p in pairs))
