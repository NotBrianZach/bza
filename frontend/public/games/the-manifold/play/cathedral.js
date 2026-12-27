import * as F from './faculty.js'
import * as A from './annals.js'
import * as V from './space.js'
import {roles,max,copy,guard} from './engine.js'
export const space=V.lattice([5,5,3]), cells=[...space.points()]
const {sq,same,key}=V
export const floors=['','Crypt','Nave','Crown']
export const names=['Bell keeper','Gargoyle','Undertaker','Pendulum','Glass angel','Architect of Graves']
export const laws=[
 'The bell marks the busiest floor at reveal. Climb or descend before it rings.',
 'Its beam threads one row of columns from bottom to top. Change the marked horizontal coordinate. Height alone cannot save you.',
 'The first noncollinear trio at reveal defines a fixed plane. Walk off the red tiles. The plane can tilt through several floors.',
 'A diagonal sheet swings between x + z and y + z. One step sideways or up can cross it.',
 'Glass cuts an exact spherical shell. Step toward the angel or beyond the shell.',
 'Surround the Architect in a solid with four corners. Light the four gold sockets or find your own tetrahedron. Breaking the shell is permanent. Afterward, dodge its rotating planes.'
]
export const chambers={
 porch:['The first bell','The floor gives way. Four pairs of boots stop in midair. The brass plate lifts in your hand.',[[0,4,3,2]]],
 pipes:['The organ loft','A stone throat sings through all three floors. Take the narrow path between the pipes.',[[1,4,2,3],[0,4,4,1]]],
 pendulum:['The tilted aisle','The lamps swing together. Their shadows climb the walls.',[[3,3,4,2],[4,5,3,2]]],
 graves:['The burial plane','Three names appear on one sheet of black marble. The Undertaker waits for a fourth.',[[2,4,3,3],[1,5,2,1]]],
 rose:['The rose window','Every shard is the same distance from its maker. The choir takes a breath.',[[4,4,2,2],[0,3,4,3],[3,5,4,1]]],
 vault:['The last vault','The Architect has left you a drawing with four corners. He has drawn himself inside.',[[5,3,3,2]]]
}
export const route=[['porch'],['pipes','pendulum'],['graves'],['rose','vault'],['vault']]
export const pads=[[2,2,1],[2,4,3],[4,4,1],[4,2,3]]
export const position=p=>'('+p.join(', ')+')'
export const kits=[
 [['Section','Strike the entire floor you stand on for 5. It echoes for 3 next round.','self'],['Ray','Hit one foe within 4 for 3. No echo.','enemy'],['Tetrahedron','8 inside or on the solid formed by four scholars. Echoes for 3.','self']],
 [['Shelter','Give 4 guard to everyone within 2, including yourself.','self'],['Hammer','4 damage within 2.','enemy'],['Reflection','Swap a foe between Crypt and Crown for 5. Range 3. Needs a free landing.','enemy']],
 [['Thrust','5 damage within 2.','enemy'],['Dive','7 damage within 3 from a higher floor.','enemy'],['Orbit','Turn 90° around a foe within 2 in the horizontal plane. Hit for 4 and gain 3 guard.','enemy']],
 [['Lancet','3 damage within 4.','enemy'],['Diffusion','Heal everyone within 2 by 3. Two uses per room.','self'],['Flux','Hit a foe on another floor within 4 for 5.','enemy']]
]
export const alive=g=>g.team.filter(h=>h.hp>0)
export const foes=g=>g.enemies.filter(e=>e.hp>0)
export const units=g=>[...alive(g),...foes(g)]
export const at=(g,p)=>units(g).find(t=>same(t.p,p))
// A break costs a step, holding buys one. Three steps is worth more here than it
// is in the Academy, because a climb costs a step like any other move, so
// Courageous is the one virtue that changes which floors you can reach.
export const steps=h=>h.shaken?1:h.response==='Courageous'?3:2
export const moves=(g,h)=>h.walked||h.done||!h.hp?[]:space.reach(h.p,steps(h),p=>!!at(g,p))
export function suggestion(g,h){
 const options=moves(g,h)
 if(g.id==='porch'&&g.round===1&&h.p[2]===1)
  return options.find(p=>same(p,[h.p[0],h.p[1],2]))
 if(g.id!=='vault'||g.opened)return
 const goal=pads[h.k],distance=p=>sq(p,goal)
 return options.filter(p=>distance(p)<distance(h.p)&&!pads.some(q=>same(q,p)&&!same(q,goal)))
  .sort((a,b)=>distance(a)-distance(b))[0]
}
export function begin(level=1,party){
 const team=roles.map((role,k)=>({k,role,likeness:party?.[k]?.likeness??null,name:party?.[k]?.name||['Elian','Ivo','Ysra','Maud'][k],max:max[k],hp:max[k],strain:0,guard:0,response:null}))
 return {version:1,level,team,page:'map',stage:0,clears:[],rounds:0,salves:2,boon:'',log:[]}
}
function log(g,s){g.log.unshift(s);g.log=g.log.slice(0,40)}
export function enter(g,id){
 if(g.page!=='map'||!route[g.stage]?.includes(id))throw Error('Room unavailable')
 g.checkpoint=copy(g)
 Object.assign(g,{id,page:'fight',round:1,old:[],fresh:[],opened:false,heals:2,log:[]})
 const start=[[1,2,1],[1,4,1],[2,3,1],[1,3,1]]
 g.fallen=[]
 g.team.forEach((h,i)=>Object.assign(h,{p:start[i],done:false,guard:0}))
 g.enemies=chambers[id][2].map(([type,...p],j)=>{
  const hp=Math.ceil([12,16,21,14,13,38][type]*(g.level===2?1.25:1))
  return {type,j,name:names[type],art:16+type,p,hp,max:hp}
 })
 reveal(g)
}
export function doorway(g){
 const start=copy(g.checkpoint)
 if(g.band){
  if(F.vacancy(g.band)>=0)throw Error('Appoint a successor first')
  F.join(start,g.band)
 }
 return start
}
export function retry(g){
 let start=doorway(g)
 enter(start,g.id);return start
}
export function solid(g){
 const v=alive(g).map(h=>h.p)
 if(v.length<4)return null
 const hull=V.simplex(v)
 return hull.rank===3?hull:null
}
function fixed(g,e){
 const live=alive(g),r=g.round
 const plane=(n,p)=>cells.filter(V.hyperplane(n,p))
 const axial=(dim,v)=>cells.filter(p=>p[dim]===v)
 const best=dim=>[...live].sort((a,b)=>live.filter(h=>h.p[dim]===b.p[dim]).length-live.filter(h=>h.p[dim]===a.p[dim]).length)[0].p[dim]
 switch(e.type){
 case 0:{const z=best(2);return [axial(2,z),4,floors[z]+' toll']}
 case 1:{const i=(r-1)%2,v=best(i);return [axial(i,v),5,(i?'Row ':'Column ')+v+' · all floors']}
 case 2:{
  for(let i=2;i<live.length;i++){
   const group=[live[0],live[1],live[i]],s=V.simplex(group.map(h=>h.p))
   if(s.rank===2)return [cells.filter(s.spans),6,'Burial plane']
  }
  const v=best(2);return [axial(2,v),5,floors[v]+' · collapsed plane']}
 case 3:{
  const a=r%2?[1,0,1]:[0,1,1],p=live[(r-1)%live.length].p
  return [plane(a,p),5,(r%2?'x':'y')+' + z = '+V.dot(a,p)]}
 case 4:{
  const d=Math.min(...live.map(h=>sq(h.p,e.p)))
  return [cells.filter(p=>sq(p,e.p)===d),5,'Shell · radius √'+d]}
 case 5:{
  const i=(r-1)%3,v=best(i)
  return [axial(i,v),g.opened?7:4,['Column '+v,'Row '+v,floors[v]][i]+' · judgment']}
 }
}
// The Cathedral's reading of a closed rank. Same question as the Academy's, same
// answer table in faculty.virtue, different ruler: "within 2" here is the squared
// distance every other Cathedral rule already means by it — Shelter, Hammer and
// Orbit all measure with `sq` — rather than the step count, which would have to
// price a climb and would make a rank mean something different from standing
// near someone.
//
// Safe to read at reveal instead of at the bell that caused the break. Nothing
// between a wound and the next reveal moves a scholar, so this sees exactly the
// shape the bell left behind. A companion killed by that same bell is already
// buried by then, which is why it reports Courageous — and is also why they no
// longer count toward the two who must still be standing.
export function tempered(g,h){
 if(!h?.hp||h.response)return null
 return F.virtue({
  ranked:alive(g).filter(t=>t!==h&&sq(t.p,h.p)<=4).length>=2,
  fallen:g.team.some(t=>!t.hp),
  hurt:h.hp*2<=h.max
 })
}
function reveal(g){
 const fallen=g.team.some(t=>!t.hp)
 for(const h of alive(g)){
  h.walked=false;h.acted=false;h.done=false;h.guard=(g.level===0?2:0)+(g.boon==='iron'?1:0)
  h.shaken=false
  if(h.strain<6)continue
  const held=tempered(g,h)
  h.strain=0
  if(held){h.response=held;h.virtues=(h.virtues||0)+1;log(g,h.name+' holds · '+held+'.')}
  else{h.shaken=true;log(g,h.name+' breaks. Only one step this round.')}
 }
 // Three passes, because each one can undo the last and the order is the ruling.
 // Focused hands guard to someone else, so it cannot run in the loop above or it
 // would reach a companion whose own reveal has not reset their guard yet. Then
 // traits and afflictions, last as in the Academy, so Despair still empties a
 // Stalwart scholar. Then the break, which takes starting guard absolutely —
 // including guard a companion's Focused would have given it.
 for(const h of alive(g)){
  if(h.response==='Stalwart')guard(h,2)
  if(h.response==='Focused')for(const t of alive(g))if(t!==h&&sq(t.p,h.p)<=4)guard(t,1)
 }
 for(const h of alive(g)){
  if(g.band)F.spirit(h,g.round,fallen)
  if(h.shaken)h.guard=0
 }
 for(const e of foes(g)){
  const [tiles,dmg,label]=fixed(g,e)
  e.intent={tiles,dmg:dmg+Number(g.level===2&&g.round>=4),label}
 }
}
export const skills=(g,h)=>[...kits[h.k].filter((_,i)=>i<2||g.stage>0),['Brace','Protect yourself with '+F.brace(h,4)+' guard.','self']]
const mirror=p=>[p[0],p[1],4-p[2]]
export function targets(g,h,s){
 if(!h||h.done||h.acted||!h.hp)return []
 const skill=skills(g,h).find(t=>t[0]===s)
 if(!skill)return []
 if(s==='Diffusion'&&!g.heals||s==='Tetrahedron'&&!solid(g))return []
 if(skill[2]==='self')return [h.p]
 return foes(g).filter(e=>{
  const d=sq(h.p,e.p)
  if(s==='Reflection')return e.type!==5&&d<=9&&!at(g,mirror(e.p))
  if(s==='Orbit'){
   const q=V.turn(h.p,e.p)
   return d<=4&&space.inside(q)&&!at(g,q)
  }
  if(s==='Dive')return h.p[2]>e.p[2]&&d<=9
  if(s==='Flux')return h.p[2]!==e.p[2]&&d<=16
  return d<=(['Ray','Lancet'].includes(s)?16:4)
 }).map(e=>e.p)
}
function strike(g,e,n){
 if(!e?.hp)return
 if(e.type===5&&!g.opened){log(g,'The sealed shell deflects the attack.');return}
 e.hp=Math.max(0,e.hp-n);log(g,e.name+' −'+n+' HP'+(e.hp?'':' · defeated'))
}
function wound(g,h,n){
 const block=Math.min(n,h.guard);h.guard-=block;n-=block
 // A scholar who has taken hold stops accruing strain for the rest of the
 // descent, exactly as engine.stricken refuses to add any once a response is
 // set. Without this a virtue would just postpone the next break, and the
 // reward for arranging a rank would last one volley.
 if(n){h.hp=Math.max(0,h.hp-n);F.hurt(g,h);if(!h.hp){F.bury(g,h,chambers[g.id][0]);h.fell=true};if(!h.response)h.strain++;log(g,h.name+' −'+n+' HP'+(h.hp?'':' · fallen'))}
}
export function surround(g){
 const boss=foes(g).find(e=>e.type===5)
 return !!boss&&!!solid(g)?.contains(boss.p,true)
}
function unseal(g){
 if(!g.opened&&surround(g)){
  g.opened=true;log(g,'Four corners enclose the Architect. His shell shatters.');strike(g,g.enemies[0],10)
  // Every scholar still standing is one of the four corners by definition:
  // `solid` needs all four alive to have a rank of three.
  for(const h of alive(g))h.corners=(h.corners||0)+1
 }
}
export function walk(g,k,p){
 const h=g.team[k]
 if(h.done||h.walked||!h.hp||!moves(g,h).some(q=>same(q,p)))throw Error('Illegal walk')
 h.walked=true;h.p=[...p];unseal(g)
}
export function cast(g,k,s,p){
 const h=g.team[k]
 if(!targets(g,h,s).some(q=>same(q,p)))throw Error('Illegal technique '+s)
 h.acted=true
 const e=at(g,p)
 log(g,h.name+' · '+s)
 switch(s){
 case 'Brace':guard(h,F.brace(h,4));break
 case 'Shelter':alive(g).filter(t=>sq(h.p,t.p)<=4).forEach(t=>guard(t,4));break
 case 'Diffusion':g.heals--;alive(g).filter(t=>sq(h.p,t.p)<=4).forEach(t=>t.hp=Math.min(t.max,t.hp+3));break
 case 'Section':case 'Tetrahedron':{
  const hull=s==='Tetrahedron'?solid(g):null
  g.fresh=cells.filter(q=>hull?hull.contains(q):q[2]===h.p[2])
  for(const enemy of foes(g))if(g.fresh.some(q=>same(q,enemy.p)))strike(g,enemy,hull?8:5)
  break}
 case 'Reflection':e.p=mirror(p);strike(g,e,5);break
 case 'Orbit':h.p=V.turn(h.p,p);guard(h,3);unseal(g);strike(g,e,4);break
 default:strike(g,e,({Ray:3,Hammer:4,Thrust:5,Dive:7,Lancet:3,Flux:5})[s])
 }
}
function settle(g){
 g.rounds++
 for(const t of units(g))if(g.old.some(p=>same(p,t.p)))t.k==null?strike(g,t,3):wound(g,t,3)
 for(const e of foes(g))for(const h of alive(g))if(e.intent.tiles.some(p=>same(h.p,p)))wound(g,h,e.intent.dmg)
 for(const h of g.team)h.guard=0
 if(!alive(g).length||g.id==='vault'&&!g.opened&&alive(g).length<4){
  g.page='lost';return
 }
 if(!foes(g).length){
  g.clears.push(g.id)
  g.fallen=g.team.filter(h=>!h.hp).map(h=>h.name)
  // A chamber counts for whoever was still standing when it went quiet, and the
  // margin is written here rather than at the end of the descent — there may
  // not be an end of the descent.
  for(const h of g.team){
   if(h.hp)h.chambers=(h.chambers||0)+1
   if(!h.dead)A.inscribe(h,A.cathedral)
  }
  g.team.forEach(h=>{h.hp=Math.max(g.band?0:1,h.hp);h.strain=Math.max(0,h.strain-A.relief(h))})
  delete g.checkpoint
  g.page=g.id==='vault'?'won':'clear'
  return
 }
 g.old=g.fresh;g.fresh=[];g.round++;reveal(g)
}
export function commit(g,k){
 if(k!=null){
  const h=g.team[k]
  if(!h.hp||h.done)throw Error('Activation spent')
  h.done=true
 }
 if(k==null||!foes(g).length||alive(g).every(t=>t.done))settle(g)
}
export function forecast(g){const v=copy(g);settle(v);return v}
export function advance(g){
 if(g.page!=='clear')throw Error('Clear the room first')
 g.stage=g.id==='rose'?4:g.stage+1
 g.page=g.stage===3?'rest':'map'
 if(g.id==='rose'){
  g.salves+=2
  for(const h of g.team)h.max+=3,h.hp=Math.min(h.max,h.hp+6)
 }
}
export function rest(g,boon){
 if(g.page!=='rest'||!['iron','spring'].includes(boon))throw Error('No rest')
 g.boon=boon
 for(const h of g.team){h.strain=0;h.hp=boon==='spring'?h.max:Math.min(h.max,h.hp+6)}
 g.page='map'
}
export function aid(g,k){
 const h=g.team[k]
 if(g.page==='map'&&g.salves&&h.hp<h.max){g.salves--;h.hp=Math.min(h.max,h.hp+6)}
}
