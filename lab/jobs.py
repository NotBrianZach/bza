"""Single-workstation paired job supervisor. No user-supplied executable or flags."""
import fcntl
import hashlib
import json
import os
import subprocess
import sys
import time
import traceback
from pathlib import Path

import core
import paired

PROFILES = ('cpu-check','single-gpu','dual-gpu')


def home():
    return Path(os.environ.get('BZA_LAB_HOME','~/.local/state/bza-lab')).expanduser().resolve()


def read(path):
    return json.loads(path.read_text())


def snapshot():
    history = []
    for path in sorted((home()/'jobs').glob('*/state.json'),reverse=True)[:12]:
        state = read(path)
        if state['phase'] in ('starting','running'):
            try:
                os.kill(state['pid'],0)
            except ProcessLookupError:
                state['phase'] = 'interrupted'
        state['arms'] = [read(p) for p in sorted(path.parent.glob('*/status.json'))]
        history.append(state)
    return history


def launch(db, source, profile):
    if not isinstance(source,str):
        raise ValueError('Invalid lesson')
    if profile not in PROFILES:
        raise ValueError('Unknown profile')
    trial = db.execute("SELECT * FROM studies WHERE id=? AND phase='trial'",(source,)).fetchone()
    if trial:
        if not core.progress(db,dict(trial))['complete']:
            raise ValueError('Finish the prompt trial first')
        lessons = json.loads(trial['lessons'])
        exclude = [x['question'] for x in core.bank('exchange',trial['seed'],'trial',trial['pairs'])]
    else:
        card = db.execute('SELECT body FROM cards WHERE id=?',(source,)).fetchone()
        if not card:
            raise ValueError('Choose a lesson or completed trial')
        lessons = dict(E=core.CONTROL,M=core.EXAMPLE+card[0])
        exclude = []
    model = os.getenv('BZA_MODEL','')
    if profile!='cpu-check':
        if not model or not (Path(model)/'config.json').is_file():
            raise ValueError('Set BZA_MODEL to a local HF model directory before starting the lab')
        model = str(Path(model).resolve())
    base = home()/'jobs'
    base.mkdir(parents=True,exist_ok=True,mode=0o700)
    with (base/'worker.lock').open('a') as lock:
        try:
            fcntl.flock(lock,fcntl.LOCK_EX|fcntl.LOCK_NB)
        except BlockingIOError:
            raise ValueError('A paired job is already running')
        key = str(time.time_ns())+'-'+core.uid()[:6]
        root = base/key
        root.mkdir()
        plan = dict(source=source,model=model,profile=profile,exclude=exclude,
                    lessons={k:lessons[k] for k in 'EM'},seeds=[41] if profile=='cpu-check' else [41,42,43],
                    code=core.digest([Path(__file__).with_name(f+'.py').read_text()
                                      for f in ('jobs','paired','gym','core')]))
        paired.write(root/'plan.json',plan)
        with (root/'run.log').open('w') as log:
            python = os.getenv('BZA_TRAIN_PYTHON') or sys.executable
            worker = subprocess.Popen([python,__file__,str(root),str(lock.fileno())],
                    stdin=subprocess.DEVNULL,stdout=log,stderr=log,
                    start_new_session=True,pass_fds=(lock.fileno(),))
        # The child owns the lock until all arms terminate.
        return dict(id=key,pid=worker.pid)


def run(root,fd):
    plan = read(root/'plan.json')
    state = dict(id=root.name,profile=plan['profile'],source=plan['source'],pid=os.getpid(),
                 phase='running',seeds=plan['seeds'],started=time.time())
    def save():
        paired.write(root/'state.json',state)
    save()
    try:
        if plan['profile']!='cpu-check':
            # Fingerprint local artifacts once, including the tokenizer.
            h = hashlib.sha256()
            for p in sorted(Path(plan['model']).iterdir()):
                if p.suffix in ('.safetensors','.json','.model','.txt'):
                    h.update(p.name.encode())
                    with p.open('rb') as f:
                        h.update(hashlib.file_digest(f,'sha256').digest())
            state['weights'] = h.hexdigest()
            save()
        for index,seed in enumerate(plan['seeds']):
            workers = []
            try:
                for i,arm in enumerate('EM' if index%2==0 else 'ME'):
                    gpu = str(i) if plan['profile']=='dual-gpu' else '0'
                    env = dict(os.environ,CUDA_VISIBLE_DEVICES='' if plan['profile']=='cpu-check' else gpu)
                    p = subprocess.Popen([sys.executable,__file__,str(root),str(seed),arm],
                                         env=env,pass_fds=(fd,))
                    workers.append(p)
                    if plan['profile']!='dual-gpu' and p.wait()!=0:
                        raise RuntimeError('Training failed')
                if any(w.wait()!=0 for w in workers):
                    raise RuntimeError('Training failed')
            finally:
                for w in workers:
                    if w.poll() is None:
                        w.terminate()
                        w.wait()
        state['result'] = paired.summarize(root,plan)
        state['phase'] = 'complete'
    except Exception as exc:
        state.update(phase='failed',error=str(exc)[:250])
        traceback.print_exc()
    finally:
        state['finished'] = time.time()
        save()


if __name__=='__main__':
    if len(sys.argv)==4:
        paired.train_arm(sys.argv[1],int(sys.argv[2]),sys.argv[3])
    else:
        run(Path(sys.argv[1]),int(sys.argv[2]))
