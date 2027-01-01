#!/usr/bin/env node
/**
 * The ten lessons written for somebody who has not met the subject: counting,
 * chance, and describing data. Each answer is worked out a second time here,
 * mostly by listing every result, so a wrong set-up cannot agree with itself.
 *
 * Run: node tests/lessons.mjs   (from frontend/)
 */
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = resolve(fileURLToPath(new URL('.', import.meta.url)), '..')
const dir = mkdtempSync(join(tmpdir(), 'lessons-'))
writeFileSync(join(dir, 'tsconfig.json'), JSON.stringify({
  compilerOptions: {
    outDir: dir, rootDir: join(ROOT, 'lib'), baseUrl: ROOT, paths: { '@/*': ['./*'] }, module: 'commonjs',
    target: 'es2020', lib: ['es2022', 'dom'], moduleResolution: 'node', skipLibCheck: true, strict: true, types: ['node'], typeRoots: [join(ROOT, 'node_modules/@types')],
  },
  files: ['concepts/ontology.ts', 'concepts/tasks.ts', 'concepts/verify.ts'].map(f => join(ROOT, 'lib', f)),
}))
execFileSync(process.execPath, [join(ROOT, 'node_modules/typescript/bin/tsc'), '-p', dir], { cwd: ROOT, stdio: 'inherit' })
const need = createRequire(import.meta.url)
const { ONTOLOGIES } = need(join(dir, 'concepts/ontology.js'))
const { TASKS } = need(join(dir, 'concepts/tasks.js'))
const { rule } = need(join(dir, 'concepts/verify.js'))

let failed = 0, passed = 0
const test = async (name, fn) => {
  try { await fn(); passed++ } catch (e) { failed++; console.error(`✗ ${name}\n  ${e.message}`) }
}

// ── Exact fractions, and ways to list every result ─────────────────────────
const g=(a,b)=>b?g(b,a%b):a<0n?-a:a; const R=(n,d=1n)=>{if(d<0n){n=-n;d=-d}const k=g(n,d)||1n;return[n/k,d/k]}
const q=s=>{const[a,b]=String(s).split('/');return R(BigInt(a),BigInt(b||1))}
const op={'+':(a,b)=>R(a[0]*b[1]+b[0]*a[1],a[1]*b[1]),'-':(a,b)=>R(a[0]*b[1]-b[0]*a[1],a[1]*b[1]),'*':(a,b)=>R(a[0]*b[0],a[1]*b[1]),'/':(a,b)=>R(a[0]*b[1],a[1]*b[0])}
const range=n=>Array.from({length:n},(_,i)=>i), prod=(...a)=>a.reduce((x,l)=>x.flatMap(p=>l.map(v=>[...p,v])),[[]])
const perm=(l,k)=>k?l.flatMap((v,i)=>perm([...l.slice(0,i),...l.slice(i+1)],k-1).map(p=>[v,...p])):[[]]
const comb=(l,k)=>k?l.flatMap((v,i)=>comb(l.slice(i+1),k-1).map(p=>[v,...p])):[[]]
const fr=(l,f,w=()=>true)=>{const s=l.filter(w);return s.filter(f).length+'/'+s.length}, D=[1,2,3,4,5,6], dd=prod(D,D), c3=prod([0,1],[0,1],[0,1]), T=a=>a.reduce((x,y)=>x+y,0)
const E=(t,f=x=>x)=>t.reduce((s,[v,p])=>op['+'](s,op['*'](q(f(v)),q(p))),q(0)), V=t=>op['-'](E(t,x=>x*x),op['*'](E(t),E(t)))
const die=D.map(v=>[v,'1/6']), med=l=>{l=[...l].sort((a,b)=>a-b);const n=l.length;return n%2?l[(n-1)/2]:(l[n/2-1]+l[n/2])/2}
const S=x=>String(x), deck=range(52)
const X={
'counting-principles':[[S(prod(range(6),range(10),range(10)).length),S(perm([1,2,3,4,5],3).filter(p=>p[2]%2==0).length),S(prod(range(26),range(26)).length+prod(range(26),range(10),range(10)).length)],[S(perm(range(10),3).length),S(comb(range(8),3).length),S(comb(range(12),10).length)],[S(range(120).filter(i=>(i+1)%4==0&&(i+1)%6==0).length),'0',S(40-(2+4+3+2+(20-9)+(15-8)+(10-7)))]],
'sample-spaces':[[S(prod(D,[0,1],[0,1]).length),S(prod([0,1],[0,1],[0,1],[0,1]).filter(r=>T(r)>=3).length),S(dd.filter(r=>T(r)<=4).length)],[fr(prod([0,1],[0,1],[0,1],[0,1]),r=>r.join('')==='1001'),fr(dd,r=>r[0]==r[1]),fr(range(12),i=>i<5||i>=9)],[fr(deck,c=>c<13||c%13==0),S([...Array(31).keys()].find(b=>18+15-b==26)),fr(prod(D,D,D),r=>r.includes(6))]],
'counting-probability':[[S(comb(range(9),4).length),fr(comb(range(20),2),p=>p.every(i=>i<6)),fr(perm(range(5),5),p=>p.slice(0,3).join()=='0,1,2')],[S(comb(range(11),4).filter(t=>t.filter(i=>i<5).length==2).length),fr(comb(range(11),4),t=>t.filter(i=>i<5).length==2),fr(comb(range(7),2),p=>(p[0]<4)==(p[1]<4))],[fr(comb(range(12),3),t=>t.some(i=>i<2)),fr(comb(range(10),2),t=>t.some(i=>i<2)),fr(comb(range(20),3),t=>t.some(i=>i<2))]],
'conditional-probability':[[fr(range(25),i=>i<15,i=>i<6||(i>=15&&i<19)),fr(range(100),i=>i<10,i=>i<40),fr(range(25),i=>i<6||(i>=15&&i<19),i=>i<15)],[fr(perm(range(10),3),p=>p.every(i=>i<6)),fr(perm(range(10),3),p=>p[0]<7&&p[1]<7&&p[2]>=7),fr(perm(range(10),2),p=>(p[0]<6)!=(p[1]<6))],['8',fr(prod(range(8),range(8)),p=>p.every(i=>i<2)),fr(dd,r=>T(r)==8,r=>r[0]==6)]],
'bayes-theorem':[[fr(range(250),i=>i<4),fr(prod(range(50),range(10)),([a,b])=>a>0&&b==0),'8/57'],[S('32/1000'),'12/32','4/23'],['20','20/30','5/8']],
'random-variables':[[fr(dd,r=>Math.max(...r)==3),(dd.filter(r=>Math.abs(r[0]-r[1])==1).length-dd.filter(r=>r[0]==r[1]).length)+'/36',fr(c3,r=>(r[0]!=r[1])+(r[1]!=r[2])==1)],['1/8',fr(dd,r=>T(r)>=11),dd.filter(r=>T(r)==7).length+'/'+dd.filter(r=>T(r)==12).length],['6/10',fr(D,i=>i>=4),fr(c3,r=>T(r)==3,r=>T(r)>0)]],
'expectation':[[T([1,1,1,2,2,6])+'/6',T([0,1,1,1,1,2,2,2,3,3])+'/10',(200-50-40)+'/200'],['115',E([[2,'1/2'],[5,'1/4'],[11,'1/4']]),E([[1,'1/2'],[0,'1/4'],[9,'1/4']])],['56',E([0,1,2,3,4,5].map(k=>{const C=(n,k)=>k<0?0:range(k).reduce((a,i)=>a*(n-i)/(i+1),1);return[k,C(13,k)*C(39,5-k)+'/'+C(52,5)]})),'1/4']],
'variance-and-covariance':[[V([[1,'3/4'],[5,'1/4']]),V([[0,'1/2'],[2,'1/4'],[6,'1/4']]),V(die)],[E([[0,'1/2'],[1,'1/4'],[4,'1/4']],x=>x*x),'16',op['*'](q(9),q(5))],['25','2','35',op['-'](E([[-1,'1/3'],[0,'1/3'],[1,'1/3']],x=>x**3),op['*'](E([[-1,'1/3'],[0,'1/3'],[1,'1/3']]),E([[-1,'1/3'],[0,'1/3'],[1,'1/3']],x=>x*x)))]],
'discrete-distributions':[[V([[1,'3/4'],[0,'1/4']]),V([[1,'1/10'],[0,'9/10']]),op['-'](V([[1,'1/2'],[0,'1/2']]),V([[1,'1/4'],[0,'3/4']]))],[fr(prod(...range(5).map(()=>[0,1])),r=>T(r)==2),fr(prod(...range(3).map(()=>range(4))),r=>r.filter(x=>x==0).length==1),fr(prod(...range(4).map(()=>range(3))),r=>r.includes(0)),'6'],[fr(prod(range(3),range(3),range(3)),r=>!r.includes(0)),fr(comb(range(10),3),t=>t.every(i=>i<4)),fr(prod(range(10),range(10),range(10)),t=>t.every(i=>i<4))]],
'descriptive-statistics':[[S(40-7-9-6-8),S(med(range(101).map(i=>i+1))),S(med([4,9,1,12,7,5]))],['1',T([2,6,7,9].map(x=>(x-6)**2))+'/4'],[S(T([20,22,23,25,60])/5-med([20,22,23,25,60])),S(T([1,8,8,9,9])/5-med([1,8,8,9,9])),S(med([9,11,14,30])-med([3,5,6,8]))]]}
const str = v => Array.isArray(v) ? v.join('/') : v

// ── The lessons ────────────────────────────────────────────────────────────
for (const [id, answers] of Object.entries(X)) {
  const lesson = ONTOLOGIES.flatMap(o => o.concepts).find(c => c.id === id)
  const points = [...lesson.knowledgePoints].sort((a, b) => a.position - b.position)
  for (const [i, point] of points.entries()) {
    const steps = point.workedExample.subgoals
    await test(`${id} ${i + 1}: every step has a question, and none answers itself`, () => {
      for (const s of steps) {
        assert.match(s.socratic ?? '', /\?$/, s.label)
        assert.doesNotMatch(s.socratic, /^(should|do|does|can|is|are|will) you\b/i)
      }
      assert.equal(new Set(steps.map(s => s.label)).size, steps.length)
      assert.ok(point.watchOut)
    })
    await test(`${id} ${i + 1}: it can be read without knowing how it was written`, () => {
      const words = JSON.stringify([point, TASKS.filter(t => t.knowledgePointId === point.id).map(t => [t.prompt, t.debrief])])
      assert.doesNotMatch(words, /`|\bEvaluate\b|the (concept|point) (above|below)|this subject/)
      assert.ok(point.statement.split(/\s+/).length <= 50, point.statement)
      for (const r of point.workedExample.table ?? []) assert.equal(r.length, point.workedExample.table[0].length)
    })
    const tasks = TASKS.filter(t => t.knowledgePointId === point.id)
    await test(`${id} ${i + 1}: an answer counted separately is right, and one more than it is not`, async () => {
      assert.equal(tasks.length, answers[i].length)
      for (const [j, task] of tasks.entries()) {
        assert.ok(task.wordProblem && task.debrief, task.id)
        const counted = q(str(answers[i][j]))
        const says = async v => (await rule(task, v.join('/'))).verdict?.ruling
        assert.equal(await says(counted), 'correct', `${task.id}: ${counted.join('/')}`)
        assert.equal(await says(op['+'](counted, q(1))), 'incorrect', task.id)
      }
    })
  }
}

const task = id => TASKS.find(t => t.id === id)
await test('a set-up the learner found is accepted unfinished, and one they were handed is not', async () => {
  const says = async (t, v) => (await rule(t, v)).verdict.ruling
  const both = task('multiply-one-conditional-factor-per-draw-1')
  assert.equal(await says(both, '(6/10)*(5/9)*(4/8)'), 'correct')
  assert.equal(await says({ ...both, wordProblem: undefined }, '(6/10)*(5/9)*(4/8)'), 'incorrect')
  assert.equal(await says(task('swap-the-condition-and-get-a-different-number-1'), '0.4'), 'correct')
})
await test('a wrong answer is told the right one in plain words', async () => {
  const { verdict } = await rule(task('divide-the-overlap-by-the-condition-1'), '2/5')
  assert.equal(verdict.brokeAt.detail, 'the answer is 3/5, and yours is 2/5')
})
await test('neither route sends the set-up of a word problem', () => {
  for (const at of ['session', 'table']) {
    const code = readFileSync(join(ROOT, `app/api/learn/${at}/route.ts`), 'utf8')
    for (const k of ['given', 'at', 'variables']) assert.match(code, new RegExp(`\\b${k}: (t|task)\\.wordProblem \\? `), `${at} ${k}`)
  }
})

rmSync(dir, { recursive: true, force: true })
console.log(`${passed} passed, ${failed} failed`)
process.exitCode = failed ? 1 : 0
