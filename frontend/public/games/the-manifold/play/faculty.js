// All choices are generated from save data. Forecasts never roll for survival.
import * as Q from './quirks.js'
export const gifts={
 Resolute:'2 extra guard when at half health or below.',
 Watchful:'2 extra guard on the first round.',
 Patient:'1 extra guard from round three onward.',
 Devoted:'2 extra guard if a companion has fallen.',
 Defiant:'2 extra guard every fourth round.',
 Vigilant:'1 extra guard on even rounds.'
}
export const burdens={
 Nightmares:'No starting guard on round one. Brace gives 1 less guard.',
 Tremor:'Brace gives 2 less guard.',
 Despair:'No starting guard at half health or below.',
 Grief:'No starting guard when a companion has fallen.'
}
// The other side of a break. Afflictions are what reaching six strain does to a
// scholar standing alone; these are what it does to one whose companions had
// already closed ranks. Nothing here is rolled for — each chapter's `tempered`
// reads the party's shape at the moment of the break and names exactly one of
// them, which is the point: the geometry that is already the combat mechanic is
// also what decides whether breaking ruins a scholar or tempers them.
//
// Deliberately NOT a cure. A virtue is taken INSTEAD of this expedition's
// affliction; it does not clear one carried in from an earlier week. That still
// costs 3 silver at the Chapel, and `scar` still refuses to overwrite.
export const virtues={
 Stalwart:'2 extra guard at reveal. Brace gives 1 more.',
 Courageous:'Three steps instead of two, and healing from others arrives whole.',
 Focused:'1 guard at reveal to every companion within 2.'
}
// Which virtue a break earns, given the three facts a chapter has to measure for
// itself. The measuring genuinely differs and has to: the Academy counts `dist`
// across a flat board, the Cathedral counts squared distance through a lattice
// where climbing a floor is a step. But the ORDER is one statement about what
// the game values, so it lives here once instead of being restated per chapter
// and drifting the first time one of them is tuned.
//
// The order is urgency, not value: a companion already down outranks your own
// wounds, and both outrank a clean break.
export function virtue({ranked,fallen,hurt}){
 if(!ranked)return null
 if(fallen)return 'Courageous'
 if(hurt)return 'Stalwart'
 return 'Focused'
}
export const types=Object.keys(gifts)
export const legacy=h=>h.trait||['Resolute','Devoted','Defiant','Resolute','Watchful','Patient','Vigilant','Devoted'][h.id%8]
export function background(h){
 if(!h.trait)return ''
 return `<span class="disposition"><span title="${gifts[h.trait]}">✦ ${h.trait}</span>${h.affliction?`<em title="${burdens[h.affliction]}">☾ ${h.affliction}</em>`:''}</span>`
}
export function details(h){
 return `<small class="lifeNotes"><b>${h.trait}</b> · ${gifts[h.trait]}${h.affliction?`<br><em>${h.affliction} · ${burdens[h.affliction]}</em>`:''}</small>${Q.ledger(h)}`
}
export function spirit(h,round,fallen){
 const hurt=h.hp*2<=h.max
 // Quirks are not traits, so a scholar without a trait still gets theirs: this
 // must not return early on a missing one.
 if(h.trait){
  const boost={Resolute:hurt?2:0,Watchful:round===1?2:0,Patient:round>=3?1:0,Devoted:fallen?2:0,Defiant:round%4===0?2:0,Vigilant:round%2===0?1:0}
  h.guard=Math.min(6,h.guard+(boost[h.trait]||0))
 }
 h.guard=Math.max(0,Math.min(6,h.guard+Q.sum(h,'guard',round,fallen,hurt)))
 // An affliction still zeroes the lot. It outranks every gift a scholar has
 // earned, which is the point of curing it.
 if(h.affliction==='Nightmares'&&round===1||h.affliction==='Despair'&&hurt||h.affliction==='Grief'&&fallen)h.guard=0
}
// Subtract, then add. A scholar can carry an affliction from an earlier week
// and be tempered in this one, so the two are composed rather than chosen
// between — the old ternary could only ever report one of them.
export const brace=(h,n)=>Math.max(0,n-(h.affliction==='Tremor'?2:h.affliction==='Nightmares'?1:0)+(h.response==='Stalwart'?1:0)+Q.sum(h,'brace'))
export function scar(h,kind){
 // Counted separately from `affliction`, which a Chapel cure clears. Having
 // once been afflicted is not undone by being treated for it.
 if(!h.affliction){h.affliction=kind;h.scarred=(h.scarred||0)+1}
}
export function applicant(serial,k,n,week=1){
 const names=[['Mira','Bram','Signe','Vesper'],['Idris','Hilde','Lucan','Lin']]
 const row=(serial+n+week)%2
 return {k,name:names[row][k]+' '+(['Vale','Grey','Voss','Reed','Ash','Fenn','Crow','Bell'][serial%8]+(serial>=8?' '+(1+Math.floor(serial/8)):'')),likeness:row*4+k,trait:types[(serial+week*3+k+n*2)%types.length]}
}
// Later chapters keep their own optional company. A checkpoint can restore
// room state, never a dead member's identity.
export function company(alumni){
 return {serial:alumni?Math.max(...alumni.map(h=>h.id))+1:0,graves:[],crew:['Elian','Ivo','Ysra','Maud'].map((name,k)=>({name:alumni?.[k]?.name||name,k,likeness:alumni?.[k]?.likeness??null,trait:alumni?.[k]?.trait||['Resolute','Watchful','Vigilant','Patient'][k],wounds:0}))}
}
export function join(g,band){
 if(!band)return
 g.band=structuredClone(band)
 for(const h of g.team){
  const member=g.band.crew[h.k]
  if(!member)continue
  // A different name in this chair is a different person. They arrive whole,
  // which also means they do not inherit the virtue the scholar they replaced
  // earned by holding — a successor has not stood in anyone's rank yet.
  if(h.name!==member.name){h.hp=h.max;h.strain=0;h.shaken=false;delete h.affliction;delete h.response}
  Object.assign(h,member)
  if(g.state==='play')spirit(h,g.round,false)
 }
}
export function bury(g,h,room){
 const band=g.band
 if(!band||h.witness||!band.crew[h.k])return
 band.graves.unshift({...band.crew[h.k],room,round:g.round})
 band.crew[h.k]=null
}
export function hurt(g,h){
 const member=g.band?.crew[h.k]
 if(!member||++member.wounds<3)return
 scar(member,['Nightmares','Tremor','Despair','Grief'][h.k])
 h.affliction=member.affliction
}
export const vacancy=band=>band?.crew.findIndex(h=>!h)??-1
export function replace(band,n){
 const k=vacancy(band)
 if(k<0||![0,1].includes(n))return false
 band.crew[k]={...applicant(band.serial,k,n),wounds:0}
 band.serial++
 return true
}
export function oath(b,enabled){
 return `<div class="oath">${b('oath',enabled?'☠ Mortal company · On':'Mortal company · Off','mini '+(enabled?'active':''))}<small>${enabled?'New run only. Zero HP means permanent death, even on retry. Choose a successor for each empty chair. Three damaging hits leave an affliction for this run.':'Optional permanent deaths and recruits for a new run. Existing saves keep their rules.'}</small></div>`
}
export function roll(band,b,portrait,roles){
 const k=vacancy(band)
 if(k<0)return ''
 return `<section class="succession"><h3>The vacant chair · ${roles[k]}</h3><p>${band.graves.find(h=>h.k===k).name} has died. Choose a successor to continue.</p><div>${[0,1].map(n=>{
  const h=applicant(band.serial,k,n)
  return b('successor:'+n,portrait(h)+'<span><strong>'+h.name+'</strong>'+details(h)+'</span>','petition')
 }).join('')}</div></section>`
}
export function register(band){
 if(!band)return ''
 return `<details class="roll"><summary>Mortal company · ${band.graves.length} lost</summary>${band.crew.filter(Boolean).map(h=>'<p>'+h.name+' · '+(h.affliction?'Afflicted':h.wounds+'/3 wounds')+details(h)+'</p>').join('')}${band.graves.map(h=>'<p>† '+h.name+' · '+h.room+' · round '+h.round+'</p>').join('')}</details>`
}
