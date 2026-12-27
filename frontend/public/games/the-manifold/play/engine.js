import {applicant,spirit,scar,brace,virtues,virtue} from './faculty.js'
import {inscribe,relief} from './annals.js'
import * as Q from './quirks.js'
import {advance,migrate,prepare,techniques} from './disciplines.js'
import {extraRooms,visitors,trials,rooted,pattern,health} from './encounters.js'
import * as V from './space.js'
const {space,read,write}=V.flat
const observe=new WeakMap()
export function record(g,callback){if(callback)observe.set(g,callback);else observe.delete(g)}
function frame(g,s,p,targets,shape){observe.get(g)?.(s,p,targets,shape)}
export const roles=['Surveyor','Penitent','Fencer','Physician'],classes=[0,1,2,3],max=[16,24,18,15]
const names=['Elian','Ivo','Ysra','Maud','Corin','Hugo','Sabine','Ines','Arno','Ulric','Hester','Junia','Giles','Aldo','Isolde','Thea']
export const variants=['Open triangle','Long lever','Exchange','Ligature']
export const variantText=['7 damage but the edges are safe.','Push 3 instead of 2, lose the hit.','Swap within 5 instead of 3, spending movement.','Clear growth only, range 6.']
export const rooms={...extraRooms,
 drill:['Novice Drill',['Scribe'],2,0,'A quill scratches a line between the two most distant scholars.'],
 reading:['Reading Room',['Cantor','Leech'],3,0,'A voice sings beneath the floor. A mouth searches for the living.'],
 lift:['Freight Lift',['Porter','Scribe','Witness'],4,0,'The Porter can knock you into a line. Keep a friend close.'],
 ward:['Silent Ward',['Leech','Leech','Witness'],2,1,'Two mouths share a single appetite. Recover a research folio.'],
 stairs:['Archive Stairs',['Scribe','Cantor'],0,1,'Walk between the notes to salvage a research folio.'],
 boss:['The Rector of Measures',['Rector'],6,0,'Break his seals with echoes or draw his own line through him.']
}
export const enemyTypes={...visitors,Cantor:[11,4],Leech:[5,5],Porter:[9,6],Witness:[7,8],Scribe:[8,9],Rector:[36,7]}
export const copy=x=>JSON.parse(JSON.stringify(x))
export const pts=[...space.points()].map(([x,y])=>write([x,8-y]))
export const x=p=>p%10,y=p=>Math.floor(p/10),dist=(p,q)=>Math.sqrt(V.sq(read(p),read(q))),coord=p=>'('+x(p)+', '+y(p)+')'
export const cross=(a,b,p)=>(x(b)-x(a))*(y(p)-y(a))-(y(b)-y(a))*(x(p)-x(a))
export const signs=([a,b,c],p)=>[cross(a,b,p),cross(b,c,p),cross(c,a,p)]
export function footprint(v,open=false,long=false){
 const shape=V.simplex(v.map(read))
 if(shape.rank!==v.length-1)return []
 return pts.filter(p=>v.length===2&&long?shape.spans(read(p)):shape.contains(read(p),v.length===3&&open))
}
export const living=g=>g.team.filter(h=>h.hp>0&&!h.out)
export const foes=g=>g.enemies.filter(e=>e.hp>0)
export const body=h=>!h.hp&&!h.out&&!h.dead
export const units=g=>[...g.team.filter(h=>!h.out&&!h.dead),...foes(g)]
export const at=(g,p)=>units(g).find(h=>h.p===p)
export const free=g=>living(g).filter(h=>!h.done)
export const log=(g,m)=>{g.log.unshift(m);g.log.length=Math.min(g.log.length,90)}
export function recruit(g,k){
 const id=g.serial++,taken=new Set([...g.roster,...g.grave].map(h=>h.name))
 let n=0,name
 do{name=names[n%4*4+k]+(n>=4?' '+(1+Math.floor(n/4)):'');n++}while(taken.has(name))
 const h={id,k,name,hp:max[k],max:max[k],strain:0,marks:0,guard:0,b:0,g:0,tally:Q.blank(),quirks:[]}
 prepare(h);g.roster.push(h);return h
}
export function fresh(){
 const g={version:2,level:1,week:1,serial:0,roster:[],picked:[0,1,2,3],silver:6,folios:0,chart:'',learned:[],grave:[],journal:{},log:[],page:'hall',stats:{wins:0,falls:0,echoes:0,uses:{},loss:{},retreats:0,passes:0}}
 for(let i=0;i<8;i++)recruit(g,i%4)
 return g
}
export const party=g=>g.picked.map(id=>g.roster.find(h=>h.id===id))
export function depart(g){
 migrate(g)
 Object.assign(g,{team:copy(party(g)),loot:0,papers:0,trialDone:false,stock:4-g.level,sutures:2,wins:0,stage:0,page:'map',bonds:[],log:[],seed:g.week*971+g.serial})
 // Here rather than in recruit alone, so a campaign saved before quirks existed
 // starts keeping a record on its next descent instead of never. The combat
 // seams all guard on `h.tally` being present for the same reason.
 for(let h of g.team)h.tally=Q.tally(h)
 for(let h of g.team)if(h.friend!=null&&g.team.some(t=>t.id===h.friend))g.bonds.push([h.id,h.friend])
 log(g,'Week '+g.week+' · The descent begins.')
}
export function enter(g,key,study=false){
 g.key=key;g.round=study?2:1;g.page='deploy';g.study=study;g.old=null;g.fresh=null;g.result='';g.prompts=[]
 const formations=[[44,55,36],[54,35,46],[34,45,56]]
 const layout=study||g.week<3?formations[0]:formations[(g.seed+g.stage)%3]
 g.enemies=rooms[key][1].map((name,i)=>({name,id:1000+i,hp:health(enemyTypes[name][0],key,g.level),max:health(enemyTypes[name][0],key,g.level),art:enemyTypes[name][1],guard:0,p:key==='boss'||trials.includes(key)?45:layout[i],seals:key==='boss'?3:0}))
 for(let h of living(g))Object.assign(h,{p:(study?[22,62,46,41]:[22,62,42,31])[h.k],origin:null,bisected:-1,spent:[],done:false,shelter:false,guard:0,vow:false,riposte:false})
 log(g,rooms[key][0]+' · '+rooms[key][4])
 if(study){Object.assign(g.team[3],{hp:3,b:2,g:1});reveal(g)}
}
export function study(){let g=fresh();depart(g);enter(g,'reading',true);g.team.forEach(h=>{h.xp=5;prepare(h)});return g}
export function spar(key,level=1){
 const g=fresh();g.level=level
 depart(g)
 for(const h of g.team){h.xp=5;prepare(h)}
 enter(g,key);g.spar=key;g.study=true
 return g
}
export const stricken=(g,h,n)=>{
 if(h.hp<=0||h.response)return
 // Quirks shift what a source costs, but never below nothing and never into
 // healing: a Tempered scholar shrugs the first point off, they do not bank it.
 if(n>0)n=Math.max(0,n+Q.sum(h,'strain'))
 if(h.tally)h.tally.strained+=n
 h.strain=Math.min(6,h.strain+n)
 if(h.strain===6&&!g.prompts.includes(h.id))g.prompts.push(h.id)
}
// Which virtue, if any, a breaking scholar has earned — or null, which is the
// ordinary case and leaves the break exactly as punishing as it was.
//
// Two standing companions within 2, because that is the distance this game
// already means by "near": `near()` uses it, Fixation reads it, the Close Hall
// chart rewards it. One companion is not a rank; requiring two makes the virtue
// something the player spends a turn arranging rather than something that
// happens to be true.
//
// Read at the moment of the break and never re-read, so the answer cannot drift
// between the prompt appearing and the player choosing — `respond` validates
// against a second call, which is only sound because nothing between those two
// moments can move a piece. If a future chapter lets enemies act mid-prompt,
// cache this on the prompt instead.
//
// Which of the three it is comes from faculty.virtue, which the Cathedral asks
// too. Only the measuring is the Academy's: a carried scholar is as good as down
// for this purpose, which is a fact about `out` that no other chapter has.
export function tempered(g,h){
 if(!h||h.hp<=0)return null
 return virtue({
  ranked:living(g).filter(t=>t!==h&&dist(t.p,h.p)<=2).length>=2,
  fallen:g.team.some(t=>!t.hp||t.out),
  hurt:h.hp*2<=h.max
 })
}
export const guard=(h,n)=>h.guard=Math.min(6,h.guard+n)
// Healing one scholar receives from another. Detachment halves it and the mend
// quirks adjust it; healing yourself is never touched by either. One function
// because Diffusion and Suture both do this and had drifted into two spellings
// of the same rule, one of which clamped to max and one of which did not.
export function mend(h,n,from){
 if(from===h)return n
 if(h.response==='Detachment')n=Math.floor(n/2)
 return Math.max(0,n+Q.sum(h,'mend'))
}
const near=(g,h)=>living(g).some(t=>t!==h&&dist(t.p,h.p)<=2)
function sorted(g){return living(g).sort((a,b)=>a.id-b.id)}
function pair(g){
 let best=-1,r=[]
 for(let a of sorted(g))for(let b of sorted(g))if(dist(a.p,b.p)>best){best=dist(a.p,b.p);r=[a,b]}
 return r
}
export function reveal(g){
 g.page='battle';g.old=g.fresh;g.fresh=null
 const live=sorted(g)
 for(let h of live){
  h.done=false;h.origin=null
  if(g.level===0)guard(h,2)
  if(g.level===2&&g.round>=4)stricken(g,h,1)
  if(h.path==='Cartographer'&&g.old)for(let t of live)if(g.old.cells.includes(t.p))guard(t,2)
  if(h.path==='Bastion')for(let t of live)if(t!==h&&sq(t.p,h.p)<=2)guard(t,2)
  if(h.response==='Fixation'&&live.find(t=>t.id===h.fix&&dist(h.p,t.p)<=2))guard(h,2)
  if(h.response==='Stalwart')guard(h,2)
  if(h.response==='Focused')for(let t of live)if(t!==h&&dist(t.p,h.p)<=2)guard(t,1)
  if(g.key==='boss'&&g.round>=7)stricken(g,h,1)
 }
 if(g.chart==='Close Hall')for(let group of [live,foes(g)])for(let h of group)if(group.some(t=>t!==h&&dist(t.p,h.p)<=2))guard(h,1)
 if(!g.study)for(const h of live)spirit(h,g.round,g.team.some(t=>!t.hp||t.out))
 for(let e of foes(g)){
  let i=e.intent={cells:[]},name=e.name
  if(g.level===2&&g.round>=4)guard(e,1)
  if(visitors[name]){
   i.low=e.hp*2<=e.max
   if(trials.includes(g.key))guard(e,g.level===0?3:5)
   if(name==='Binder')i.target=[...live].sort((a,b)=>sq(a.p,e.p)-sq(b.p,e.p))[0]?.id
  }else if(name==='Cantor'){
   let col=g.round%2,axis=col?x:y,best=0
   for(let n=1;n<=(col?9:7);n++){
    let count=live.filter(h=>axis(h.p)===n).length
    if(count>best){best=count;i.cells=pts.filter(p=>axis(p)===n);i.text=(col?'Column ':'Row ')+n+' · 6 damage'}
   }
  }else if(name==='Scribe'){
   let [a,b]=pair(g)
   i.cells=a===b?[a.p]:footprint([a.p,b.p],false,g.chart==='Long Hall')
   i.text='Ink line · 5 damage'
  }else if(name==='Rector'){
   i.plumb=!!(g.round%2);i.double=e.hp<=18
   i.targets=pair(g).map(t=>t.id);i.row=y(live[0].p)
  }else{
   const score=t=>name==='Witness'?-t.strain:dist(e.p,t.p)
   let t=[...live].sort((a,b)=>score(a)-score(b))[0]
   i.target=t.id;i.text=t.name+' · '+({Porter:'3 damage, push 2',Leech:'bite +2 bleed, +1 growth',Witness:'+2 strain if isolated'})[name]
  }
 }
 log(g,'Round '+g.round+(g.old?' · The old shape will ring.':' · Enemy marks revealed.'))
}
export function intent(g,e){
 if(visitors[e.name])return pattern(g,e,sorted(g),pts)
 let i=copy(e.intent)
 if(e.name!=='Rector'){
  if(i.target!=null)i.cells=living(g).filter(h=>h.id===i.target).map(t=>t.p)
  return i
 }
 if(!i.plumb){i.cells=living(g).filter(t=>!near(g,t)).map(t=>t.p);i.text='Census · 4 if isolated'+(g.round%4===0?' · all +1 strain':'');return i}
 let [a,b]=i.targets.map(id=>g.team.find(h=>h.id===id))
 i.cells=a===b?pts.filter(p=>y(p)===i.row):footprint([a.p,b.p],false,true)
 i.self=a!==b&&i.cells.includes(e.p)
 i.text=a===b?'Plumb row '+i.row:'Plumb · '+a.name+' & '+b.name
 if(i.double&&a!==b){
  i.cells=[...new Set([...i.cells,...pts.filter(p=>(x(p)-x(e.p))*(x(a.p)-x(b.p))+(y(p)-y(e.p))*(y(a.p)-y(b.p))===0)])]
  i.text+=' + cross'
 }
 i.text+=' · 6 damage'+(i.self?' · seal hit':'')
 return i
}
export function steps(g,h){
 let n=h.response==='Detachment'||h.response==='Courageous'?3:h.response==='Fixation'&&!living(g).some(t=>t.id===h.fix&&dist(h.p,t.p)<=2)?1:2
 // Floored at one. A scholar carrying both Dead-weight and a far Fixation would
 // otherwise be pinned to the tile they stand on, which reads as a bug rather
 // than as a burden.
 n=Math.max(1,n+Q.sum(h,'steps'))
 return space.reach(read(h.p),n,p=>at(g,write(p))).map(write)
}
function shove(g,h,t,n){
 if(rooted(t.name))return
 let dx=x(t.p)-x(h.p),dy=y(t.p)-y(h.p),d=Math.abs(dx)>=Math.abs(dy)?Math.sign(dx):10*Math.sign(dy)
 while(n--&&pts.includes(t.p+d)&&!at(g,t.p+d))t.p+=d
 log(g,t.name+' pushed to '+coord(t.p)+'.')
}
function hit(g,t,n,src,kind='direct',bite=false){
 if(!t||t.hp<=0)return
 const enemy=t.k==null
 if(!enemy&&kind==='direct'&&t.vow){
  let v=living(g).find(h=>h.k===1);t.vow=false
  if(v){log(g,v.name+' shields '+t.name+'.');if(v!==t&&v.tally)v.tally.shielded++;t=v;n=Math.max(0,n-(v.path==='Martyr'?6:4))}
 }
 if(bite){t.b=Math.min(8,t.b+2);t.g=Math.min(2,t.g+1);log(g,t.name+' bitten · bleed '+t.b+', growth '+t.g+'.')}
 if(kind==='echo'&&t.seals)t.seals--
 if(kind!=='true'&&kind!=='bleed'){
  n=Math.max(0,n-(t.seals||0))
  // Ward sits between seals and guard deliberately. Ahead of guard it would
  // spend itself on blows the guard was going to eat anyway; behind guard it
  // would do nothing on the turns guard already held. Here it is the floor a
  // scholar keeps once the guard is gone.
  if(!enemy)n=Math.max(0,n-Q.sum(t,'ward'))
  const block=Math.min(t.guard,n);t.guard-=block;n-=block
 }
 t.hp=Math.max(0,t.hp-n)
 if(!bite)log(g,src.name+' · '+t.name+' −'+n+' HP'+(!t.hp?(enemy?' slain':' fallen'):'')+'.')
 if(enemy){
  // Credited on the killing blow only, and only to a scholar. `src` is an enemy
  // for enemy-on-enemy echoes, and those have no tally to write to.
  if(!t.hp&&src?.tally){src.tally.slain++;if(t.name==='Rector')src.tally.bosses++}
  return
 }
 g.stats.loss[src.name]=(g.stats.loss[src.name]||0)+n
 if(n&&t.tally)t.tally.wounds++
 // Counted on the scholar it struck. The floor rings on nobody's behalf, so an
 // echo's source never has a tally.
 if(kind==='echo'&&n){stricken(g,t,1);g.stats.echoes++;if(t.tally)t.tally.echoes++}
 if(!t.hp){
  g.stats.falls++;t.cause=src.name;t.until=g.round+1;t.b=t.g=0
  living(g).forEach(h=>stricken(g,h,1))
 }else if(kind==='direct'&&t.riposte){t.riposte=false;if(t.tally)t.tally.answered++;hit(g,src,4,t)}
 return t
}
// Coordinates are encoded as 10*y + x. Check both axes before encoding
// transformed points to avoid wrapping onto another row.
function valid(X,Y){return X>=1&&X<=9&&Y>=1&&Y<=7?Y*10+X:null}
export const sq=(a,b)=>V.sq(read(a),read(b))
export function orbit(a,b){return valid(...V.turn(read(a),read(b)))}
export function reflect(a,c){return valid(...V.reflect(read(a),read(c)))}
function pivots(g,a){
 return pts.filter(c=>sq(a,c)<=2&&!at(g,c)&&reflect(a,c)&&!at(g,reflect(a,c)))
}
export function bank(a,b){
 const side=x(b)===1||x(b)===9,cap=y(b)===1||y(b)===7
 let dx=x(b)-x(a),dy=y(b)-y(a)
 if(side===cap||!(side?dx:dy))return null
 if(side)dx*=-1
 else dy*=-1
 const travel=Math.min(dx>0?(9-x(b))/dx:dx<0?(1-x(b))/dx:Infinity,dy>0?(7-y(b))/dy:dy<0?(1-y(b))/dy:Infinity)
 if(!travel)return null
 const cells=pts.filter(p=>{
  if(!cross(a,b,p)&&(x(p)-x(a))*(x(p)-x(b))+(y(p)-y(a))*(y(p)-y(b))<=0)return true
  let X=x(p)-x(b),Y=y(p)-y(b)
  return X*dy===Y*dx&&X*dx+Y*dy>=0
 })
 const reflected=cells.filter(p=>(x(p)-x(b))*dy===(y(p)-y(b))*dx&&(x(p)-x(b))*dx+(y(p)-y(b))*dy>=0)
 return {v:[a,b],cells,reflected,end:[x(b)+dx*travel,y(b)+dy*travel]}
}
export function region(g,h,s,t){
 const a=h.p,v=[a,...t],b=t[0],all=living(g)
 if(s==='Compass')return {kind:s,v,cells:pts.filter(p=>V.inBall(read(a),read(b),read(p)))}
 if(s==='Bisector')return {kind:s,v,cells:pts.filter(p=>V.bisects(read(a),read(b),read(p)))}
 if(s==='Voronoi')return {kind:s,v:[a],cells:pts.filter(p=>all.every(u=>u===h||sq(p,a)<sq(p,u.p)))}
 const open=s==='Triangulate'&&!!h.alt,long=s==='Sightline'&&g.chart==='Long Hall'
 return {v,open,long,cells:footprint(v,open,long)}
}
export const constructs=['Triangulate','Sightline','Compass','Bisector','Voronoi']
export function sumWound(h,t){
 let n=0
 for(let i=0;i<(h.path==='Analyst'?4:3);i++)n+=Math.min(8,t.b+t.g*i)
 return Math.min(n,h.path==='Analyst'?10:7)
}
export function transfer(a,b){
 const [from,to]=a.hp>b.hp?[a,b]:[b,a]
 return {from,to,n:Math.min(5,to.max-to.hp,Math.floor((from.hp-to.hp)/2))}
}
export function diffusion(g,p){
 const group=living(g).filter(t=>sq(t.p,p)<=4)
 const gains=Object.fromEntries(group.map(t=>[t.id,0]))
 const need=t=>t.max-t.hp-gains[t.id]
 for(let i=0;i<6;i++){
  group.sort((a,b)=>need(b)-need(a)||a.id-b.id)
  if(!group.length||!need(group[0]))break
  gains[group[0].id]++
 }
 return gains
}
export function damage(g,h,s,t){
 if(s==='Determinant')return 2+Math.min(3,Math.abs(cross(h.origin,h.p,t.p)))
 return s==='Thrust'&&h.path==='Duelist'&&foes(g).every(e=>e===t||sq(e.p,t.p)>4)?5:3
}
export function details(h,s){
 if(s==='Integral'&&h.path==='Analyst')return 'Four ticks · up to 10'
 if(['Partition','Half-life','Diffusion'].includes(s)&&h.spent?.includes(s))return 'Spent this room'
 return techniques[s][0]
}
export function two(s){return ['Triangulate','Integral','Fulcrum'].includes(s)}


export const kits=[['Triangulate','Sightline','Plumb'],['Vow','Shoulder','Shelter'],['Thrust','Passage','Riposte'],['Clamp','Lancet','Suture']]
export function options(g,h){
 let [a,b,c]=kits[h.k],v=h.alt
 return [[a,[v?'7 inside · edges excluded':'5 inside & on edges','Protect an ally · absorb '+(h.path==='Martyr'?6:4),h.path==='Duelist'?'5 isolated · 3 otherwise':'3 damage · range 2',v?'End growth · range 6':'Stop bleeding · range 3'][h.k]],
 [b,['6 on a line to an ally',v?'Push 3 · adjacent':'Hit 2 & push 2 · adjacent',v?'Swap within 5 · uses move':'Swap with ally · range 3','3 damage · range 4'][h.k]],
 [c,['Hit 2 & read intent · range 4','4 guard within 2 · '+(h.shelter?'spent':'once'),'4 guard & counter for 4','Heal '+(h.path==='Surgeon'?7:5)+' within 2 · '+g.sutures+' left'][h.k]],...(h.loadout||[]).map(s=>[s,s==='Bisector'&&h.bisected===g.round-1?'Ready next round':details(h,s)]),['Brace','Gain '+brace(h,3)+' guard'],...(g.team.some(body)?[['Carry','Rescue adjacent · 1 ration']]:[]),...(g.bonds.some(b=>b.includes(h.id))?[['Bond','Free swap · range 3']]:[])]
}
export function legal(g,h,s,sel=[],moved=false){
 let friends=living(g),other=friends.filter(t=>t!==h),en=foes(g)
 let range=(list,n)=>list.filter(t=>dist(t.p,h.p)<=n).map(t=>t.p)
 if(techniques[s]&&(!h.loadout?.includes(s)||h.spent?.includes(s)))return []
 switch(s){
 case 'Compass':return g.fresh?[]:range(other,99)
 case 'Bisector':return g.fresh||h.bisected===g.round-1?[]:other.filter(t=>region(g,h,s,[t.p]).cells.length).map(t=>t.p)
 case 'Voronoi':return g.fresh||!other.length?[]:[h.p]
 case 'Fulcrum':return sel.length?pivots(g,sel[0]):range(en.filter(t=>!rooted(t.name)&&pivots(g,t.p).length),3)
 case 'Balance':return range(other.filter(t=>transfer(h,t).n>0),4)
 case 'Partition':return [h.p]
 case 'Orbit':return range(en.filter(t=>orbit(h.p,t.p)&&!at(g,orbit(h.p,t.p))),2)
 case 'Determinant':return h.origin?range(en,3):[]
 case 'Ricochet':return pts.filter(p=>{const ray=bank(h.p,p);return ray&&en.some(e=>ray.cells.includes(e.p))})
 case 'Integral':return sel.length?range(en,4):range(en,4).length?range(friends.filter(t=>t.b),3):[]
 case 'Half-life':return range(en.filter(e=>!e.decay),3)
 case 'Diffusion':return range(friends.filter(t=>Object.values(diffusion(g,t.p)).some(Boolean)),3)

 case 'Move':return moved?[]:steps(g,h)
 case 'Triangulate':return g.fresh||other.length<2?[]:other.filter(t=>sel.length?cross(h.p,sel[0],t.p):other.some(u=>cross(h.p,u.p,t.p))).map(t=>t.p)
 case 'Sightline':return g.fresh?[]:range(other,99)
 case 'Plumb':case 'Lancet':return range(en,4)
 case 'Vow':return range(other,99)
 case 'Shoulder':return range(en,1)
 case 'Thrust':return range(en,2)
 case 'Passage':return h.alt&&moved?[]:range(other,h.alt?5:3)
 case 'Bond':return range(other.filter(t=>g.bonds.some(b=>b.includes(h.id)&&b.includes(t.id))),3)
 case 'Clamp':return range(friends,h.alt?6:3)
 case 'Suture':return g.sutures?range(friends,2):[]
 case 'Carry':return g.stock?range(g.team.filter(body),1):[]
 case 'Shelter':if(h.shelter)return [];return [h.p]
 case 'Riposte':case 'Brace':return [h.p]
 default:return []
 }
}
export function carry(h){
 h.out=true;h.fracture=true;h.rest=true;h.max=max[h.k]-3;h.hp=1;h.b=h.g=0
}
export function act(g,k,s,targets){
 const h=g.team[k],p=targets.at(-1),t=at(g,p),start=h.p
 log(g,h.name+' · '+s+' '+coord(p))
 if(s!=='Move')h.last=s
 g.stats.uses[s]=(g.stats.uses[s]||0)+1
 if(['Partition','Diffusion','Half-life'].includes(s))(h.spent??=[]).push(s)
 switch(s){
 case 'Fulcrum':{
  const enemy=at(g,targets[0]);enemy.p=reflect(enemy.p,p);hit(g,enemy,2,h)
  log(g,enemy.name+' reflected to '+coord(enemy.p));break}
 case 'Balance':{
  const {from,to,n}=transfer(h,t);from.hp-=n;to.hp+=n;if(n>=3)guard(to,2)
  log(g,from.name+' gave '+n+' HP to '+to.name+'.');break}
 case 'Partition':{
  const group=living(g).sort((a,b)=>sq(a.p,h.p)-sq(b.p,h.p)||a.id-b.id)
  group.forEach((u,i)=>guard(u,Math.floor(8/group.length)+(i<8%group.length?1:0)));break}
 case 'Orbit':h.p=orbit(h.p,p);guard(h,1);hit(g,t,sq(start,p)===4?4:3,h);break
 case 'Determinant':hit(g,t,damage(g,h,s,t),h);break
 case 'Ricochet':{
  const ray=bank(h.p,p)
  foes(g).filter(e=>ray.cells.includes(e.p)).forEach(e=>hit(g,e,ray.reflected.includes(e.p)?4:2,h));break}
 case 'Integral':{
  let patient=at(g,targets[0]),n=sumWound(h,patient)
  patient.b=patient.g=0;hit(g,t,n,h);break}
 case 'Half-life':t.decay=4;break
 case 'Diffusion':{
  let gains=diffusion(g,p)
  for(let u of living(g)){
   let n=mend(u,gains[u.id]||0,h)
   u.hp+=n;if(u!==h&&h.tally)h.tally.mended+=n
   if(n)log(g,u.name+' recovered '+n+' HP.')
  }break}

 case 'Move':h.origin=h.p;h.p=p;break
 case 'Compass':case 'Bisector':case 'Voronoi':case 'Triangulate':case 'Sightline':{
  if(s==='Bisector')h.bisected=g.round
  g.fresh=region(g,h,s,targets)
  const {cells,v}=g.fresh,group=foes(g).filter(e=>cells.includes(e.p))
  const n={Sightline:6,Triangulate:h.alt?7:5,Compass:4,Bisector:5,Voronoi:4}[s]+(h.path==='Architect'&&group.length>=2?1:0)
  if(h.tally)h.tally.drawn+=group.length
  for(let e of group){
   hit(g,e,n,h)
   if(v.length===3&&(!g.journal.edge||signs(v,e.p).includes(0)))g.journal.edge={v,p:e.p,week:g.week,name:e.name}
  }break}
 case 'Plumb':hit(g,t,2,h);log(g,'Next · '+(visitors[t.name]?pattern(g,t,sorted(g),pts,1).text:({Cantor:g.round%2?'row':'column',Scribe:'farthest pair',Rector:g.round%2?'Census':'Plumb line',Witness:'highest strain',Porter:'nearest push',Leech:'nearest bite'})[t.name]));break
 case 'Vow':t.vow=true;break
 case 'Shoulder':if(!h.alt)hit(g,t,2,h);if(t.hp)shove(g,h,t,h.alt?3:2);break
 case 'Shelter':h.shelter=true;living(g).filter(u=>dist(h.p,u.p)<=2).forEach(u=>guard(u,4));break
 case 'Thrust':case 'Lancet':hit(g,t,damage(g,h,s,t),h);break
 case 'Passage':case 'Bond':[t.p,h.p]=[h.p,t.p];if(s==='Bond')g.bonds=g.bonds.filter(b=>!b.includes(t.id)||!b.includes(h.id));break
 case 'Riposte':guard(h,4);h.riposte=true;break
 case 'Brace':guard(h,brace(h,3));break
 case 'Clamp':if(!h.alt)t.b=0;t.g=0;break
 case 'Suture':{
  const was=t.hp
  t.hp=Math.min(t.max,t.hp+mend(t,h.path==='Surgeon'?7:5,h));if(t!==h&&h.tally)h.tally.mended+=t.hp-was
  g.sutures--;break}
 // Both halves of a rescue are remembered: the margin of the one who knelt and
 // the margin of the one who was lifted read very differently. The tally is
 // counted beside it because quirks are earned from the tally alone.
 case 'Carry':g.stock--;carry(t);t.friend=h.id;t.rescuer=h.name;t.rescued=true;h.saved=(h.saved||0)+1;if(h.tally)h.tally.saved++;break
 }
 if(h.path==='Dervish'&&['Bond','Passage','Orbit'].includes(s))guard(h,2)
 frame(g,s,start,targets,constructs.includes(s)?g.fresh:null)
}
function die(g,h){
 if(h.dead)return
 h.dead=true;h.hp=0;h.out=true
 // Inscribe before burying, so a scholar who held a rank in the fight that
 // killed them is remembered for it. They will not reach another `returnHome`.
 inscribe(h)
 g.grave.push({id:h.id,trait:h.trait,affliction:h.affliction,likeness:h.likeness,xp:h.xp,cause:h.cause,name:h.name,k:h.k,week:g.week,room:rooms[g.key][0],last:h.last,rescuer:h.rescuer,annals:h.annals})
 log(g,h.name+' died in '+rooms[g.key][0]+'.')
 living(g).forEach(t=>{if(!g.study&&(t.friend===h.id||h.friend===t.id))scar(t,'Grief');stricken(g,t,1)})
}
export function resolve(g){
 let locked=foes(g).map(e=>[e,intent(g,e)])
 if(g.old){
  log(g,'The floor rings.')
  for(let t of units(g))if(g.old.cells.includes(t.p))hit(g,t,3,{name:'Echo'},'echo')
  frame(g,'Echo',null,g.old.cells,g.old)
 }
 for(let [e,i] of locked){
  if(!e.hp)continue
  if(i.special){
   // Rebuild connectivity and sums after echoes and earlier enemies.
   i=intent(g,e)
   for(const h of living(g))if(i.cells.includes(h.p))hit(g,h,i.damage,e)
   if(i.recoil&&e.hp)hit(g,e,i.recoil,{name:e.name==='Cantatrix'?'Silence':'Reflection'},'true')
   frame(g,e.name,e.p,i.recoil?[...i.cells,e.p]:i.cells)
   continue
  }
  const t=living(g).find(h=>h.id===i.target)
  if(e.name==='Porter'&&t){
   const target=hit(g,t,3,e);if(target?.hp)shove(g,e,target,2)
  }
  if(e.name==='Leech'&&t)hit(g,t,0,e,'direct',true)
  if(e.name==='Witness'&&t&&!near(g,t)){stricken(g,t,2);log(g,t.name+' watched · +2 strain.')}
  if(['Cantor','Scribe','Rector'].includes(e.name)){
   if(e.name==='Rector'&&!i.plumb)i.cells=living(g).filter(h=>!near(g,h)).map(t=>t.p)
   for(let h of living(g))if(i.cells.includes(h.p))hit(g,h,e.name==='Scribe'?5:e.name==='Rector'&&!i.plumb?4:6,e)
   if(i.self&&e.hp){e.seals=Math.max(0,e.seals-1);hit(g,e,4,{name:'Plumb line'},'true')}
   if(e.name==='Rector'&&g.round%4===0)living(g).forEach(h=>stricken(g,h,1))
  }
  frame(g,e.name,e.p,i.cells)
 }
 for(const e of foes(g))if(e.decay){
  hit(g,e,e.decay,{name:'Half-life'},'decay');e.decay=Math.floor(e.decay/2)
  frame(g,'Decay',null,[e.p])
 }
 for(let h of living(g))if(h.b){
  g.journal.bleed={name:h.name,week:g.week,b:h.b,g:h.g,hp:h.hp}
  hit(g,h,h.b,{name:'Bleed'},'bleed');h.b=Math.min(8,h.b+h.g);frame(g,'Bleed',null,[h.p])
 }
 for(let t of units(g)){t.guard=0;t.vow=t.riposte=false}
 if(!living(g).length){
  g.team.filter(body).forEach(h=>die(g,h));g.result='lost';g.loot=g.papers=0
 }else if(!foes(g).length){
  for(let h of g.team){if(body(h))carry(h);h.b=h.g=0}
  advance(g)
  g.wins++;g.stats.wins++;g.loot+=rooms[g.key][2]+Number(g.level===2);g.papers+=rooms[g.key][3];g.result='won'
  if(trials.includes(g.key))g.trialDone=true
  if(g.key==='boss')g.plate=true
 }else{
  g.team.filter(t=>body(t)&&t.until<=g.round).forEach(t=>die(g,t))
  g.round++;reveal(g)
 }
 if(g.result)g.page='result'
 check(g)
}
export function check(g){
 for(let h of living(g)){
  if(h.response==='Fixation'&&!living(g).some(t=>t.id===h.fix)){h.response=null;stricken(g,h,0)}
 }
 g.prompts=g.prompts.filter(id=>living(g).some(t=>t.id===id&&!t.response))
}
export function commit(g,k){
 if(k!=null)g.team[k].done=true
 if(!free(g).length||!foes(g).length||k==null)resolve(g)
}
export function onward(g){
 if(g.key==='boss'||g.result!=='won')return false
 if(!trials.includes(g.key))g.stage++
 g.page='map'
 return true
}
export function retreat(g){
 g.stats.retreats++
 g.withdrew=true
 for(let h of g.team.filter(body))living(g).some(t=>dist(t.p,h.p)===1)?carry(h):die(g,h)
 for(let k of ['loot','papers'])g[k]=g.stock?Math.floor(g[k]/2):0
 if(g.stock)g.stock--
 returnHome(g)
}
export function returnHome(g){
 // Purse and study quirks adjust what a cleared room pays, so they need a room
 // cleared: otherwise walking out of the gate and back would mint silver. Only
 // the scholars who made it home count, and never below nothing.
 if(!g.study&&g.wins){
  const home=g.team.filter(h=>!h.dead)
  g.loot=Math.max(0,g.loot+home.reduce((n,h)=>n+Q.sum(h,'purse'),0))
  g.papers=Math.max(0,g.papers+home.reduce((n,h)=>n+Q.sum(h,'study'),0))
 }
 g.silver+=g.loot;g.folios+=g.papers
 g.summary='Week '+g.week+' · '+g.wins+' room'+(g.wins===1?'':'s')+' cleared · '+g.loot+' silver and '+g.papers+' folio'+(g.papers===1?'':'s')+' banked.'
 for(let h of g.roster){
  let t=g.team.find(u=>u.id===h.id)
  if(!t){h.rest=false;h.hp=h.max;h.strain=0;continue}
  Object.assign(h,t,{hp:Math.min(t.max,t.hp+4+Q.sum(t,'rest')),strain:Math.max(0,t.strain-relief(t)),marks:t.marks+(g.wins>=2?1:0),out:false,b:0,g:0,guard:0,response:null,done:false})
  if(!g.study&&t.out&&!t.dead)scar(h,t.rescued?'Tremor':'Nightmares')
  if(t.rescued)h.friend=t.friend
  else if(g.team.some(u=>u.id===h.friend))delete h.friend
  if(!g.study){
   h.served=(h.served||0)+1
   if(t.rescued)h.carried=(h.carried||0)+1
   // Read the bond off the TEAM member, and here rather than below: an
   // unrescued bond is dissolved a few lines down, so by then there is nothing
   // left to mourn with. Counted from the bond, not from who stood nearby.
   if(!t.dead&&t.friend!=null&&g.team.some(u=>u.dead&&u.id===t.friend))h.mourned=(h.mourned||0)+1
  }
  delete h.rescued
  // The week's conduct, closed out. Everything above this line is per-room and
  // was counted as it happened; these are the facts only a homecoming knows.
  // Field study is excluded wholesale — a lesson is not an expedition, and a
  // scholar should not come back from the practice yard with a record.
  if(!g.study){
   h.tally=Q.tally(h)
   h.tally.trips++
   h.tally.rooms+=g.wins
   if(g.withdrew)h.tally.retreats++
   if(t.out||t.dead)h.tally.fell++
   if(t.rescued)h.tally.carried++
   if(virtues[t.response])h.tally.held++
   else if(t.response)h.tally.broke++
   const gained=Q.record(h)
   if(gained.length)g.summary+=' '+h.name+' · '+gained.join(', ')+'.'
  }
 }
 if(!g.study)for(const h of g.roster)if(!h.dead&&g.team.some(t=>t.id===h.id))inscribe(h)
 const lost=g.team.filter(t=>t.dead).map(t=>t.name)
 if(lost.length)g.summary+=' In memory of '+lost.join(', ')+'.'
 g.roster=g.roster.filter(t=>!t.dead)
 for(let k of classes){
  let ready=g.roster.filter(h=>!h.rest&&h.k===k)
  if(!ready.length){
   const novice=recruit(g,k)
   ready.push(novice);g.summary+=' Emergency appointment · '+novice.name+'.'
  }
  if(!ready.some(h=>h.id===g.picked[k]))g.picked[k]=ready[0].id
 }
 g.week++;g.page=g.plate?'ending':'hall';if(g.plate)g.won=true
 g.plate=false;g.prompts=[];g.result='';delete g.team;delete g.withdrew
}

export function applicants(g){
 return classes.flatMap(k=>[0,1].map(n=>applicant(g.serial,k,n,g.week)))
}
export function hire(g,i){
 const candidate=applicants(g)[i]
 if(!candidate||g.page!=='hall'||g.silver<2||g.roster.length>=12)return false
 const h=Object.assign(recruit(g,candidate.k),candidate)
 g.silver-=2;g.picked[h.k]=h.id
 return true
}
export function retire(g,id){
 const i=g.roster.findIndex(h=>h.id===id)
 if(g.page!=='hall'||i<0||g.picked.includes(id)||g.roster[i].rest)return false
 g.roster.splice(i,1)
 for(const h of g.roster)if(h.friend===id)delete h.friend
 return true
}
export function absolve(g,h){
 if(g.page!=='hall'||!g.roster.includes(h)||!h.affliction||g.silver<3)return false
 delete h.affliction;h.strain=0;g.silver-=3;h.cured=(h.cured||0)+1
 // Being discharged is itself a line, and it can be written at the Chapel
 // rather than waiting for the next descent to end.
 inscribe(h)
 return true
}
export function respond(g,choice,friend){
 const t=living(g).find(h=>h.id===g.prompts[0])
 if(!t)return
 // A virtue has to be the one this break actually earned. The modal only offers
 // the earned one, but `respond` is also the seam a save editor or a stale
 // click reaches, and the two afflictions are strictly worse than any virtue —
 // so an unvalidated string here would let anyone take Stalwart every time and
 // quietly delete the cost of breaking.
 if(virtues[choice]&&choice!==tempered(g,t))return
 g.prompts.shift();t.response=choice;t.fix=friend
 if(virtues[choice]){
  // The virtue itself ends with the expedition. That it happened does not:
  // `returnHome` nulls `response`, so the tally is what reaches the margin.
  t.virtues=(t.virtues||0)+1
  log(g,t.name+' holds · '+choice+'.')
  return
 }
 if(!g.study){
  scar(t,choice==='Fixation'?'Grief':'Despair')
  log(g,t.name+' · '+t.affliction+' until treated at the Chapel.')
 }
}
