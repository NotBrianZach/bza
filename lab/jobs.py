"""Single-workstation paired job supervisor. No user-supplied executable or flags."""
import fcntl
import hashlib
import json
import os
import signal
import subprocess
import sys
import time
import traceback
from pathlib import Path

import core
import paired

PROFILES = ('cpu-check','single-gpu','dual-gpu')
SEEDS = (41,42,43,44,45)
SOURCES = ('jobs','paired','gym','core','stats')


def home():
    return Path(os.environ.get('BZA_LAB_HOME','~/.local/state/bza-lab')).expanduser().resolve()


def read(path):
    return json.loads(path.read_text())


def born(pid):
    """When a process started, in clock ticks. None if it is not running.

    A finished child nobody has waited for still answers kill(pid,0), and a process id is
    used again after a while, so neither says that a job is alive.
    """
    try:
        fields = Path(f'/proc/{pid}/stat').read_text().rsplit(')',1)[1].split()
    except (OSError,IndexError):
        return None
    return None if fields[0] in 'ZX' else int(fields[19])


def alive(state):
    start = born(state['pid'])
    return start is not None and state.get('born',start)==start


def revision():
    """Which commit this is, and whether anything differs from it."""
    if os.getenv('BZA_REVISION'):
        return os.environ['BZA_REVISION']
    try:
        here = Path(__file__).parent
        run = lambda *a: subprocess.run(['git','-C',str(here),*a],capture_output=True,text=True,check=True).stdout.strip()
        return run('rev-parse','HEAD')+('-dirty' if run('status','--porcelain','--','.') else '')
    except (OSError,subprocess.SubprocessError):
        return None


def snapshot():
    history = []
    for path in sorted((home()/'jobs').glob('*/state.json'),reverse=True)[:12]:
        state = read(path)
        if state['phase'] in ('starting','running') and not alive(state):
            state['phase'] = 'interrupted'
        state['arms'] = [read(p) for p in sorted(path.parent.glob('*/status.json'))
                         if '.stopped' not in p.parent.name]
        history.append(state)
    return history


def start(root, lock):
    with (root/'run.log').open('a') as log:
        python = os.getenv('BZA_TRAIN_PYTHON') or sys.executable
        worker = subprocess.Popen([python,__file__,str(root),str(lock.fileno())],
                stdin=subprocess.DEVNULL,stdout=log,stderr=log,
                start_new_session=True,pass_fds=(lock.fileno(),))
    # The child owns the lock until all arms terminate.
    return dict(id=root.name,pid=worker.pid)


def locked(work):
    base = home()/'jobs'
    base.mkdir(parents=True,exist_ok=True,mode=0o700)
    with (base/'worker.lock').open('a') as lock:
        try:
            fcntl.flock(lock,fcntl.LOCK_EX|fcntl.LOCK_NB)
        except BlockingIOError:
            raise ValueError('A paired job is already running')
        return work(base,lock)


def code():
    return core.digest([Path(__file__).with_name(f+'.py').read_text() for f in SOURCES])


def launch(db, source, profile, seeds=None):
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
    lessons = {'N':'','E':lessons['E'],'S':paired.scramble(lessons['M']),'M':lessons['M']}
    seeds = [41] if profile=='cpu-check' else list(seeds or SEEDS)

    def work(base, lock):
        root = base/(str(time.time_ns())+'-'+core.uid()[:6])
        root.mkdir()
        paired.write(root/'plan.json',dict(source=source,model=model,profile=profile,exclude=exclude,
            lessons=lessons,seeds=seeds,version=core.VERSION,code=code(),revision=revision()))
        return start(root,lock)
    return locked(work)


def resume(key):
    """Go on with a stopped job. Finished arms are kept and unfinished ones start again."""
    root = home()/'jobs'/Path(key).name
    if not (root/'plan.json').is_file():
        raise ValueError('Unknown job')

    def work(base, lock):
        if read(root/'plan.json')['code']!=code():
            raise ValueError('The lab changed since this job began. Resume from its own checkout.')
        if (root/'state.json').is_file() and read(root/'state.json')['phase']=='complete':
            raise ValueError('This job is finished')
        return start(root,lock)
    return locked(work)


def finished(root, seed, arm):
    try:
        return read(root/f'{seed}-{arm}'/'status.json')['phase']=='complete'
    except (OSError,ValueError):
        return False


def set_aside(folder):
    if folder.exists():
        n = 1
        while (target := folder.with_name(f'{folder.name}.stopped{n}')).exists():
            n += 1
        folder.rename(target)


class Stopped(Exception):
    """Asked to stop. Nothing went wrong, and resume goes on from the finished arms."""


def train_all(root, plan, fd):
    """Each arm on one GPU, as many at once as there are GPUs. The first failure stops the rest."""
    gpus = ['0','1'] if plan['profile']=='dual-gpu' else ['0']
    queue = []
    for index,seed in enumerate(plan['seeds']):
        arms = list(plan['lessons'])
        # Which arm goes first, and so on which card, moves round with the seed.
        arms = arms[index%len(arms):]+arms[:index%len(arms)]
        queue += [(seed,arm) for arm in arms if not finished(root,seed,arm)]
    running = {}
    try:
        while queue or running:
            for gpu in gpus:
                if gpu not in running and queue:
                    seed,arm = queue.pop(0)
                    set_aside(root/f'{seed}-{arm}')
                    env = dict(os.environ,CUDA_DEVICE_ORDER='PCI_BUS_ID',
                               CUDA_VISIBLE_DEVICES='' if plan['profile']=='cpu-check' else gpu)
                    running[gpu] = (seed,arm,subprocess.Popen(
                        [sys.executable,__file__,str(root),str(seed),arm],env=env,pass_fds=(fd,)))
            for gpu,(seed,arm,p) in list(running.items()):
                if p.poll() is not None:
                    del running[gpu]
                    if p.returncode:
                        raise RuntimeError(f'Arm {seed}-{arm} stopped with code {p.returncode}')
            time.sleep(.2)
    finally:
        for *_,p in running.values():
            p.terminate()
        for *_,p in running.values():
            try:
                p.wait(20)
            except subprocess.TimeoutExpired:
                p.kill()
                p.wait()


def run(root,fd):
    plan = read(root/'plan.json')
    state = dict(id=root.name,profile=plan['profile'],source=plan['source'],pid=os.getpid(),born=born(os.getpid()),
                 phase='running',seeds=plan['seeds'],revision=plan.get('revision'),started=time.time())
    def save():
        paired.write(root/'state.json',state)
    save()
    def stop(*_):
        raise Stopped
    signal.signal(signal.SIGTERM,stop)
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
            if plan.setdefault('weights',state['weights'])!=state['weights']:
                raise ValueError('The model files changed since this job began')
            paired.write(root/'plan.json',plan)
            save()
        train_all(root,plan,fd)
        state['result'] = paired.summarize(root,plan)
        state['phase'] = 'complete'
    except Stopped:
        state['phase'] = 'stopped'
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
