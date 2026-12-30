"""Loopback-only session UI. No private answer fields cross the practice boundary before grading."""
import json
import secrets
import sqlite3
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from contextlib import closing
import core
import os
import jobs
import release


def human(db, key):
    row = core.study(db,key)
    if row['learner']!='Human' or row['phase']!='practice':
        raise ValueError('Expected human practice')
    return row


def route(db,path,p):
    if path=='/api/train':
        return jobs.launch(db,p['source'],p['profile'])
    if path=='/api/propose':
        return {'id':core.propose(db,'Human',p['body'],{})}
    if path=='/api/mirror':
        src = core.study(db,p['id'])
        if src['phase']!='practice' or src['learner']=='Human':
            raise ValueError('Practice only')
        key = core.create(db,'Human','practice',src['env'],src['seed'],src['pairs'],
                          json.loads(src['lessons']),dict(paired=src['id']))
        return core.observe(human(db,key),'practice',0)
    if path=='/api/start':
        card = ''
        if p.get('card'):
            card = db.execute('SELECT body FROM cards WHERE id=?',(p['card'],)).fetchone()[0]
        key = core.create(db,'Human','practice',p.get('env','exchange'),secrets.randbits(31),
                          1,{'practice':card})
        return core.observe(human(db,key),'practice',0)
    row = human(db,p['id'])
    idx = db.execute('SELECT count(*) FROM attempts WHERE study=?',(row['id'],)).fetchone()[0]
    if path=='/api/observe':
        return core.observe(row,'practice',idx) if idx<row['size'] else {'done':True}
    if path=='/api/submit' and p['idx']==idx:
        return core.submit(db,row,'practice',idx,p['answer'],float(p['elapsed']))
    raise ValueError('Refresh this session')


class Handler(BaseHTTPRequestHandler):
    def reply(self, code, payload, mime='application/json'):
        self.send_response(code)
        self.send_header('Content-Type',mime+'; charset=utf-8')
        self.send_header('Cache-Control','no-store')
        self.send_header('X-Frame-Options','DENY')
        self.end_headers()
        self.wfile.write(payload if isinstance(payload,bytes) else json.dumps(payload).encode())

    def valid(self):
        return self.headers.get('Host') in (f'{h}:{self.server.server_port}' for h in ('127.0.0.1','localhost'))

    def do_GET(self):
        if not self.valid():
            return self.reply(403,{})
        if self.path=='/':
            page = Path(__file__).resolve().parents[1]/'frontend/public/transfer-lab.html'
            return self.reply(200,page.read_bytes(),'text/html')
        if self.path=='/api/training':
            with closing(core.connect()) as db:
                sources = [dict(r) for r in db.execute(
                    'SELECT id,author,substr(body,1,90) AS title FROM cards ORDER BY created DESC LIMIT 50')]
                for row in db.execute("SELECT * FROM studies WHERE phase='trial' ORDER BY created DESC LIMIT 20"):
                    if core.progress(db,dict(row))['complete']:
                        sources.insert(0,dict(id=row['id'],author='Trial',title=row['learner']))
                return self.reply(200,dict(sources=sources,jobs=jobs.snapshot(),release=release.status))
        if self.path=='/api/dashboard':
            with closing(core.connect()) as db:
                return self.reply(200,dict(core.dashboard(db),jobs=jobs.snapshot(),release=release.status))
        self.reply(404,{})

    def do_POST(self):
        if (not self.valid() or self.headers.get('Origin')!='http://'+self.headers['Host']
                or self.headers.get('Content-Type')!='application/json'):
            return self.reply(403,{})
        try:
            size = int(self.headers['Content-Length'])
            if not 0<size<=8192:
                raise ValueError()
            with closing(core.connect()) as db:
                result = route(db,self.path,json.loads(self.rfile.read(size)))
            self.reply(200,result)
        except (ValueError,OSError) as e:
            self.reply(400,dict(error=str(e)))
        except (KeyError,IndexError,TypeError,sqlite3.IntegrityError,ImportError):
            self.reply(400,{'error':'Check the session and installed dataset, then try again.'})


def serve(port):
    if os.getenv('BZA_CHANNEL') in release.CHANNELS:
        release.watch(os.environ['BZA_CHANNEL'])
    try:
        server = ThreadingHTTPServer(('127.0.0.1',port),Handler)
    except OSError as e:
        raise SystemExit(f'Port {port} is taken by another program. Choose one with serve --port.') from e
    print(f'http://127.0.0.1:{server.server_port}',flush=True)
    server.serve_forever()
