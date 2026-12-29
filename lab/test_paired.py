import os
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

import core
import gym
import jobs
import paired


class PairTests(unittest.TestCase):
    def test_holdouts(self):
        old = {e['question'] for e in gym.Exchange(813,'test',3)}
        for seed in (41,42,43):
            banks = paired.banks(seed,False,old)
            self.assertEqual(list(map(len,banks)),[1024,256,480,480])
            questions = [e['question'] for bank in banks for e in bank]
            self.assertEqual(len(set(questions)),len(questions))
            self.assertTrue(old.isdisjoint(questions))
            for bank in banks:
                self.assertEqual(sum(e['answer']=='yes' for e in bank),len(bank)//2)
            self.assertEqual({e['metadata']['kind'] for e in banks[0]},{'chain','gate'})

    def test_match(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            for arm in 'EM':
                (root/('41-'+arm)).mkdir()
                scores = dict(structural=.5 if arm=='E' else .75,gate=.5,ordering=.5)
                row = dict(transfer=scores,retention=scores,train_tokens=1,initial='a',
                           banks=['a'],schedule='abc')
                paired.write(root/('41-'+arm)/'status.json',row)
            plan = dict(seeds=[41],profile='cpu-check')
            result = paired.summarize(root,plan)
            self.assertEqual(result['delta'],.25)
            self.assertFalse(result['screen'])
            paired.write(root/'41-M/status.json',dict(row,initial='different'))
            with self.assertRaisesRegex(ValueError,'initial'):
                paired.summarize(root,plan)

    def test_fail_closed(self):
        with tempfile.TemporaryDirectory() as tmp, patch.dict(os.environ,BZA_LAB_HOME=tmp,BZA_MODEL=''):
            db = core.connect()
            self.addCleanup(db.close)
            key = core.propose(db,'Human','lesson',{})
            with self.assertRaises(ValueError):
                jobs.launch(db,key,'shell')
            with self.assertRaises(ValueError):
                jobs.launch(db,key,'dual-gpu')
            with self.assertRaises(ValueError):
                jobs.launch(db,'bad','cpu-check')
