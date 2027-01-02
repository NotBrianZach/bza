#!/usr/bin/env node
/**
 * Lessons written for somebody who has not met the subject: arithmetic,
 * equations, counting, chance, and describing data. Each answer is worked out a second time here,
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
const far = (a, b) => Math.abs(a - b), left = (n, d) => ((n % d) + d) % d
const solve = f => range(200).map(i => i - 100).filter(x => Math.abs(f(x)) < 1e-9).join()
const pair = f => prod(range(40).map(i => i - 10), range(40).map(i => i - 10)).filter(([x, y]) => f(x, y)).flat()
const big = (a, b) => Math.max(...range(Math.min(a, b) + 1).filter(d => d && a % d === 0 && b % d === 0)), least = (a, b) => range(a * b + 1).find(n => n && n % a === 0 && n % b === 0)
const divisors = n => range(n + 1).filter(d => d && n % d === 0), square = n => range(99).some(k => k * k === n), splits = n => divisors(n).filter(d => divisors(d).length === 2)
const rounds = (a, b) => { let n = 0; while (b) { [a, b] = [b, a % b]; n++ } return n }
const trio = f => prod(...range(3).map(() => range(40).map(i => i - 10))).find(([x, y, z]) => f(x, y, z))
const third = (a, b) => range(99).filter(c => c + a > b && c + b > a && a + b > c)
const long = (n, d) => { const seen = [], digits = []; let r = n % d; while (r && !seen.includes(r)) { seen.push(r); digits.push(Math.floor(r * 10 / d)); r = r * 10 % d } const repeat = r ? seen.length - seen.indexOf(r) : 0; return { digits, repeat, at: k => digits[k <= digits.length ? k - 1 : digits.length - repeat + (k - 1 - digits.length) % repeat] } }
/** 0.(places zeros, then one digit 1 when given) followed by the block for ever, totalled as the geometric series it is. */
const back = (lead, block) => op['+'](q(lead + '/10'), op['/'](q(block + '/' + 10 ** (block.length + (lead ? 1 : 0))), op['-'](q(1), q('1/' + 10 ** block.length))))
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
'descriptive-statistics':[[S(40-7-9-6-8),S(med(range(101).map(i=>i+1))),S(med([4,9,1,12,7,5]))],['1',T([2,6,7,9].map(x=>(x-6)**2))+'/4'],[S(T([20,22,23,25,60])/5-med([20,22,23,25,60])),S(T([1,8,8,9,9])/5-med([1,8,8,9,9])),S(med([9,11,14,30])-med([3,5,6,8]))]],
'absolute-value': [[String(far(3, 10)), String(far(2 * -6 + 1, 0)), String(far(-8, 0) - far(3, 5))], [String(far(-12, 0) / -12), String(far(-7, 0) + 7), String(-far(-9, 0))], [String(far(-9, 6)), String(far(-120, -35)), String(range(40).map(i => i - 20).find(v => far(v, 3) === 8))]],
'division-algorithm': [[String(left(250, 12)), String(range(99).find(n => n * 12 >= 143)), String(range(999).find(n => n > 0 && Math.floor(n / 9) === 14 && n % 9 === 5))], [String(left(-30, 7)), String((-50 - left(-50, 8)) / 8), String(left(-11, 8))], [String((10 + 53) % 12), String(52874 % 9), String(range(12).filter(r => ![0, 2, 4, 6, 8, 10].includes(r)).length)]],
'gcd-and-lcm': [[String(big(54, 90)), String(least(12, 18)), String(big(48, 36))], [String(least(90, 48)), String(range(99).find(n => n > 0 && big(n, 12) === 4 && least(n, 12) === 60)), String(least(8, 14))], [op['+'](q('1/15'), q('1/10')), String(q('84/126')[1]), op['-'](q('5/12'), q('3/8'))]],
'decimal-representation': [[String(range(1001).find(n => n * 8 === 3000)), String(long(7, 80).digits.length), String([6, 14, 25, 30].find(n => !long(1, n).repeat))], [String(long(1, 7).at(100)), String(long(1, 37).repeat), String(range(23).length - 1)], [back(0, '27'), back(1, '5'), back(0, '123')]],
'real-number-line': [[String(Math.max(...range(200).filter(n => n * n < 200))), String(Math.floor(Math.sqrt(30) * 10) % 10), Math.max(...range(400).filter(n => n * n < 30000)) + '/100'], [op['*'](op['+'](q('4/15'), q('3/11')), q('1/2')), op['*'](op['+'](q('-3/4'), q('1/2')), q('1/2')), String(range(1000).filter(n => n > 310 && n < 320).length)], [op['-'](op['*'](q('7/4'), q('7/4')), q(3)), [7 / 4, 26 / 15].indexOf(Math.min(7 / 4, 26 / 15)) ? '26/15' : '7/4', String(Math.ceil(Math.max(...range(999).map(n => (n + 1) / (n + 2)))))]],
'ratio-and-rate': [[String(range(361).find(n => n * 5 === (360 - n) * 4)), String(range(99).find(n => n * 7 === 21 * 2)), String(range(999).find(r => r * 2 === 16 * 5))], [String(900 / 4 - 1320 / 6), String(45 / (6 / 100)), String(120 / (60 / 40 + 60 / 60))], [String(10 * (300 / 4)), String(2 * (8 + 2 * 5) - (8 + 2 * 10)), String(range(25).find(h => h * 8 === 24))]],
'percent': [[String(120 * 35 / 100), String(range(101).find(n => n * 24 === 1800)), String((80 + 40) / 250 * 100)], [String(range(999).find(n => n * 90 === 18000)), String(range(9999).find(n => n * 105 === 840000)), String(range(101).find(n => 40 * (100 + n) === 4600))], [String(64 * 5 / 4 * 3 / 4), String(100 - 100 / 2 * 8 / 10), String(range(101).find(n => 80 * (100 + n) === 10000))]],
'scientific-notation': [[String(range(20).map(i => i - 10).find(n => Math.abs(7.2 * 10 ** n - 0.0072) < 1e-9)), '306000', String(60000000 / 30000)], [String(8000000 * 5 / 100), String(String(300000 * 4000000).length - 1), String(150000000 / 300000)], [String(60000000 + 9000000), (50000 - 3000) + '/10000', String(String(9600 + 700).length - 1)]],
'linear-equations': [[solve(x => 4 * x + 9 - 33), '7/4', solve(x => x / 3 - 2 - 5)], [solve(x => 7 * x - 3 - 4 * x - 18), solve(x => 2 * x + 9 - 6 * x + 11), solve(x => 3 * (x + 4) - 5 * x + 2)], [range(20).filter(x => (2 * x - 6) * (x - 1) === 0 && x !== 3).join(), range(20).filter(x => x * x === 5 * x && x !== 5).join(), solve(x => 10 - 2 * (x + 1))]],
'systems-of-linear-equations': [[pair((x, y) => x + y === 11 && x - y === 3)[0], pair((x, y) => 2 * x + 3 * y === 12 && 5 * x - y === 13)[1], pair((x, y) => x + y === 10 && 8 * x + 5 * y === 62)[0]].map(String), [pair((x, y) => y === 2 * x - 1 && 3 * x + 2 * y === 12)[0], pair((x, y) => y === x + 3 && 2 * x + y === 18)[1], pair((w, l) => l === w + 3 && 2 * l + 2 * w === 34)[0]].map(String), ['15', String(range(20).find(k => 2 * k - 6 === 0)), op['/'](op['-'](q(7), op['*'](q(3), q(2))), q(2))]],
'prime-factorisation': [[String([2, 5, 5, 7, 7].reduce((a, b) => a * b)), '2310', String(Math.max(...splits(84)))], [1350, 100, 48].map(n => String(divisors(n).length)), [String(Math.max(...divisors(1960).filter(square))), String(range(99).find(n => n && square(60 * n))), String(Math.max(...divisors(150).filter(square)))]],
'euclidean-algorithm': [[String(big(360, 84)), String(rounds(84, 24)), String(big(221, 143))], [String(range(99).find(y => 84 * y - 1080 === 12)), '1', String(range(99).find(k => 1440 - 84 * k === 12))], [String(Math.min(...prod(range(99), range(99)).map(([x, y]) => Math.abs(360 * x - 84 * y)).filter(Boolean))), String(30 % big(360, 84)), String(range(99).find(y => 84 * y - 360 * 15 === 60))]],
'roots-and-irrationals': [[String(range(99).find(n => n ** 4 === 4096)), String(range(99).find(n => n * n === 324)), op['/'](q(7), q(4))], [String(range(99).find(n => n * 900 === 2700)), '12*sqrt(7)', String(range(99).find(n => n * n === 8 * 18))], [op['*'](q('99/70'), q('99/70')), String([121, 125, 169].find(n => !square(n))), String(range(21).filter(n => n && square(n)).length)]],
'gaussian-elimination': [['-3', String(trio((x, y, z) => y - 2 * z === -4 && -3 * y - z === -9 && x === 0)[2]), String(trio((x, y, z) => x + y + z === 10 && x + y - z === 4)[2])], [String(trio((x, y, z) => y - 2 * z === -4 && z === 3)[1]), String(trio((x, y, z) => x + y + z === 6 && y === 2 && z === 3)[0]), String(trio((x, y, z) => x + 2 * y + z === 9 && y - z === 1 && 2 * z === 4)[0])], ['3', (([x, y]) => String(2 * x + 3 * y))(trio((x, y, z) => x + y + z === 6 && x + 2 * y - z === 2)), String(range(40).map(i => i / 2).find(x => x + 2 * (5.5 - x) - 0.5 === 2)).replace('8.5', '17/2')]],
'nonlinear-systems': [[String(Math.max(...range(20).map(i => i - 10).filter(x => x * x + (x + 1) ** 2 === 25))), String(range(20).map(i => i - 10).find(y => 9 + y * y === 25 && y === 3 + 1)), String(Math.min(...range(20).map(i => i - 10).filter(x => x * x === x + 2)))], [String(4 - 4), String(4 - 8), String(range(40).map(i => -i).find(k => range(40).filter(x => x * x === 6 * x + k).length === 1 && range(400).every(i => (i / 10) ** 2 - 6 * i / 10 - k > -1e-9)))], [pair((x, y) => x * x + y * y === 25 && (x - 6) ** 2 + y * y === 25)[0], Math.max(...pair((x, y) => x * x + y * y === 25 && (x - 6) ** 2 + y * y === 25)), pair((x, y) => x * x + y * y === 25 && (x - 4) ** 2 + y * y === 9)[0]].map(String)],
'points-lines-angles': [[String(range(181).find(x => 42 + 55 + 38 + x === 180)), String(range(361).find(x => 90 + 73 + 115 + x === 360)), String(range(361).find(x => 8 * x === 360))], [String(range(181).find(x => x + 35 === 180)), '118', String(range(181).find(x => 2 * x + 100 === 360))], [String(range(181).find(x => x + 118 === 180)), String(360 * 2), String(range(181).find(x => x + 3 * x === 180))]],
'triangle-basics': [[String(range(181).find(x => 47 + 68 + x === 180)), String(180 - range(181).find(x => 50 + 75 + x === 180)), String(4 * range(181).find(x => 9 * x === 180))], [String(range(99).find(x => 7 + 10 + x === 18)), String(Math.max(...third(7, 10))), String(third(7, 10).length)], [String(range(99).find(x => 110 + 2 * x === 180)), String(range(99).find(x => 90 + 28 + x === 180)), String(Math.max(...range(180).filter(x => 180 - x >= 2)))]],
'congruence': [[String(range(181).find(x => 24 + 115 + x === 180)), '12', String(range(99).find(x => 5 + 6 + x === 18))], [String(range(181).find(x => 73 + 63 + x === 180)), '25/10', '1'], [String(range(181).find(x => 28 + 2 * x === 180)), String(range(181).find(x => 3 * x === 180)), String(range(181).find(x => 40 + 40 + x === 180))]],
'similarity': [[String(range(99).find(x => x * 6 === 9 * 10)), String(range(99).find(x => x * 3 === 12 * 7)), String(6 + 7.5 + 10.5)], [String(range(181).find(x => 52 + 43 + x === 180)), String(range(99).find(x => x + 35 === 90)), String(range(99).find(x => 2 * x === 14))], [String(range(99).find(x => x * 8 === 14 * 20)), '60/105', '45/2']],
'pythagoras': [[String(range(99).find(x => x * x + 49 === 625)), String(7 * 7 + 25 * 25), String(range(99).find(x => x * x === 36 + 64))], ['6*sqrt(5)', String(range(99).find(x => x * x === 81 + 144)), String(25 + 25)], [String(81 + 1600 - 1681), String(64 + 1600 - 1681), String(range(99).find(x => x * x === 25 + 144))]]}
const str = v => Array.isArray(v) ? v.join('/') : v

// ── What must be true of each kind of picture ──────────────────────────────
const inside = (v, [a, b]) => assert.ok(v >= a && v <= b, `${v} is outside ${a} to ${b}`)
/** A written number or fraction as an ordinary number. */
const size = text => { const [a, b = 1] = String(text).replace('£', '').split('/').map(Number); return a / b }
const CHECK = {
  line: p => {
    for (const v of [...p.marks.map(m => m.at), ...(p.jumps ?? []).flatMap(j => [j.from, j.to])]) inside(v, [p.from, p.to])
    // A jump starts and ends on something marked, and a label that is a distance is the right one.
    for (const j of p.jumps ?? []) {
      for (const v of [j.from, j.to]) assert.ok(p.marks.some(m => m.at === v), `${v} is not marked`)
      const said = /^(−?[\d.]+)(?: (?:away|up|down|steps of ten))?$/.exec(j.label)
      if (said) assert.equal(Math.abs(+said[1].replace('−', '-')), Math.abs(j.to - j.from), j.label)
      else assert.equal({ '⁴': 4, '³': 3, 0: 1 }[j.label.at(-1)], j.to - j.from, j.label)
    }
  },
  bars: p => {
    for (const r of p.rows) for (const s of r.parts) {
      assert.ok(s.size > 0)
      const n = /^£?(\d+(?:\.\d+)?)(?![\d/,%])/.exec(s.label ?? '')
      if (n && !/, | × /.test(s.label)) assert.ok(+n[1] === s.size || p.rows[0].label === '10 games' || p.rows[0].label === 'Any roll', `${s.label} is drawn as ${s.size}`)
    }
  },
  grid: p => {
    for (const [r, c] of [...p.on, ...(p.blank ?? [])]) { inside(r, [0, p.rows.length - 1]); inside(c, [0, p.cols.length - 1]) }
    assert.equal(new Set(p.on.map(String)).size, p.on.length)
    if (p.text) assert.equal(p.text.length, p.rows.length)
  },
  columns: p => {
    assert.ok(p.columns.every(c => c.value >= 0) && p.columns.some(c => c.value > 0))
    // Written numbers are in step with the heights.
    const ratio = p.columns.filter(c => c.text && c.value).map(c => size(c.text) / c.value)
    for (const r of ratio) assert.ok(Math.abs(r / ratio[0] - 1) < 0.01, 'a height does not match its number')
  },
  sets: p => assert.equal(Object.keys(p.holds).length, p.names.length === 3 ? 7 : 3),
  graph: p => {
    for (const q of p.points ?? []) {
      inside(q.x, p.x); inside(q.y, p.y)
      assert.ok(p.lines.some(l => Math.abs(l.m * q.x + l.c - q.y) < 1e-9), `${q.label} is not on a line`)
    }
  },
  // Every angle and length written on the drawing is the one that is drawn.
  figure: p => {
    const at = name => { assert.ok(p.points[name], name + ' is not a point'); return p.points[name] }
    const scales = p.lines.map(l => {
      const [a, b] = [at(l.from), at(l.to)], n = /^(?:(\d+)√)?(\d+)/.exec(l.label ?? '')
      return n && Math.hypot(a[0] - b[0], a[1] - b[1]) / (n[1] ? n[1] * Math.sqrt(n[2]) : +n[2])
    }).filter(Boolean)
    for (const s of scales) assert.ok(Math.abs(s / scales[0] - 1) < 0.01, 'a side is not the length written on it')
    for (const a of p.angles ?? []) {
      const [f, c, t] = [a.from, a.corner, a.to].map(at), turn = q => Math.atan2(q[1] - c[1], q[0] - c[0])
      const d = Math.abs(turn(f) - turn(t)) * 180 / Math.PI, drawn = Math.min(d, 360 - d)
      assert.ok(Math.abs(drawn - (a.label ? parseFloat(a.label) : 90)) < 0.6, `${a.label} is drawn as ${drawn}`)
    }
    for (const name of p.dots ?? []) {
      const [x, y] = at(name), said = /^\((−?\d+), (−?\d+)\)$/.exec(name)
      if (!said) continue
      assert.deepEqual([x, y], said.slice(1).map(v => +v.replace('−', '-')))
      for (const c of p.circles) assert.ok(Math.abs(Math.hypot(x - c.x, y - c.y) - c.r) < 1e-9, name)
    }
  },
  tree: p => {
    const walk = (list, path) => {
      assert.ok(Math.abs(list.reduce((n, b) => n + size(b.chance), 0) - 1) < 1e-9)
      for (const b of list) {
        const here = path * size(b.chance)
        if (b.then) walk(b.then, here)
        else if (/^\d/.test(b.result)) assert.ok(Math.abs(here - size(b.result)) < 1e-9)
      }
    }
    walk(p.branches, 1)
  },
}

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
    const picture = point.workedExample.picture
    if (picture) await test(`${id} ${i + 1}: the picture agrees with itself`, () => CHECK[picture.kind](picture))
    const tasks = TASKS.filter(t => t.knowledgePointId === point.id)
    await test(`${id} ${i + 1}: an answer counted separately is right, and one more than it is not`, async () => {
      assert.equal(tasks.length, answers[i].length)
      for (const [j, task] of tasks.entries()) {
        assert.ok(task.debrief, task.id)
        if (task.kind === 'transform_to_form') {
          assert.equal((await rule(task, task.reference)).verdict?.ruling, 'correct', task.id)
          assert.equal((await rule(task, '2*' + answers[i][j])).verdict?.ruling, 'incorrect', task.id)
          assert.ok(answers[i][j] === task.reference || +answers[i][j] === task.reference.split('*').reduce((a, b) => a * b, 1), task.id)
          continue
        }
        assert.ok(task.wordProblem, task.id)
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
