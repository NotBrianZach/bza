import {manifold,identity,mirror,swap,shear,turn,simplex,reduce,sub,same,sq} from './space.js'
export const worlds=['','Erased','Written','Unwritten'],floors=['','Crypt','Nave','Crown']
import * as F from './faculty.js'
export const names=['Elian','Ivo','Ysra','Maud','Witness']
export const rooms=[
 ['The Divided Hall','The Indexer','Cross to the blue room. Your row, column and floor stay exactly the same.','A new direction','The next tile can be in another room.'],
 ['The Locked Cell','Folded Knight','The bars surround Elian on this side. Walk through the veil, then attack from the other side.','Escape','A cage needs walls in every direction to hold you.'],
 ['Correspondence','The Indexer','Red marks reach both rooms. Move sideways to leave the marked column.','Matching squares','Crossing changes only your room. The same column can still be dangerous.'],
 ['The Third Shelf','Bookworm','A third room opens on the left. The worm changes rooms each round, swapping places with anyone in its way.','Three worlds','Erased and Unwritten are two steps apart. Written lies between them.'],
 ['The Long Shadow','The Ink Choir','Three shadows share one life. Use Extrude to hit every shadow on a matching square.','Stretch an attack','A point extended through the rooms becomes a line.'],
 ['The Blind Cartographer','Cartographer','One direction disappears from his map each round. Escape the striped line or guard against it.','Projection','Any two places that differ only along the forgotten direction cast the same shadow.'],
 ['The Turning Stair','The Spiral','Three coils occupy different floors. Turn height into rooms with Elian, then pierce them with Ysra.','Quarter turn','A vertical line becomes a line across worlds. Four quarter turns bring it home.'],
 ['The Orthogonal','The Orthogonal','Hit from four independent directions. Try the four starting squares. A repeated direction is blocked.','Four directions','A hit from the opposite side still follows the same line. Each new direction adds to the span.'],
 ['The Fifth Chair','The Empty Binding','Place four scholars on the marked corners. The Witness holds the fifth in Unwritten. Enclose the seal to open the book.','The fifth vertex','Four scholars form a solid in Erased. The Witness gives it depth along the fourth direction.'],
 ['The Last Period','The Author','Strike the hand, eye and heart across the three rooms. At half health the Author turns the page. Enclose the final seal.','A finite ending','For the first time in its existence, there was an outside.']
]
export const center=[3,3,2,2],pads=[[2,2,1,1],[2,4,3,1],[4,2,3,1],[4,4,1,1],[3,3,2,3]]
// Two veils: Erased–Written, then Written–Unwritten. Deeper in the Library the
// correspondence between rooms is rewritten, so the ladder replaces a veil
// rather than stacking another one on top — each rung stays one sentence the
// player can hold in their head while planning a crossing.
const plain=identity(3)
export const rungs=[
 ['A crossing changes only the room. Your column, row and floor are identical on both sides.',[plain,plain]],
 ['Erased numbers its columns backwards. Crossing out of Written sends column 1 to column 5.',[mirror(3,0,5),plain]],
 ['Unwritten reads rows as columns. Crossing there exchanges your column and your row.',[mirror(3,0,5),swap(3,0,1)]],
 ['In Erased the floor leans into the column. Crossing from the Crown arrives one column further on, from the Crypt one column back, and from the Nave where you expect. At the far column there is no counterpart at all, and so no crossing.',[shear(3,0,2,1,2),swap(3,0,1)]],
 ['The page has turned. Erased now reads rows as columns, and crossing into Unwritten numbers the rows backwards.',[swap(3,0,1),mirror(3,1,5)]]
]
// The rung a leaf opens on. Which rung is in force is state, not a constant:
// the Author rewrites it at the page turn, while the party is mid-formation.
export const rung=i=>[0,0,0,1,1,2,2,3,3,3][i]
const boards=rungs.map(([,veils])=>manifold([5,5,3,3],veils))
const board=g=>boards[g.rung??rung(g.i)]
// Two squares are the same point of the manifold read in different charts.
// Under the identity this is just equal column, row and floor.
export const aligned=(g,a,b)=>{const q=board(g).image(a,b[3]);return !!q&&same(q,b)}
export const counterpart=(g,p,w)=>board(g).image(p,w)
// A key shared by every chart's reading of one point, for tracing twins.
export const orbit=(g,p)=>board(g).pull(1,p).slice(0,3)
// Displacement read in `from`'s chart, with the separation in rooms discarded:
// what "the same square in every room" means once the rooms disagree.
export const local=(g,from,to)=>sq(board(g).pull(from[3],to).slice(0,3),from.slice(0,3))
export const live=g=>g.team.filter(h=>h.hp>0)
export const free=g=>live(g).filter(h=>!h.done)
// `id` is who a unit is; `k` is what it was trained as. The two coincide while
// the party is exactly one scholar per discipline, so every public entry point
// takes an id and every table lookup takes a k. A roster larger than four
// separates them without touching the rules below.
export const unit=(g,id)=>g.team.find(h=>h.id===id)
export const member=(g,k)=>live(g).find(h=>h.k===k)
export const nameOf=h=>h&&(h.name||names[h.k])
export const inside=(g,p)=>board(g).inside(p)&&p[3]>=(g.i<3?2:1)&&(g.i>=5||p[2]===2)
export const roomList=g=>g.i<3?[2,3]:[1,2,3]
export const occupied=(g,p)=>[...live(g).map(h=>h.p),...g.parts,...g.walls].some(q=>same(p,q))
export function moves(g,h){
 if(h.done||!h.hp||h.walked||g.shift||g.state!=='play')return []
 return board(g).reach(h.p,g.i===0?1:2,p=>!inside(g,p)||occupied(g,p))
}
const copy=structuredClone
const life=[16,24,18,15,20]
export function begin(i=0,level=0){
 const starts=[[2,2,2,2],[2,4,2,2],[4,2,2,2],[4,4,2,2]]
 if(i===1){starts[0]=[2,3,2,2];starts[1]=[3,4,2,2]}
 if(i===2)starts[1]=[2,3,2,3]
 if(i===7)starts.splice(0,4,[2,3,2,2],[3,2,2,2],[3,3,1,2],[3,3,2,3])
 const team=starts.slice(0,[1,2,2,3][i]||4).map((p,k)=>({p,id:k,k,hp:life[k],max:life[k]}))
 const max=[6,10,14,19,26,37,42,20,1,68][i]+(i>2&&i!==7&&i!==8?level*4:0)
 let parts=[[4,3,2,3]]
 if(i===1)parts=[[4,3,2,2]]
 if(i===3)parts=[[3,3,2,1]]
 if(i===4||i===9)parts=[1,2,3].map(w=>[3,3,2,w])
 if(i===5||i===7||i===8)parts=[center]
 if(i===6)parts=[1,2,3].map(z=>[3,3,z,2])
 const g={i,level,state:'play',team,max,hp:max,parts,round:1,rung:rung(i),basis:[],walls:i===1?boards[rung(i)].neighbors(starts[0]).filter(p=>p[3]===2):[],log:[],seal:false,broken:false}
 if(i===8)bind(g)
 reveal(g)
 return g
}
function bind(g){
 g.seal=true;g.parts=[center]
 // The Author pushes everyone one square farther from the example corners.
 g.team.forEach(h=>{
  const [x,y]=pads[h.k]
  h.p=[g.i===9?(x===2?1:5):x,y,2,2]
  h.hp=Math.max(8,h.hp)
 })
 g.team.push({id:4,k:4,witness:true,p:pads[4],hp:20,max:20})
}
export function hull(g){return simplex(live(g).map(h=>h.p))}
function check(g){
 if(g.seal&&live(g).length===5&&hull(g).contains(center,true)){
  g.seal=false;g.broken=true
  g.log.unshift('The five corners close. The seal breaks.')
  if(g.i===8)g.hp=0
 }
 if(g.hp<=0)g.state='clear'
}
export function danger(g,p){
 if(g.bindingAttack)return p[3]===2
 // A hazard is written in the chart the Library wrote it in and read in yours.
 // Under a rewritten veil the same line of attack falls on different columns
 // in different rooms; the stripes on the board are its reading, not its cause.
 const [x,y,z]=board(g).pull(g.mark[3],p),w=p[3]
 switch(g.i){
 case 0:return w===2
 case 1:return w===2&&y===3
 case 2:return x===g.mark[0]
 case 3:return w===g.parts[0][3]
 case 4:return y===g.mark[1]
 case 5:return [x,y,z,w].every((v,j)=>j===g.axis||v===g.mark[j])
 case 6:return z===g.mark[2]&&w===g.mark[3]
 case 7:return z===g.mark[2]
 case 9:return g.broken?w===g.mark[3]:x===g.mark[0]||y===g.mark[1]
 }
}
function reveal(g){
 const a=live(g)
 g.mark=[...a[(g.round-1)%a.length].p]
 g.axis=[3,2,0,1][(g.round-1)%4]
 g.bindingAttack=g.seal
 g.hit=(g.i<3?4:6)+g.level
 if(g.i===9&&!g.seal&&!g.broken)g.muted=[]
 g.warning=g.seal?'The whole Written room':[
 'All of Written','Middle row in Written','Column '+g.mark[0]+' in both rooms',worlds[g.parts[0][3]]+' room','Row '+g.mark[1]+' across all rooms','Ignores '+['column','row','floor','room'][g.axis]+' through '+nameOf(a[(g.round-1)%a.length]),floors[g.mark[2]]+' in '+worlds[g.mark[3]],floors[g.mark[2]]+' across all rooms','',g.broken?worlds[g.mark[3]]+' room':'Cross through column '+g.mark[0]+' and row '+g.mark[1]
 ][g.i]
 for(const h of a)Object.assign(h,{done:!!h.witness,walked:false,acted:false,guard:0})
 if(g.band)for(const h of a)F.spirit(h,g.round,g.team.some(t=>!t.hp))
}
export const writing=g=>g.i===9&&!g.seal&&!g.broken&&!g.shift
export const threat=g=>g.hit+(writing(g)&&!g.muted.includes(0)?3:0)
export const loss=(g,h)=>!g.shift&&g.state==='play'&&danger(g,h.p)?Math.max(0,threat(g)-h.guard):0
export const regen=g=>writing(g)&&!g.muted.includes(2)?Math.min(5,g.max-g.hp):0
export function walk(g,id,p){
 const h=unit(g,id)
 if(!h)throw Error('No such scholar')
 if(!moves(g,h).some(q=>same(q,p)))throw Error('Unreachable')
 // A crossing is a step that changes the room. Counted here, where the old and
 // new coordinates are both still in hand.
 if(h.p[3]!==p[3])h.crossings=(h.crossings||0)+1
 h.p=p;h.walked=true;check(g)
}
export function rotated(g){
 const next=g.parts.map(p=>turn(p,center,2,3))
 return next.every(p=>inside(g,p)&&!live(g).some(h=>same(h.p,p)))?next:null
}
const independent=(g,v)=>reduce([...g.basis,v],[0,0,0,0]).rank>g.basis.length
export function actions(g,h){
 if(!h.hp||h.done||h.acted||g.shift||g.state!=='play')return []
 const list=[],add=(name,desc,indices=[],damage=0)=>list.push({name,desc,indices,damage})
 if(!g.seal){
  const near=g.parts.map((p,j)=>({p,j,d:board(g).apart(h.p,p)})).filter(t=>t.d<=[16,9,9,16][h.k]&&(g.i!==1||t.p[3]!==h.p[3])).sort((a,b)=>a.d-b.d)
  for(const {p,j} of near){
   const novel=g.i===7&&independent(g,sub(h.p,board(g).pull(h.p[3],p)))
   const dmg=g.i===7?(novel?5:0):[3,4,5,3][h.k]
   add(['Ray','Hammer','Thrust','Lancet'][h.k]+(g.parts.length>1?' · '+(g.i===9?['Hand','Eye','Heart'][j]:worlds[p[3]]+' '+floors[p[2]]):''),g.i===7?(novel?'New direction · 5':'Same line · blocked'):'Hit for '+dmg,[j],dmg)
  }
  if(g.i>=4&&g.i!==7&&(h.k===0||h.k===2)){
   const group=near.map(t=>near.filter(u=>aligned(g,t.p,u.p))).sort((a,b)=>b.length-a.length)[0]
   if(group?.length>1)add(h.k===0?'Extrude':'Transversal',group.length+' parts × 4',group.map(t=>t.j),4*group.length)
  }
  if([6,9].includes(g.i)&&g.parts.length>1&&h.k===0&&rotated(g))add('Quarter turn','Height ↔ rooms')
 }
 if(h.k===1&&g.i>=4)add('Shadow wall','6 guard across this row in every room')
 if(h.k===3&&g.i>=4)add('Confluence','Heal 3 around this square in every room')
 if(h.k===1)add('Shelter','4 guard within 2')
 if(h.k===3)add('Mend','Heal weakest ally by 4')
 add('Brace','Block '+F.brace(h,6)+' this round')
 return list
}
export function cast(g,id,name){
 const h=unit(g,id),a=h?actions(g,h).find(t=>t.name===name):null
 if(!a)throw Error('Unavailable technique')
 h.acted=true
 if(name==='Quarter turn')g.parts=rotated(g)
 if(name==='Shelter')for(const t of live(g))if(board(g).apart(h.p,t.p)<=4)t.guard+=4
 if(name==='Brace')h.guard+=F.brace(h,6)
 if(name==='Shadow wall')for(const t of live(g))if(board(g).pull(h.p[3],t.p)[1]===h.p[1])t.guard+=6
 if(name==='Confluence')for(const t of live(g))if(local(g,h.p,t.p)<=2)t.hp=Math.min(t.max,t.hp+3)
 if(name==='Mend'){
  const t=live(g).sort((a,b)=>(a.hp/a.max)-(b.hp/b.max))[0]
  t.hp=Math.min(t.max,t.hp+4)
 }
 if(a.damage){
  if(g.i===7)g.basis.push(sub(h.p,board(g).pull(h.p[3],center)))
  const oldHP=g.hp
  if(g.i===9&&!g.broken)g.muted=[...new Set([...g.muted,...a.indices])]
  g.hp=Math.max(0,g.hp-a.damage)
  if(g.i===9&&!g.broken&&g.hp<=g.max/2){
   g.hp=g.max/2;g.shift=true
  }
  a.damage=oldHP-g.hp
 }
 g.log.unshift(nameOf(h)+' · '+name+(a.damage?' −'+a.damage:''))
 check(g)
}
export function commit(g,id){
 const h=unit(g,id)
 if(g.state!=='play'||!h||h.done||!h.hp)throw Error('Turn spent')
 h.done=true
 if(g.shift&&F.vacancy(g.band)>=0){g.state='lost';return}
 if(g.shift){
  // The page turns: the Author rewrites the correspondence under the party
  // while they are still walking into formation.
  delete g.shift;g.rung=rungs.length-1;bind(g)
  g.log.unshift('The Author turns the page. The rooms no longer agree as they did.')
  g.round++;reveal(g);return
 }
 if(free(g).length)return
 for(const t of live(g)){
  const n=loss(g,t)
  if(n)g.log.unshift(nameOf(t)+' loses '+n+' HP')
  t.hp=Math.max(0,t.hp-n)
  if(n)F.hurt(g,t)
  if(!t.hp)F.bury(g,t,rooms[g.i][0])
 }
 if(writing(g)){
  const heal=regen(g)
  if(heal){g.hp+=heal;g.log.unshift('Heart restores '+heal+' HP')}
  if(!g.muted.includes(1)&&rotated(g)){g.parts=rotated(g);g.log.unshift('The eye rotates the three parts.')}
 }
 if(g.i===9&&!g.broken&&F.vacancy(g.band)>=0||!live(g).some(t=>!t.witness)||g.seal&&live(g).length<5||g.i===7&&live(g).length<4){g.state='lost';return}
 g.round++
 if(g.i===3){
  const next=[3,3,2,[1,2,3,2][(g.round-1)%4]]
  const displaced=live(g).find(t=>same(t.p,next))
  if(displaced)displaced.p=g.parts[0]
  g.parts=[next]
 }
 reveal(g)
}
export function plan(g,id,draft){
 const v=copy(g)
 for(const a of draft)Array.isArray(a)?walk(v,id,a):cast(v,id,a)
 return v
}


// Pick a legal example step. No saved scripts or changes to the rules.
export function guide(g,h){
 const options=moves(g,h),skills=actions(g,h)
 if(g.state==='clear'||g.shift)return 'Commit'
 if(g.seal){
  const goal=pads[h.k]
  if(!same(goal,h.p)){
   const score=p=>sq(p,goal)+Number(danger(g,p))*.3
   const step=options.filter(p=>sq(p,goal)<sq(h.p,goal)).sort((a,b)=>score(a)-score(b))[0]
   if(step)return step
  }
  return h.acted?'Commit':'Brace'
 }
 if(g.i===6&&h.k===0&&g.parts.every(p=>p[3]===2)&&skills.some(a=>a.name==='Quarter turn'))return 'Quarter turn'
 const best=skills.filter(a=>a.damage).sort((a,b)=>b.damage-a.damage)[0]
 if(g.i===7&&best)return best.name
 if(writing(g)&&h.k===0&&g.parts.every(p=>p[3]===2)&&skills.some(a=>a.name==='Quarter turn'))return 'Quarter turn'
 if(g.i===6&&h.k===2&&best?.name==='Transversal'&&!loss(g,h))return best.name
 if(!h.walked&&loss(g,h)&&g.i!==7){
  const safe=options.filter(p=>!danger(g,p))
  const score=p=>(g.i<=1&&same(p.slice(0,3),h.p.slice(0,3))?-100:0)+sq(p,h.p)*2+Math.min(...g.parts.map(q=>sq(p,q)))
  const step=safe.sort((a,b)=>score(a)-score(b))[0]
  if(step)return step
 }
 if(best)return best.name
 if(!h.acted&&options.length){
  const score=p=>Math.min(...g.parts.map(q=>sq(p,q)))+(g.i===1&&p[3]===2?30:0)
  return options.sort((a,b)=>score(a)-score(b))[0]
 }
 return h.acted?'Commit':'Brace'
}
