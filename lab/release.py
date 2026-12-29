"""Install a selected revision beside the old one. Never rewrite the source checkout."""
import argparse
import json
import os
import subprocess
import sys
import threading
import time
from pathlib import Path

CHANNELS = {'preview':('codex/bza-transfer-lab-de072c7',8765),'stable':('master',8766)}
SOURCE = Path(os.getenv('BZA_CHECKOUT',Path(__file__).resolve().parents[1])).resolve()
BASE = Path(os.getenv('BZA_DEPLOY_ROOT','~/.local/state/bza-deploy')).expanduser().resolve()
status = {'channel':'checkout','current':os.getenv('BZA_REVISION','development')}


def git(*args):
    return subprocess.check_output(['git','-C',str(SOURCE),*args],text=True,
        env=dict(os.environ,GIT_TERMINAL_PROMPT='0'),timeout=60).strip()


def latest(channel):
    branch = CHANNELS[channel][0]
    git('fetch','--quiet','--no-tags','origin',f'refs/heads/{branch}:refs/remotes/origin/{branch}')
    return git('rev-parse','refs/remotes/origin/'+branch)


def ahead(current,target):
    if current==target:
        return False
    git('merge-base','--is-ancestor',current,target)
    return True


def watch(channel):
    current = os.environ['BZA_REVISION']
    def check():
        while True:
            try:
                target = latest(channel)
                status.update(available=target if ahead(current,target) else None,error=None)
            except (OSError,subprocess.SubprocessError):
                status.update(error='Update check failed or history diverged',available=None)
            time.sleep(1800)
    status.update(channel=channel,current=current)
    threading.Thread(target=check,daemon=True).start()


def main():
    p = argparse.ArgumentParser()
    p.add_argument('channel',choices=CHANNELS)
    p.add_argument('action',choices=['check','update','rollback','serve','cli'])
    p.add_argument('options',nargs=argparse.REMAINDER)
    args = p.parse_args()
    if args.options and args.action!='cli':
        p.error('Additional arguments require cli')
    channel = args.channel
    base = BASE/channel
    base.mkdir(parents=True,exist_ok=True,mode=0o700)
    pointer = base/'versions.json'
    versions = json.loads(pointer.read_text()) if pointer.exists() else {}
    current = versions.get('current')
    if args.action in ('serve','cli'):
        if not current:
            p.error('Run update first')
        os.environ.update(BZA_CHANNEL=channel,BZA_REVISION=current,BZA_CHECKOUT=str(SOURCE),
                          BZA_LAB_HOME=str(base/'data'))
        command = args.options if args.action=='cli' else ['serve','--port',str(CHANNELS[channel][1])]
        os.execv(sys.executable,[sys.executable,str(base/current/'lab/lab.py'),*command])
    if args.action=='rollback':
        target = versions.get('previous')
        if not target or not (base/target/'lab/lab.py').exists():
            p.error('No prior installation')
    else:
        target = latest(channel)
        if current and not ahead(current,target):
            print('Current',current)
            return
        if args.action=='check':
            print('Available',target)
            return
        if not (base/target).exists():
            git('worktree','add','--detach',str(base/target),target)
        if not (base/target/'lab/paired.py').exists():
            p.error('No paired lab on that channel yet')
        subprocess.run([sys.executable,'-B','-m','unittest'],cwd=base/target/'lab',check=True)
    temp = pointer.with_suffix('.tmp')
    temp.write_text(json.dumps(dict(current=target,previous=current)))
    temp.replace(pointer)
    print('Selected',target,'· restart serve after active jobs finish')


if __name__=='__main__':
    main()
