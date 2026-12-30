"""Positive control: can this student learn the task at all, if it may show its working?

The paired experiment trains one token, Y or N, so the student has to price every good,
add up two stocks and compare them inside a single step. This trains the same student on the
same questions twice. One copy sees only the answer. The other sees the working written out.
Both are then asked to answer the same unseen questions in their own words.

  python lab/working.py OUT --model DIR [--epochs 3] [--seed 41]

It is a check of the instrument, not a comparison of lessons.
"""
import argparse
import json
import os
import random
import re
import time
from pathlib import Path
from statistics import mean

import core
import gym
import jobs
import paired


def solve(item):
    """The working for one question, from its own numbers, and the answer it leads to."""
    meta = item['metadata']
    if meta['kind']=='ordering':
        return None
    start,target,moves = (list(map(tuple,meta['moves'])) if k=='moves' else meta[k]
                          for k in ('start','target','moves'))
    # The first good costs 1. Each trade that makes a new good out of a priced one prices it.
    price = {0:1}
    while len(price)<len(start):
        for move in moves:
            new = [i for i,n in enumerate(move) if n==1 and i not in price]
            paid = [i for i,n in enumerate(move) if n<0]
            if len(new)==1 and len(paid)==1 and paid[0] in price:
                price[new[0]] = -move[paid[0]]*price[paid[0]]
    names = 'ABCD'
    weights = [price[i] for i in range(len(start))]
    def total(stock):
        parts = [n*w for n,w in zip(stock,weights)]
        return sum(parts),'+'.join(f'{n}*{w}' for n,w in zip(stock,weights))+' = '+'+'.join(map(str,parts))+f' = {sum(parts)}'
    (a,left),(b,right) = total(start),total(target)
    text = 'Prices '+', '.join(f'{names[i]} {w}' for i,w in enumerate(weights))
    text += f'. Start {left}. Target {right}. '
    if a!=b:
        return text+'The totals differ. N','no'
    text += 'The totals are equal. '
    if any(tuple(-n for n in m) in moves for m in moves):
        return text+'Trades run both ways. Y','yes'
    # A chain that runs one way: the last trade makes C, the first has to cover B and those C.
    last = target[2]-start[2]
    first = target[1]-start[1]-last*moves[1][1]
    text += f'Trades run one way. Trades needed {first} and {last}. '
    ok = first>=0 and last>=0
    return text+('None is negative. Y' if ok else 'One is negative. N'),'yes' if ok else 'no'


def read(text):
    found = re.findall(r'\b[YN]\b',text)
    return {'Y':'yes','N':'no'}.get(found[-1]) if found else None


def run(out, source, seed, epochs, style, lr=1e-4, batch=16, micro=2, limit=None):
    os.environ.setdefault('CUBLAS_WORKSPACE_CONFIG',':4096:8')
    import peft
    import torch
    import transformers as hf
    began = time.time()
    tok = hf.AutoTokenizer.from_pretrained(source,local_files_only=True)
    dtype = 'dtype' if int(hf.__version__.split('.')[0])>=5 else 'torch_dtype'
    model = hf.AutoModelForCausalLM.from_pretrained(source,local_files_only=True,use_safetensors=True,
                attn_implementation='sdpa',**{dtype:torch.bfloat16}).to('cuda')
    train,_,test,_ = paired.banks(seed,False,[])
    if limit:
        train,test = train[:limit],test[:limit]
    ask = {'answer':'\nReply Y for yes or N for no.',
           'working':'\nShow your working, then end with Y for yes or N for no.'}[style]
    def prompt(item):
        return tok.apply_chat_template([dict(role='user',content=item['question']+ask)],tokenize=True,
                                       add_generation_prompt=True,return_dict=False)
    def target(item):
        text = solve(item)[0] if style=='working' else ('Y' if item['answer']=='yes' else 'N')
        return tok.encode(text,add_special_tokens=False)+[tok.eos_token_id]

    @torch.no_grad()
    def assess():
        model.eval()
        records = []
        order = sorted(test,key=lambda e: len(e['question']))
        for i in range(0,len(order),48):
            items = order[i:i+48]
            rows = [prompt(e) for e in items]
            n = max(map(len,rows))
            ids = torch.tensor([[tok.pad_token_id]*(n-len(r))+r for r in rows],device='cuda')
            mask = torch.tensor([[0]*(n-len(r))+[1]*len(r) for r in rows],device='cuda')
            made = model.generate(input_ids=ids,attention_mask=mask,do_sample=False,temperature=None,
                                  top_p=None,top_k=None,pad_token_id=tok.pad_token_id,
                                  max_new_tokens=160 if style=='working' else 4)
            for e,text in zip(items,tok.batch_decode(made[:,n:],skip_special_tokens=True)):
                own = solve(e)
                sums = lambda s: re.findall(r'= (\d+)\.',s)
                records.append(dict(id=core.digest(e['question']),kind=e['metadata']['kind'],
                    group=e['metadata']['group'],said=read(text),right=read(text)==e['answer'],text=text,
                    prices=None if not own else text.split('.')[0]==own[0].split('.')[0],
                    totals=None if not own else sums(text)==sums(own[0])))
        def score(key):
            kinds = sorted({r['kind'] for r in records})
            by = {k:[r[key] for r in records if r['kind']==k] for k in kinds}
            return {k:round(mean(v),4) for k,v in by.items() if None not in v}
        result = {k:score(k) for k in ('right','prices','totals')}
        result['structural'] = round(mean(result['right'].get(k,0) for k in core.STRUCTURAL),4)
        result['no_answer'] = round(mean(r['said'] is None for r in records),4)
        return result,records

    status = dict(style=style,seed=seed,epochs=epochs,lr=lr,revision=jobs.revision(),code=jobs.code(),
                  weights=weights(source),gpu=paired.gpu_facts(),losses=[],grad_norms=[])
    hf.set_seed(seed)
    status['before'],_ = assess()
    model = peft.get_peft_model(model,peft.LoraConfig(task_type='CAUSAL_LM',r=16,lora_alpha=32,
        lora_dropout=0.0,target_modules=['q_proj','v_proj'],bias='none'))
    params = [p for p in model.parameters() if p.requires_grad]
    optimizer = torch.optim.AdamW(params,lr=lr)
    model.train()
    tokens = 0
    for epoch in range(epochs):
        order = random.Random(seed+epoch).sample(train,len(train))
        for i in range(0,len(order)-batch+1,batch):
            chunk = [(prompt(e),target(e)) for e in order[i:i+batch]]
            graded = sum(len(t) for _,t in chunk)
            total = 0
            for j in range(0,batch,micro):
                rows = chunk[j:j+micro]
                n = max(len(p)+len(t) for p,t in rows)
                ids = torch.tensor([p+t+[tok.pad_token_id]*(n-len(p)-len(t)) for p,t in rows],device='cuda')
                mask = torch.tensor([[1]*(len(p)+len(t))+[0]*(n-len(p)-len(t)) for p,t in rows],device='cuda')
                # Only the student's own words are graded. Each is predicted from the one before.
                labels = torch.tensor([[-100]*len(p)+t+[-100]*(n-len(p)-len(t)) for p,t in rows],device='cuda')
                lm = model.get_base_model()
                hidden = lm.model(input_ids=ids,attention_mask=mask,use_cache=False).last_hidden_state[:,:-1]
                keep = labels[:,1:]!=-100
                loss = torch.nn.functional.cross_entropy(lm.lm_head(hidden[keep]).float(),
                            labels[:,1:][keep],reduction='sum')/graded
                loss.backward()
                total += loss.item()
                tokens += int(mask.sum())
            status['grad_norms'].append(round(torch.nn.utils.clip_grad_norm_(params,float('inf')).item(),4))
            optimizer.step()
            optimizer.zero_grad(set_to_none=True)
            status['losses'].append(round(total,4))
            paired.write(out/f'{seed}-{style}.json',status)
    status['after'],records = assess()
    status.update(tokens=tokens,seconds=round(time.time()-began),
                  peak_memory=torch.cuda.max_memory_allocated(),done=True)
    paired.write(out/f'{seed}-{style}-answers.json',records)
    paired.write(out/f'{seed}-{style}.json',status)


def weights(source):
    import models
    return {p.name:models.digest(p) for p in sorted(Path(source).glob('*.safetensors'))}


def main():
    p = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    p.add_argument('out',type=Path)
    p.add_argument('--model',required=True)
    p.add_argument('--seed',type=int,default=41)
    p.add_argument('--epochs',type=int,default=3)
    p.add_argument('--styles',nargs='+',choices=['answer','working'],default=['answer','working'])
    p.add_argument('--limit',type=int,help='a short run, to test the machinery')
    args = p.parse_args()
    args.out.mkdir(parents=True,exist_ok=True)
    for style in args.styles:
        run(args.out,args.model,args.seed,args.epochs,style,limit=args.limit)


if __name__=='__main__':
    main()
