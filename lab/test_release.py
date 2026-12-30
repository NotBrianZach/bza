"""Install, update and roll back against a real throwaway repository."""
import json
import os
import shutil
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

HERE = Path(__file__).resolve().parent


@unittest.skipUnless(shutil.which('git'),'needs git')
class ReleaseTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        root = Path(self.tmp.name)
        self.origin,self.checkout,self.base = root/'origin',root/'checkout',root/'deploy'
        self.env = dict(os.environ,BZA_CHECKOUT=str(self.checkout),BZA_DEPLOY_ROOT=str(self.base),
                        BZA_REMOTE='origin',BZA_PREVIEW_BRANCH='try',HOME=str(root),
                        GIT_CONFIG_GLOBAL=os.devnull,GIT_CONFIG_SYSTEM=os.devnull)
        for name in ('AUTHOR','COMMITTER'):
            self.env.update({f'GIT_{name}_NAME':'t',f'GIT_{name}_EMAIL':'t@example.org'})
        self.git(root,'init','-q','-b','master',str(self.origin))
        self.first = self.commit('one')
        self.git(root,'clone','-q',str(self.origin),str(self.checkout))

    def git(self,where,*args):
        return subprocess.check_output(['git','-C',str(where),*args],text=True,env=self.env,
                                       stderr=subprocess.STDOUT).strip()

    def commit(self,text,test='pass'):
        lab = self.origin/'lab'
        lab.mkdir(exist_ok=True)
        (lab/'paired.py').write_text('')
        (lab/'lab.py').write_text(f'print({text!r})')
        (lab/'test_it.py').write_text('import unittest\nclass T(unittest.TestCase):\n    def test(self): '+test)
        self.git(self.origin,'add','-A')
        self.git(self.origin,'commit','-q','-m',text)
        return self.git(self.origin,'rev-parse','HEAD')

    def release(self,*args,ok=True):
        r = subprocess.run([sys.executable,'-B',str(HERE/'release.py'),*args],env=self.env,text=True,
                           capture_output=True)
        self.assertEqual(r.returncode==0,ok,r.stdout+r.stderr)
        return r.stdout+r.stderr

    def current(self,channel='stable'):
        return json.loads((self.base/channel/'versions.json').read_text())['current']

    def test_update_and_rollback(self):
        self.release('stable','serve',ok=False)
        self.release('stable','rollback',ok=False)
        self.release('stable','update')
        data = self.base/'stable/data'
        data.mkdir()
        (data/'kept').write_text('mine')
        second = self.commit('two')
        self.assertIn('Available '+second,self.release('stable','check'))
        self.assertEqual(self.current(),self.first)
        self.release('stable','update')
        self.assertIn('two',self.release('stable','cli'))
        self.release('stable','rollback')
        self.assertEqual(self.current(),self.first)
        self.assertIn('one',self.release('stable','cli'))
        self.assertEqual((data/'kept').read_text(),'mine')
        # Going forward again reuses the installation that is still there.
        self.release('stable','update')
        self.assertEqual(self.current(),second)

    def test_a_revision_that_fails_its_tests_is_not_selected(self):
        self.release('stable','update')
        self.commit('broken',test='self.fail()')
        self.release('stable','update',ok=False)
        self.assertEqual(self.current(),self.first)

    def test_rewritten_history_is_refused_by_name(self):
        self.release('stable','update')
        self.git(self.origin,'checkout','-q','--orphan','other')
        self.commit('rewritten')
        self.git(self.origin,'branch','-f','master','other')
        self.assertIn('does not follow',self.release('stable','update',ok=False))
        self.assertEqual(self.current(),self.first)

    def test_a_merged_preview_follows_stable(self):
        self.git(self.origin,'branch','try')
        second = self.commit('two')
        self.release('preview','update')
        self.assertEqual(self.current('preview'),second)
        self.git(self.origin,'checkout','-q','-b','ahead')
        third = self.commit('three')
        self.git(self.origin,'branch','-f','try','ahead')
        self.release('preview','update')
        self.assertEqual(self.current('preview'),third)


if __name__=='__main__':
    unittest.main()
