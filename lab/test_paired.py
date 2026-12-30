import json
import os
import random
import signal
import subprocess
import sys
import tempfile
import time
import unittest
from pathlib import Path
from statistics import mean
from unittest.mock import patch

import core
import gym
import jobs
import paired
import release
import working
import stats

try:
    import torch
except ImportError:
    torch = None


def fake_run(root, seeds, score, arms='NESM', **over):
    """Status files as train_arm leaves them. score(seed,arm,stage) is the structural score."""
    for seed in seeds:
        for arm in arms:
            d = root/f'{seed}-{arm}'
            d.mkdir()
            def at(stage):
                return dict(structural=score(seed,arm,stage),gate=.5,ordering=.5,said_yes=.5)
            row = dict({s:at(s) for s in ('baseline','baseline_after','transfer','retention')},
                       train_tokens=1,initial='a',banks=['a'],schedule='abc',phase='complete')
            paired.write(d/'status.json',dict(row,**over))


class PairTests(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.root = Path(tmp.name)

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

    def plan(self, seeds, arms='NESM'):
        return dict(seeds=seeds,profile='single-gpu',lessons=dict.fromkeys(arms,''))

    def test_screen(self):
        """It takes learning, and beating every control by more than the seeds vary."""
        def good(seed,arm,stage):
            return .5+(.3+.01*(seed%3) if arm=='M' else .02)*(stage in ('transfer','retention'))
        fake_run(self.root,range(5),good)
        r = paired.summarize(self.root,self.plan(range(5)))
        self.assertTrue(r['screen'],r['checks'])
        self.assertAlmostEqual(r['delta'],.288,3)
        self.assertGreater(r['against']['S']['ci95'][0],0)

    def test_screen_refuses(self):
        cases = dict(
            # The shuffled words do as well, so what M says is not the reason.
            above_every_control=lambda s,a,t: .5+(.3+.01*(s%3) if a in 'SM' else .02)*(t=='transfer'),
            # M is ahead of E only because E fell.
            learned_something=lambda s,a,t: .5-(0 if a=='M' else .2+.01*(s%3))*(t=='transfer'))
        for name,score in cases.items():
            with tempfile.TemporaryDirectory() as tmp:
                fake_run(Path(tmp),range(5),score)
                r = paired.summarize(Path(tmp),self.plan(range(5)))
                self.assertFalse(r['checks'][name],name)
                self.assertFalse(r['screen'])

    def test_screen_rarely_fires_on_nothing(self):
        """Every arm the same, with the spread that 240 yes/no items and retraining give."""
        rng = random.Random(1)
        fired = 0
        for _ in range(60):
            with tempfile.TemporaryDirectory() as tmp:
                fake_run(Path(tmp),range(5),lambda s,a,t: .5 if t.startswith('base') else rng.gauss(.6,.05))
                fired += paired.summarize(Path(tmp),self.plan(range(5)))['screen']
        self.assertLessEqual(fired,2)

    def test_unmatched_arms_are_refused(self):
        fake_run(self.root,[41],lambda *_: .5)
        path = self.root/'41-M/status.json'
        good = jobs.read(path)
        for change in (dict(initial='different'),dict(baseline=dict(good['baseline'],structural=.6))):
            paired.write(path,dict(good,**change))
            with self.assertRaisesRegex(ValueError,'Unmatched'):
                paired.summarize(self.root,self.plan([41]))

    def test_one_seed_has_no_interval(self):
        self.assertIsNone(stats.contrast([.3])['ci95'])
        self.assertFalse(stats.contrast([.3])['above'])
        lo,hi = stats.seed_interval([1,2,3])
        self.assertAlmostEqual(hi-2,4.303/3**.5,3)

    def test_scramble(self):
        text = 'Price B and C so every move keeps the total the same.'
        self.assertEqual(sorted(paired.scramble(text).split()),sorted(text.split()))
        self.assertNotEqual(paired.scramble(text),text)
        self.assertEqual(paired.scramble(text),paired.scramble(text))

    def test_a_card_pytorch_has_dropped_is_recognised(self):
        wheel = ['sm_70','sm_75','sm_80','sm_86','sm_90','sm_100','sm_120']
        self.assertTrue(paired.too_old((6,1),wheel))      # Quadro P2000
        self.assertFalse(paired.too_old((8,9),wheel))     # RTX 6000 Ada
        self.assertFalse(paired.too_old((6,1),['sm_50','sm_60','sm_61','sm_70']))
        self.assertFalse(paired.too_old((6,1),[]))

    @unittest.skipUnless(torch,'torch is not installed')
    def test_loss_and_scores_match_the_usual_way(self):
        import transformers as hf
        torch.manual_seed(0)
        model = hf.Qwen2ForCausalLM(hf.Qwen2Config(vocab_size=50,hidden_size=16,intermediate_size=32,
            num_hidden_layers=2,num_attention_heads=2,num_key_value_heads=1)).eval()
        prompts,answers = [[5,6,7,8],[9,10]],[3,4]
        ids = torch.tensor([[5,6,7,8],[9,10,0,0]])
        mask = torch.tensor([[1,1,1,1],[1,1,0,0]]).bool()
        ours = paired.answer_logits(model,ids,mask)
        for i,p in enumerate(prompts):
            # The shorter prompt on its own: padding must not reach the answer.
            alone = model(input_ids=torch.tensor([p])).logits[0,-1]
            self.assertTrue(torch.allclose(ours[i],alone,atol=1e-5))
        full = torch.tensor([[5,6,7,8,3],[9,10,4,0,0]])
        labels = torch.tensor([[-100]*4+[3],[-100,-100,4,-100,-100]])
        usual = model(input_ids=full,attention_mask=torch.tensor([[1]*5,[1,1,1,0,0]]),labels=labels).loss
        self.assertAlmostEqual(torch.nn.functional.cross_entropy(ours,torch.tensor(answers)).item(),usual.item(),4)


class JobTests(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.home = Path(tmp.name)
        env = patch.dict(os.environ,BZA_LAB_HOME=tmp.name,BZA_MODEL='')
        env.start()
        self.addCleanup(env.stop)
        self.db = core.connect()
        self.addCleanup(self.db.close)

    def test_fail_closed(self):
        key = core.propose(self.db,'Human','lesson',{})
        for source,profile in ((key,'shell'),(key,'dual-gpu'),('bad','cpu-check')):
            with self.assertRaises(ValueError):
                jobs.launch(self.db,source,profile)

    def job(self, pid, **more):
        root = self.home/'jobs/1'
        root.mkdir(parents=True)
        paired.write(root/'state.json',dict(id='1',phase='running',pid=pid,**more))
        return root

    def test_a_dead_supervisor_is_not_running(self):
        """A killed one stays a zombie until the server waits for it, and answers kill(pid,0)."""
        p = subprocess.Popen(['sleep','60'])
        self.job(p.pid,born=jobs.born(p.pid))
        self.assertEqual(jobs.snapshot()[0]['phase'],'running')
        p.kill()
        time.sleep(.2)
        os.kill(p.pid,0)
        self.assertEqual(jobs.snapshot()[0]['phase'],'interrupted')
        p.wait()

    def test_stopping_is_not_failing(self):
        root = self.home/'jobs/3'
        root.mkdir(parents=True)
        plan = dict(profile='cpu-check',source='s',seeds=[1],lessons={'M':''})
        for fault,phase in ((jobs.Stopped(),'stopped'),(RuntimeError('Arm 1-M'),'failed')):
            paired.write(root/'plan.json',plan)
            with patch.object(jobs,'train_all',side_effect=fault), patch('traceback.print_exc'):
                before = signal.getsignal(signal.SIGTERM)
                try:
                    jobs.run(root,0)
                finally:
                    signal.signal(signal.SIGTERM,before)
            state = jobs.read(root/'state.json')
            self.assertEqual((state['phase'],'error' in state),(phase,phase=='failed'))

    def test_a_reused_pid_is_not_the_job(self):
        self.job(os.getpid(),born=1)
        self.assertEqual(jobs.snapshot()[0]['phase'],'interrupted')

    def arms(self, script, profile='dual-gpu'):
        """train_all with a stand-in for the trainer: argv is root, seed, arm."""
        root = self.home/'jobs/2'
        root.mkdir(parents=True,exist_ok=True)
        fake = self.home/'arm.py'
        fake.write_text('import sys,os,time,json,pathlib\nroot,seed,arm=pathlib.Path(sys.argv[1]),*sys.argv[2:]\n'
                        'd=root/f"{seed}-{arm}"\nd.mkdir()\n'
                        'done=lambda:(d/"status.json").write_text(json.dumps(dict(phase="complete",gpu=os.environ["CUDA_VISIBLE_DEVICES"])))\n'+script)
        with patch.object(jobs,'__file__',str(fake)), open(os.devnull) as fd:
            jobs.train_all(root,dict(profile=profile,seeds=[1,2],lessons=dict.fromkeys('EM','')),fd.fileno())
        return root

    def test_two_gpus_and_both_arms_see_both(self):
        root = self.arms('time.sleep(.3)\ndone()')
        used = {(a,jobs.read(root/f'{s}-{a}/status.json')['gpu']) for s in (1,2) for a in 'EM'}
        self.assertEqual(used,{(a,g) for a in 'EM' for g in '01'})

    def test_one_failure_stops_the_other_card(self):
        began = time.time()
        with self.assertRaisesRegex(RuntimeError,'1-M'):
            self.arms('sys.exit(3) if arm=="M" else time.sleep(30)')
        self.assertLess(time.time()-began,10)

    def test_a_stopped_job_keeps_finished_arms(self):
        with self.assertRaises(RuntimeError):
            self.arms('done() if (seed,arm)==("1","E") else sys.exit(1)','single-gpu')
        kept = (self.home/'jobs/2/1-E/status.json').stat().st_mtime_ns
        root = self.arms('done()','single-gpu')
        self.assertEqual((root/'1-E/status.json').stat().st_mtime_ns,kept)
        self.assertTrue((root/'1-M.stopped1').is_dir())
        self.assertTrue(all(jobs.finished(root,s,a) for s in (1,2) for a in 'EM'))


class WorkingTests(unittest.TestCase):
    def test_the_working_always_reaches_the_searched_answer(self):
        """It teaches one method. A question the method gets wrong would teach an error."""
        seen = set()
        for bank in paired.banks(41,False,[]):
            for item in bank:
                own = working.solve(item)
                if own:
                    seen.add(item['metadata']['kind'])
                    self.assertEqual(own[1],item['answer'],item['question'])
                    self.assertEqual(working.read(own[0]),item['answer'])
        self.assertEqual(seen,{'chain','gate',*core.STRUCTURAL})
        self.assertIsNone(working.read('Nothing to say'))


class ReleaseTests(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.up,self.co = Path(tmp.name)/'up',Path(tmp.name)/'co'
        self.git(None,'init','-q','-b','master',str(self.up))
        self.commit('one')
        self.git(None,'clone','-q',str(self.up),str(self.co))
        for name,value in dict(SOURCE=self.co,REMOTE='origin',CHANNELS={'preview':('next',1),'stable':('master',2)}).items():
            p = patch.object(release,name,value)
            p.start()
            self.addCleanup(p.stop)

    def git(self, where, *args):
        env = dict(os.environ,GIT_CONFIG_GLOBAL='/dev/null',GIT_AUTHOR_NAME='t',GIT_AUTHOR_EMAIL='t@example.invalid',
                   GIT_COMMITTER_NAME='t',GIT_COMMITTER_EMAIL='t@example.invalid')
        return subprocess.run(['git',*(['-C',str(where)] if where else []),*args],env=env,check=True,
                              capture_output=True,text=True).stdout.strip()

    def commit(self, name):
        self.git(self.up,'commit','-q','--allow-empty','-m',name)
        return self.git(self.up,'rev-parse','HEAD')

    def test_preview_follows_stable_once_merged(self):
        self.git(self.up,'checkout','-q','-b','next')
        tip = self.commit('two')
        self.assertEqual(release.latest('preview'),tip)
        self.git(self.up,'checkout','-q','master')
        self.git(self.up,'merge','-q','--no-ff','-m','merge','next')
        fixed = self.commit('fix after the merge')
        self.assertEqual([release.latest(c) for c in ('preview','stable')],[fixed]*2)

    def test_rewritten_history_is_said_plainly(self):
        old = self.commit('two')
        release.latest('stable')
        self.git(self.up,'reset','-q','--hard','HEAD~1')
        new = self.commit('other')
        self.assertEqual(release.latest('stable'),new)
        with self.assertRaisesRegex(ValueError,'rewritten'):
            release.ahead(old,new)


if __name__=='__main__':
    unittest.main()
