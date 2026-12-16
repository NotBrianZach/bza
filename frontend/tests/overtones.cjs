// Run from frontend with node tests/overtones.cjs. No third-party dependencies.
const vm = require('node:vm')
const fs = require('node:fs')
const assert = require('node:assert/strict')
const html = fs.readFileSync('public/overtones.html', 'utf8')
const script = html.match(/<script>([\s\S]+?)<\/script>/)[1]
const el = {
  focus() {},
  querySelector() {},
  addEventListener() {},
  scrollIntoView() {},
  close() {},
  showModal() {},
}
const storage = new Map()
const scope = vm.createContext({
  storage,
  document: { getElementById: () => el, addEventListener() {}, querySelectorAll: () => [] },
  location: { hash: '' },
  window: { scrollTo() {} },
  clearTimeout,
  localStorage: {
    getItem: (k) => storage.get(k),
    setItem: (k, v) => storage.set(k, v),
    removeItem: (k) => storage.delete(k),
  },
  assert,
  console,
})
vm.runInContext(script, scope)
vm.runInContext(
  `
for(const x of pool){
 const nn=notes(x)
 assert.equal(nn.length,6)
 assert.equal(nn[0].pitch<nn[5].pitch,!!(x&1))
 assert.equal(nn[1].time<.3,!!(x&2))
 assert.equal(nn[0].power<nn[5].power,!!(x&4))
 for(const k of range(3)){
  const xs=exhibits(x,k,random(13))
  assert.equal(new Set(xs).size,4)
  const bounds=interval(xs,odd(xs,1<<k))
  assert.equal(bounds.members.length,4)
  assert(!xs.includes(bounds.missing))
  assert.equal(bit(bounds.missing,k),bit(x,k))
  assert.equal(xs[odd(xs,1<<k)],x^7)
  assert.equal(range(3).filter(i=>odd(xs,1<<i)>=0).length,1)
  assert.equal([3,5,6].filter(mask=>odd(xs,mask)>=0).length,2)
  assert(loadCode(binary(x)+k));assert.equal(game.source,x);assert.equal(game.axis,k)
 }
 for(const y of pool){
  const j=combine(x,y,'join'),m=combine(x,y,'meet')
  for(const z of pool){
   if((x&z)===x&&(y&z)===y)assert.equal(j&z,j)
   if((x&z)===z&&(y&z)===z)assert.equal(m&z,z)
  }
 }
}
assert(!loadCode('0020'))
const puzzles=new Set()
for(const seed of range(1000)){
 const {x,y,rack,path}=puzzle(seed)
 puzzles.add([x,y,rack].join(','))
 let reachable=new Set([x])
 for(const step of path){
  assert(!reachable.has(y));assert(rack.includes(step.b))
  const prior=[...reachable]
  for(const v of prior)for(const b of rack){reachable.add(v|b);reachable.add(v&b)}
 }
 assert(reachable.has(y))
 assert.equal(path.reduce((a,s)=>combine(a,s.b,s.op),x),y)
}
assert(puzzles.size>100)
function solve(){
 for(const i of [game.odd,game.axis,game.targets.indexOf(game.source)]){
  dispatch('pick:'+i); dispatch('commit')
 }
 assert.equal(stage,'result');assert.equal(game.score,3)
}
for(players of [1,2,3]){
 begin(5310)
 while(stage==='pass'){
  dispatch('reveal')
  if(stage==='translate'){
   selected=game.choices.indexOf(game.chain.at(-1))
   commit()
  }
 }
 solve()
 assert.equal(game.authors.length,3)
}
assert.equal(storage.size,0)
dispatch('opt');dispatch('branch:2');selected=0;commit();dispatch('reveal');solve()
assert.equal(logs().length,1)
assert.equal(attempts.length,2)
console.log('Passed 24 custom challenges, 512 order triples, 1000 lattice seeds ('+puzzles.size+' distinct), all seat counts, branching and opt-in records.')
`,
  scope,
)
