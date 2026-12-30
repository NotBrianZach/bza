"""Fetch a pinned model and check every byte. models.json names the revision and digests."""
import hashlib
import json
import os
import urllib.error
import urllib.request
from pathlib import Path

PINNED = json.loads(Path(__file__).with_name('models.json').read_text())


def folder(name):
    base = Path(os.environ.get('BZA_MODELS','~/.local/share/bza-models')).expanduser()
    return base/f"{name}-{PINNED[name]['revision'][:12]}"


def digest(path):
    with path.open('rb') as f:
        return hashlib.file_digest(f,'sha256').hexdigest()


def fetch(url, target):
    """Goes on from where an earlier attempt stopped."""
    part = target.with_name(target.name+'.part')
    have = part.stat().st_size if part.exists() else 0
    req = urllib.request.Request(url,headers={'Range':f'bytes={have}-'} if have else {})
    try:
        with urllib.request.urlopen(req,timeout=60) as r, part.open('ab' if r.status==206 else 'wb') as f:
            while chunk := r.read(1<<20):
                f.write(chunk)
    except urllib.error.HTTPError as e:
        if e.code!=416:    # 416: it was all there already
            raise
    return part


def provide(name, say=print):
    if name not in PINNED:
        raise ValueError('Choose one of '+', '.join(PINNED))
    model,out = PINNED[name],folder(name)
    out.mkdir(parents=True,exist_ok=True)
    for file,want in model['files'].items():
        target = out/file
        if target.exists() and digest(target)==want:
            continue
        say('Fetching '+file)
        part = fetch(f"https://huggingface.co/{model['repo']}/resolve/{model['revision']}/{file}",target)
        if digest(part)!=want:
            part.unlink()
            raise ValueError(f'{file} is not the pinned file. It was discarded; try again.')
        part.replace(target)
    return out
