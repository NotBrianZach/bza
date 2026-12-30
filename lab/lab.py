"""Local CLI. Run from a checkout or via nix run .#lab."""
import argparse
import concurrent.futures
import json
import os
import random
import signal
import sys
import time
import urllib.request
from pathlib import Path

import core
import jobs
import models
from gym import Exchange


def model_digest(model, ports):
    names = {model, model+':latest'}
    ids = set()
    for port in ports:
        with urllib.request.urlopen(f'http://127.0.0.1:{port}/api/tags', timeout=30) as response:
            models = json.load(response)['models']
        match = next((m for m in models if m['name'] in names),None)
        if not match:
            raise ValueError(f'Missing {model} on port {port}. Run ollama pull {model}')
        ids.add(match['digest'])
    if len(ids)!=1:
        raise ValueError('Ollama endpoints have different model weights')
    return ids.pop()


def generate(port, model, prompt, seed, invent=False):
    payload = dict(model=model, stream=False, messages=[dict(role='user',content=prompt)],
                   options=dict(temperature=0.8 if invent else 0, seed=seed,
                                num_ctx=8192, num_predict=300 if invent else 256))
    req = urllib.request.Request(f'http://127.0.0.1:{port}/api/chat',
                                 data=json.dumps(payload).encode(),
                                 headers={'Content-Type':'application/json'})
    with urllib.request.urlopen(req, timeout=600) as response:
        result = json.load(response)
    return result['message']['content']


def invent(db, args):
    weights = model_digest(args.model,args.ports)
    data = Exchange(args.seed,'discover',2)
    examples = '\n'.join(f"{e['question']} {e['answer']} (moves: {e['metadata']['steps']})"
                         for e in data.entries[:48])
    prompt = (examples + '\nInvent a reusable trick for a stranger facing unfamiliar machines. '
              'Name it, explain how to construct it from the rules, and include a counterexample '
              'to overusing it. Only the lesson, under 100 words.')
    for i in range(args.count):
        seed = args.seed+i
        text = generate(args.ports[i%len(args.ports)],args.model,prompt,seed,True)
        print(core.propose(db,args.model,text,dict(prompt=prompt,seed=seed,weights=weights)),flush=True)


def prepare(db, args):
    cards = {r['id']:r['body'] for r in db.execute('SELECT * FROM cards')}
    if args.command=='rank':
        lessons = {k:core.EXAMPLE+cards[k] for k in args.cards}
    elif args.command=='trial':
        lessons = {'Ø':'','E':core.CONTROL,'H':core.HUMAN,
                   'M':core.EXAMPLE+cards[args.card],'A':core.EXAMPLE+args.ablation}
    else:
        lessons = {'practice':cards[args.card] if args.card else ''}
    if args.model == 'Human':
        raise ValueError('Human is reserved for the practice UI')
    meta = dict(weights=model_digest(args.model,args.ports),source=core.digest([Path(__file__).with_name(n).read_text()
                                    for n in ('gym.py','core.py','lab.py')]),
                python=sys.version, card=getattr(args,'card',None))
    return core.create(db,args.model,args.command,args.env,args.seed,args.pairs,lessons,meta)


def run(db, key, ports):
    row = core.study(db,key)
    if row['learner']=='Human':
        raise ValueError('Resume human practice in the browser')
    data = core.bank(row['env'],row['seed'],row['phase'],row['pairs'])
    manifest = json.loads(row['manifest'])
    if model_digest(row['learner'],ports)!=manifest['weights']:
        raise ValueError('Model digest changed since run creation')
    if manifest['source'] != core.digest([Path(__file__).with_name(n).read_text()
                                          for n in ('gym.py','core.py','lab.py')]):
        raise ValueError('Runner changed. Resume from the original checkout.')
    if core.digest([data[i]['question'] for i in range(len(data))]) != manifest['bank']:
        raise ValueError('Generator drift')
    arms = list(json.loads(row['lessons']))
    done = set(map(tuple, db.execute('SELECT arm,idx FROM attempts WHERE study=?',(key,))))
    print('Run',key,'·',row['size']*len(arms),'attempts',flush=True)

    def work(worker):
        conn = core.connect()
        try:
            for i in range(worker,row['size'],len(ports)):
                order = arms.copy()
                random.Random(row['seed']+i).shuffle(order)
                for arm in order:
                    if (arm,i) in done:
                        continue
                    obs = core.observe(row,arm,i)
                    fmt = 'YES or NO' if obs['binary'] else 'the numeric answer'
                    prompt = (obs['lesson']+'\n'+obs['question']+
                              f'\nEnd with only {fmt} on the last line.')
                    start = time.monotonic()
                    raw = generate(ports[worker],row['learner'],prompt,row['seed']+i)
                    core.submit(conn,row,arm,i,raw,time.monotonic()-start)
        finally:
            conn.close()

    with concurrent.futures.ThreadPoolExecutor(len(ports)) as pool:
        list(pool.map(work,range(len(ports))))
    report(db,row)


def report(db,row):
    result = core.progress(db,row)
    if 'transfer' in result:
        t = result['transfer']
        t['ci95'] = core.interval(t)
        t.pop('groups')
        t['screen'] = t['delta'] >= .05 and t['ci95'][0]>0 and t['slices']['gate'] >= -.03
    print(json.dumps(result,indent=2))


def project(db, key):
    # Run inside a configured TempleDB environment. Never project learner text.
    from db_utils import transaction
    from entity_projection import upsert_entity, upsert_relation
    row = core.study(db,key)
    summary = core.progress(db,row)
    if row['phase']!='trial' or not summary['complete']:
        raise ValueError('Only finished model trials may be projected')
    ref = 'bza:transfer:'+key
    authority = 'bza-transfer'
    with transaction():
        def node(kind, name, label):
            return upsert_entity('bza_'+kind,'bza:transfer:'+name,authority,label).entity_id
        root = node('trial',key,'BZA transfer '+key[:8])
        model = node('model',core.digest(row['learner']),row['learner'])
        upsert_relation(root,'evaluates',model,authority,json.loads(row['manifest']))
        for arm, text in json.loads(row['lessons']).items():
            lesson = node('lesson',core.digest(text),'Lesson '+core.digest(text)[:10])
            attrs = dict(arm=arm,score=summary['scores'][arm],items=row['size'])
            if arm=='M':
                attrs['transfer'] = summary['transfer']
                attrs['ci95'] = core.interval(summary['transfer'])
            upsert_relation(root,'tested_'+arm.replace('Ø','base'),lesson,authority,attrs)
    print(ref)


def main():
    p = argparse.ArgumentParser()
    commands = p.add_subparsers(dest='command',required=True)
    commands.add_parser('serve').add_argument('--port',type=int,default=8775)
    for name in ['report','project','resume']:
        cmd = commands.add_parser(name)
        cmd.add_argument('id')
        if name=='resume':
            cmd.add_argument('--ports',type=int,nargs='+',default=[11434])
    commands.add_parser('snapshot')
    cmd = commands.add_parser('train')
    cmd.add_argument('source')
    cmd.add_argument('--profile',choices=jobs.PROFILES,default='cpu-check')
    cmd.add_argument('--seeds',type=int,nargs='+',help='default: 41 to 45')
    commands.add_parser('jobs')
    commands.add_parser('model',help='fetch a pinned model and print its folder').add_argument(
        'name',choices=list(models.PINNED))
    commands.add_parser('resume-job',help='go on with a stopped training job').add_argument('id')
    commands.add_parser('stop-job',help='stop a training job. Finished arms are kept').add_argument('id')
    commands.add_parser('teach').add_argument('text')
    for name in ['invent','rank','trial','practice']:
        cmd = commands.add_parser(name)
        cmd.add_argument('--ports',type=int,nargs='+',default=[11434])
        cmd.add_argument('--model',default='qwen2.5:3b')
        cmd.add_argument('--seed',type=int,default=42)
        cmd.add_argument('--pairs',type=int,choices=[1,2,3],default=1)
        cmd.set_defaults(env='exchange')
        if name=='invent':
            cmd.add_argument('--count',type=int,default=12)
        if name=='rank':
            cmd.add_argument('cards',nargs='+')
        if name=='trial':
            cmd.add_argument('card')
            cmd.add_argument('--ablation',required=True)
        if name=='practice':
            cmd.add_argument('--env',choices=['exchange','leg_counting'],default='exchange')
            cmd.add_argument('--card')
    args = p.parse_args()
    db = core.connect()
    match args.command:
        case 'serve':
            from web import serve
            serve(args.port)
        case 'teach':
            print(core.propose(db,'Human',args.text,{}))
        case 'train':
            print(json.dumps(jobs.launch(db,args.source,args.profile,args.seeds)))
        case 'model':
            print(models.provide(args.name,lambda s: print(s,file=sys.stderr,flush=True)))
        case 'resume-job':
            print(json.dumps(jobs.resume(args.id)))
        case 'stop-job':
            state = jobs.read(jobs.home()/'jobs'/Path(args.id).name/'state.json')
            if not jobs.alive(state):
                raise ValueError('That job is not running')
            os.kill(state['pid'],signal.SIGTERM)
        case 'jobs':
            print(json.dumps(jobs.snapshot(),indent=2))
        case 'snapshot':
            print(json.dumps(dict(core.dashboard(db),jobs=jobs.snapshot())))
        case 'invent':
            invent(db,args)
        case 'report':
            report(db,core.study(db,args.id))
        case 'project':
            project(db,args.id)
        case 'resume':
            run(db,args.id,args.ports)
        case _:
            run(db,prepare(db,args),args.ports)


if __name__=='__main__':
    main()
