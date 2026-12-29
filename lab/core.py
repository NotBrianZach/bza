"""One local ledger for the web app and inference workers."""
import hashlib
import json
import os
import random
import sqlite3
import time
import uuid
from collections import defaultdict
from functools import lru_cache
from pathlib import Path
from statistics import mean

from gym import dataset

VERSION = 'exchange-1'
STRUCTURAL = ('fork','long','branch','ratio')
EXAMPLE = 'Example: with 2 A ↔ B and 3 B ↔ C, eight A can make one B and one C. '
CONTROL = EXAMPLE + ('Make four B, then spend three of them for C. Check the remaining B. '
                     'For a new puzzle list legal moves, try each and mark inventories already visited. '
                     'Stop at the target or when no new inventories remain.')
HUMAN = EXAMPLE + ('Price each resource in units of A so every trade preserves value. '
                   'Different totals rule out a match. Equal totals suffice if all goods can '
                   'be unpacked to A and repacked. With one-way trades check legal paths too.')


def uid():
    return uuid.uuid4().hex


def digest(x):
    return hashlib.sha256(json.dumps(x, sort_keys=True).encode()).hexdigest()


def connect():
    folder = Path(os.environ.get('BZA_LAB_HOME', '~/.local/state/bza-lab')).expanduser()
    folder.mkdir(parents=True, exist_ok=True, mode=0o700)
    db = sqlite3.connect(folder/'lab.sqlite', timeout=30, isolation_level=None)
    db.row_factory = sqlite3.Row
    db.executescript("""
    PRAGMA journal_mode=WAL;
    CREATE TABLE IF NOT EXISTS studies(
        id TEXT PRIMARY KEY, created REAL, learner TEXT, phase TEXT, env TEXT,
        seed INTEGER, pairs INTEGER, size INTEGER, lessons TEXT, manifest TEXT);
    CREATE TABLE IF NOT EXISTS attempts(
        study TEXT, arm TEXT, idx INTEGER, raw TEXT, score REAL, elapsed REAL,
        PRIMARY KEY(study,arm,idx));
    CREATE TABLE IF NOT EXISTS cards(
        id TEXT PRIMARY KEY, created REAL, author TEXT, body TEXT, source TEXT);
    """)
    return db


@lru_cache(maxsize=16)
def bank(name, seed, phase, pairs):
    split = {'trial':'test','rank':'dev','practice':'practice'}[phase]
    return dataset(name, seed, split, pairs)


def propose(db, author, body, source):
    body = body.strip()
    if not 1 <= len(body) <= 1400:
        raise ValueError('A lesson must contain 1–1400 characters')
    key = uid()
    db.execute('INSERT INTO cards VALUES(?,?,?,?,?)',
               (key, time.time(), author, body, json.dumps(source)))
    return key


def create(db, learner, phase, env, seed, pairs, lessons, meta=None):
    data = bank(env, seed, phase, pairs)
    key = uid()
    manifest = dict(version=VERSION, seed=seed, pairs=pairs, bank=digest([data[i]['question'] for i in range(len(data))]),
                    lessons=digest(lessons), **(meta or {}))
    db.execute('INSERT INTO studies VALUES(?,?,?,?,?,?,?,?,?,?)',
               (key, time.time(), learner, phase, env, seed, pairs, len(data),
                json.dumps(lessons), json.dumps(manifest)))
    return key


def study(db, key):
    row = db.execute('SELECT * FROM studies WHERE id=?', (key,)).fetchone()
    if not row:
        raise ValueError('Unknown run')
    return dict(row)


def observe(row, arm, idx):
    lessons = json.loads(row['lessons'])
    if arm not in lessons or not 0 <= idx < row['size']:
        raise ValueError('Unknown item')
    data = bank(row['env'], row['seed'], row['phase'], row['pairs'])
    item = data[idx]
    result = dict(id=row['id'], arm=arm, idx=idx, question=item['question'],
                  lesson=lessons[arm], binary=row['env']=='exchange', total=len(data))
    if row['phase']=='practice' and result['binary']:
        m = item['metadata']
        result.update({k:m[k] for k in ('start','target','moves')})
    return result


def submit(db, row, arm, idx, raw, elapsed):
    observe(row, arm, idx)
    data = bank(row['env'], row['seed'], row['phase'], row['pairs'])
    item = data[idx]
    answer = raw.strip().splitlines()[-1].strip() if raw.strip() else ''
    score = data.score_answer(answer, item)
    db.execute('INSERT INTO attempts VALUES(?,?,?,?,?,?)',
               (row['id'],arm,idx,raw,score,elapsed))
    if row['phase'] != 'practice':
        return {'recorded':True}
    return dict(score=score, answer=item['answer'], steps=item['metadata'].get('steps'))


def progress(db, row):
    r = {k: row[k] for k in ('id','learner','phase','env','created','size')}
    arms = json.loads(row['lessons'])
    r['counts'] = dict.fromkeys(arms, 0)
    r['scores'] = {}
    for a, count, score in db.execute(
            'SELECT arm,count(*),avg(score) FROM attempts WHERE study=? GROUP BY arm',(row['id'],)):
        r['counts'][a] = count
        r['scores'][a] = score
    r['complete'] = all(n == row['size'] for n in r['counts'].values())
    if row['phase']=='practice':
        data = bank(row['env'],row['seed'],row['phase'],row['pairs']) if row['env']=='exchange' else None
        skills = defaultdict(list)
        for i, score in db.execute('SELECT idx,score FROM attempts WHERE study=?',(row['id'],)):
            skills[data[i]['metadata']['kind'] if data else row['env']].append(score)
        r['skills'] = {k:dict(n=len(v),accuracy=mean(v)) for k,v in skills.items()}
        r['paired'] = json.loads(row['manifest']).get('paired')
    if r['complete'] or row['phase']=='practice':
        if row['phase']=='trial':
            r['transfer'] = analyze(db, row)
    else:
        r['scores'] = {}
    return r


def dashboard(db):
    return dict(runs=[progress(db,dict(r)) for r in db.execute(
        'SELECT * FROM studies ORDER BY created DESC LIMIT 40')],
        cards=[dict(r) for r in db.execute(
        'SELECT id,author,body FROM cards ORDER BY created DESC LIMIT 40')])


def analyze(db, row):
    data = bank(row['env'], row['seed'], row['phase'], row['pairs'])
    grouped = defaultdict(lambda: defaultdict(list))
    scores = {(a,i):s for a,i,s in db.execute(
        'SELECT arm,idx,score FROM attempts WHERE study=?',(row['id'],))}
    wins = losses = 0
    for i in range(len(data)):
        meta = data[i]['metadata']
        diff = scores['M',i]-scores['E',i]
        grouped[meta['kind']][meta['group']].append(diff)
        if meta['kind'] in STRUCTURAL:
            wins += diff > 0
            losses += diff < 0
    groups = {k:[mean(v) for v in d.values()] for k,d in grouped.items()}
    delta = mean(mean(groups[k]) for k in STRUCTURAL)
    return dict(delta=delta, wins=wins, losses=losses,
                slices={k:mean(g) for k,g in groups.items()},
                groups=[groups[k] for k in STRUCTURAL])


def interval(transfer):
    rng = random.Random(148)
    samples = sorted(sum(sum(rng.choices(g,k=len(g)))/len(g) for g in transfer['groups'])/4
                     for _ in range(10000))
    return [samples[250],samples[9749]]
