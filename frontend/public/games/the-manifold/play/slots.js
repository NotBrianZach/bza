// Three ledgers on the shelf, chosen before anything else.
//
// The first ledger deliberately keeps the original key names. A campaign saved
// before ledgers existed IS the first ledger, with no migration pass to run and
// nothing to lose if one had failed halfway. Only the second and third carry a
// prefix. That asymmetry is worth the small ugliness in `keyFor`: a player who
// updates mid-expedition finds their week exactly where they left it.
//
// The Chronicle is NOT slotted. Its own page says "collected across all
// campaigns", and `journal.recover` exists to rebuild it from whatever saves it
// can still find, so it is meta-progression by intent. Three ledgers do not
// change that: pages found in any of them belong to the reader, not the party.
export const count=3
export const parts=['chapter1','cathedral','library']
const legacy={chapter1:'manifold.chapter1.1',cathedral:'manifold.cathedral.1',library:'manifold.library.1'}
const choiceKey='manifold.ledger'
export const keyFor=(slot,which)=>slot?`manifold.s${slot+1}.${which}.1`:legacy[which]
const stampKey=slot=>slot?`manifold.s${slot+1}.stamp`:'manifold.stamp'
function shelf(){
 try{return globalThis.localStorage}catch{return null}
}
function read(box,name){
 try{return JSON.parse(box?.getItem(name))}catch{return null}
}
// Which ledger is open. Held here rather than in main.js because tower.js and
// atlas.js build their own saves from it and must agree about which shelf they
// are reading, including on a reload that lands straight back in a chapter.
let current=0
export const chosen=()=>current
export function use(slot,box=shelf()){
 current=slot>=0&&slot<count?slot:0
 try{box?.setItem(choiceKey,String(current))}catch{}
 return current
}
export function restore(box=shelf()){
 const n=Number(box?.getItem(choiceKey))
 current=Number.isInteger(n)&&n>=0&&n<count?n:0
 return current
}
export const key=(which,slot=current)=>keyFor(slot,which)
// Stamped on every write so the shelf can say which ledger was last open. Older
// saves have no stamp and report none rather than a false "just now".
export function touch(slot=current,box=shelf(),now=Date.now()){
 try{box?.setItem(stampKey(slot),String(now))}catch{}
}
export function erase(slot,box=shelf()){
 for(const which of parts){
  try{box?.removeItem(keyFor(slot,which))}catch{}
 }
 try{box?.removeItem(stampKey(slot))}catch{}
}
// What the shelf shows for one ledger. Deliberately tolerant: a half-written or
// hand-edited save should make a ledger look thin, never throw on the way to the
// title screen.
export function digest(slot,box=shelf()){
 const academy=read(box,keyFor(slot,'chapter1'))
 const cathedral=read(box,keyFor(slot,'cathedral'))
 const library=read(box,keyFor(slot,'library'))
 const stamp=Number(box?.getItem(stampKey(slot)))||0
 const lines=[]
 if(academy&&!academy.study)lines.push({chapter:0,
  label:academy.won?'The Rector has fallen':'Week '+(academy.week||1),
  detail:academy.won?'Academy complete':academy.team?'In the field':'At the university'})
 if(cathedral?.team){
  const cleared=cathedral.clears?.length||0
  lines.push({chapter:1,
   label:cathedral.page==='won'?'The second plate':cleared+(cleared===1?' chamber':' chambers'),
   detail:cathedral.band?'☠ Mortal company':'Cathedral'})
 }
 if(library?.g)lines.push({chapter:2,
  label:library.g.i===9&&library.g.state==='clear'?'The Author is bound':'Leaf '+Math.min((library.highest||0)+1,10),
  detail:library.g.band?'☠ Mortal company':'Library'})
 // The roster is the face of a ledger, so prefer the standing party over
 // whichever chapter happens to be furthest along.
 const roster=academy?.roster?.length?academy.roster
  :academy?.team?.length?academy.team
  :cathedral?.team?.length?cathedral.team
  :library?.g?.team?.length?library.g.team:[]
 const scholars=roster.filter(h=>h?.name&&!h.dead).slice(0,4).map(h=>h.name)
 const graves=(academy?.grave?.length||0)+(cathedral?.band?.graves?.length||0)
 return {slot,empty:!lines.length,lines,scholars,graves,stamp,
  level:academy?.level??cathedral?.level??library?.g?.level??null}
}
export const all=(box=shelf())=>Array.from({length:count},(_,i)=>digest(i,box))
