import io
import json
import os
import sqlite3
import tempfile
import unittest
from contextlib import redirect_stdout
from types import SimpleNamespace
from unittest.mock import patch
import core
import gym
import lab
import web


class LabTest(unittest.TestCase):
    def setUp(self):
        home = tempfile.TemporaryDirectory()
        self.addCleanup(home.cleanup)
        env = patch.dict(os.environ,BZA_LAB_HOME=home.name)
        env.start()
        self.addCleanup(env.stop)
        self.db = core.connect()
        self.addCleanup(self.db.close)

    def test_bank(self):
        d = gym.Exchange(42,'test',3)
        self.assertEqual(len(d),720)
        self.assertEqual(d.entries,gym.Exchange(42,'test',3).entries)
        self.assertEqual(len({q['question'] for q in d.entries}),720)
        for q in d.entries:
            m = q['metadata']
            if m['kind']=='ordering':
                continue
            k,a,b = m['group'].split('-')
            w = gym.price(int(a),int(b),k)
            s,t = m['start'],m['target']
            possible = gym.value(s,w)==gym.value(t,w)
            if k=='gate':
                possible &= t[0]<=s[0] and t[2]>=s[2]
            self.assertEqual(q['answer']=='yes',possible)
        for split in ('dev','practice','discover'):
            self.assertTrue(set(q['question'] for q in d.entries).isdisjoint(
                q['question'] for q in gym.Exchange(42,split,3).entries))

    def test_shared(self):
        key = core.create(self.db,'local','practice','exchange',99,1,{'practice':'lesson'})
        row = core.study(self.db,key)
        m = core.observe(row,'practice',0)
        h = web.route(self.db,'/api/mirror',dict(id=key))
        self.assertFalse({'answer','metadata','steps'} & set(h))
        self.assertEqual(h,dict(m,id=h['id']))
        core.submit(self.db,row,'practice',0,'yes',1)
        result = web.route(self.db,'/api/submit',dict(id=h['id'],idx=0,answer='yes',elapsed=1))
        self.assertEqual(core.progress(self.db,row)['scores']['practice'],result['score'])
        with self.assertRaises(ValueError):
            web.route(self.db,'/api/observe',dict(id=key))
        with self.assertRaises(sqlite3.IntegrityError):
            core.submit(self.db,row,'practice',0,'no',1)

    @patch.object(lab,'model_digest',return_value='model-v1')
    def test_worker(self, weights):
        key = core.propose(self.db,'Human','Look for a common unit.',{})
        args = SimpleNamespace(ports=[1,2],command='trial',card=key,ablation='Try trades.',model='mock',
                               env='exchange',seed=17,pairs=1)
        run = lab.prepare(self.db,args)
        row = core.study(self.db,run)
        self.assertEqual(core.submit(self.db,row,'M',0,'reason\nYES',1),{'recorded':True})
        self.assertFalse(core.progress(self.db,row)['scores'])
        with self.assertRaises(ValueError):
            web.route(self.db,'/api/mirror',dict(id=run))
        with patch.object(lab,'generate',return_value='YES') as fake, redirect_stdout(io.StringIO()):
            lab.run(self.db,run,[1,2])
            lab.run(self.db,run,[1])
            self.assertEqual(fake.call_count,1199)
        result = core.dashboard(self.db)['runs'][0]
        self.assertTrue(result['complete'])
        self.assertEqual(set(result['scores'].values()),{.5})
        self.assertEqual(result['transfer']['delta'],0)
        weights.return_value='model-v2'
        with self.assertRaises(ValueError):
            lab.run(self.db,run,[1])

    def test_effect(self):
        key = core.create(self.db,'test','trial','exchange',100,1,{'M':'a','E':'b'})
        for i,e in enumerate(core.bank('exchange',100,'trial',1).entries):
            for arm in ['M','E']:
                core.submit(self.db,core.study(self.db,key),arm,i,
                            e['answer'] if arm=='M' else 'invalid',1)
        result = core.progress(self.db,core.study(self.db,key))
        self.assertEqual(core.interval(result['transfer']),[1,1])
