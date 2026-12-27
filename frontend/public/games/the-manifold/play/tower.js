import {sigil,illuminateVolume} from './illuminations.js'
import * as F from './faculty.js'
import {chapterMark,tale} from './chronicle.js'
import * as C from './cathedral.js'
import * as A from './annals.js'
import {copy,roles} from './engine.js'
import {levels} from './encounters.js'
import {volume,camera} from './volume.js'
import {same,key} from './space.js'
import * as S from './slots.js'
const {alive,foes,floors,position,at,pads}=C
export function cathedral({openLibrary,btn,portrait,hp,app,flash,tone,exit,faculty}){
 let mortal=false,g,k=0,yaw=0,slice=0,mode='',draft=[],showPads=true,rods=false,hints=true,difficulty=1,backup,stash
 // Read on entry rather than at construction. The ledger can change between one
 // visit to the cathedral and the next, and this module is built once.
 const saveKey=()=>S.key('cathedral')
 const b=(id,label,cl='',off=false,title='')=>btn('v:'+id,label,cl,off,title)
 const heading=()=>`<header>${b('exit','The Manifold','brand')}<div class="kicker">II · The Inverted Cathedral</div>
 <div class="actions">${g?b('home','Chapters','mini'):''}${b('help','Field notes','mini')}</div></header>`
 function save(){
  if(!g||g.page==='start')return
  backup=copy(g)
  try{localStorage.setItem(saveKey(),JSON.stringify(g));S.touch()}catch{flash('Storage unavailable · keep this tab open')}
 }
 function reset(){
  draft=[];mode='';k=g?.team?.find(h=>h.hp&&!h.done)?.k??0
 }
 function plan(){
  const v=copy(g)
  for(const [s,p] of draft)s==='Walk'?C.walk(v,k,p):C.cast(v,k,s,p)
  return v
 }
 const acted=()=>draft.some(([s])=>s!=='Walk'),walked=()=>draft.some(([s])=>s==='Walk')
 function legal(v){
  if(!foes(v).length)return []
  return mode?C.targets(v,v.team[k],mode):walked()?[]:C.moves(v,v.team[k])
 }
 function help(){
  return `<main class="wrap short"><h1>Field notes</h1><p>Pick a scholar. Walk up to two steps and use one technique in either order. Select a bright point to walk. Choose a technique to aim. Review expected losses before committing. Undo takes back a plan. A commitment is final.</p>
  ${F.register(g?.band)}<h3>The brass plate</h3><p>A square has three numbers. The first two locate it on a floor. The third is height. Climbing one floor costs one step, anywhere. In the stacked view, a point directly above another has the same first two numbers. Switch to a single floor to inspect it. Select Stack to see everyone again.</p>
  <h3>When the bell rings</h3><p>After all standing scholars commit, the old gold echo hits everyone inside it for 3. Surviving enemies fire in order at their fixed red marks. Guard blocks damage for this round only. Each damaging hit adds one strain. At six, a scholar can walk only one step and loses starting guard on the next reveal. Strain resets. Every survivor recovers one strain between rooms.</p>
  <h3>Closing ranks</h3><p>A break is not certain. When strain reaches six the cathedral looks at where everyone is standing. With two companions still standing within 2, the scholar <strong>takes hold</strong> instead, and does not lose the step or the guard. Which virtue arrives is decided by that moment, never by a roll. A companion already down makes it <strong>Courageous</strong> · three steps instead of two, and a climb is a step like any other. Otherwise, being at half health or below makes it <strong>Stalwart</strong> · 2 extra guard at reveal, and Brace gives 1 more. A clean break makes it <strong>Focused</strong> · 1 guard at reveal to every companion within 2. A virtue lasts the rest of the descent, and a scholar who holds takes no further strain. Retrying a chamber returns the party as it entered, so a virtue earned in a lost room is not kept.</p>
  <h3>Four corners</h3><p>A tetrahedron is a triangle with a fourth point off its plane. Imagine stretching thread between every pair of scholars. Tetrahedron hits foes on or inside that cage. The Architect must be strictly inside to break his shell. The threads are only a projection. Trust the enclosure indicator.</p>
  <h3>Second chances</h3><p>${g?.band?'At zero HP a scholar dies permanently. Appoint successors between encounters or before retrying. Three damaging hits leave a lasting affliction.':'By default fallen scholars return with 1 HP on victory. Retry restores the party as it entered. Mortal company makes deaths and wounds permanent for that descent.'} Keep four scholars alive until the final shell breaks.</p>
  ${C.names.map((name,i)=>`<article class="entry">${portrait({art:16+i})}<div><strong>${name}</strong><p>${C.laws[i]}</p></div></article>`).join('')}
  ${b('help','Return','gold')}</main>`
 }
 function intro(){
  const old=backup&&backup.page!=='won'
  return `<main class="prologue">${chapterMark(1)}<div class="kicker">Chapter II   ·   A descent in three dimensions</div><h1>The Inverted<br>Cathedral</h1>
   <p>“We put the Rector’s plate against the window. The floor beneath our feet became a ceiling.”</p>
   <p>The bell overhead sounds twice. Ivo answers with three strokes on the brass plate. Someone on the other side laughs.</p>
   <p>Use the plate to climb through open air. Find the keeper of the bell.</p>
   ${old?b('resume','Continue · '+(backup.page==='fight'?C.chambers[backup.id][0]:'Cathedral'),'gold big'):''}
   <div class="line levels">${levels.map(([name],i)=>b('level:'+i,name,difficulty===i?'active':'')).join('')}</div>
   <small>${['Two free guard each round. Recommended for learning.','Standard health and attacks.','Enemies have 25% more HP and hit harder from round 4.'][difficulty]}</small>
   ${F.oath(b,mortal)}<div class="actions">${b('start',old?'New descent':backup?'Descend again':'Enter the cathedral',old?'':'gold')}</div>
   <small>${faculty()?'Your returning faculty begins at full health.':'Start here with the original faculty, or finish Chapter I to bring your scholars.'} Chapter II has its own skills and save.</small></main>`
 }
 function roster(){
  return `<aside class="panel supplies"><h3>Field party</h3>${F.register(g.band)}<p>${g.salves} salves · 6 HP each</p>${g.team.map(h=>{
   const line=A.latest(h)
   return `<div class="line">${portrait(h)}<div class="grow"><strong>${h.name}</strong>${hp(h)}<small>${h.hp}/${h.max} · ${h.strain} strain${A.composed(h)?' · ✦ Composed':''}</small></div>${b('heal:'+h.k,'Heal','mini',h.hp===h.max||!g.salves)}</div>`
    +(line?`<blockquote class="margin"><small>${line.title}</small><p>${line.text}</p></blockquote>`:'')
  }).join('')}</aside>`
 }
 function map(){
  tale.discover('bell')
  const choice=C.route[g.stage],first=g.stage===0
  return `<main class="wrap"><div class="kicker">${levels[g.level][0]} · ${g.clears.length} rooms cleared</div><h1>${['The lower stair','A fork in the choir','The open crypt','A choice of vows','The Architect waits'][g.stage]}</h1>
   <div class="route">${['Bell','Choir','Burial','Rest','Vault'].map((s,i)=>`<span class="${i===g.stage?'current':i<g.stage?'past':''}">${s}</span>`).join('')}</div>
   <div class="mapgrid"><section><p>${first?'Start with a single enemy. The first bell teaches one new move, climbing.':g.stage===1?'Choose the organ loft for a gentler lesson in vertical attacks, or the tilted aisle for a harder puzzle.':g.stage===3?'Go straight to the vault, or risk one more room for extra health and two salves.':'Use salves before entering. Retries restore room progress. Mortal deaths and wounds remain.'}</p>
   <div class="choices ${choice.length===1?'only':''}">${choice.map(id=>{
    const [name,story,es]=C.chambers[id]
    return b('room:'+id,`<div class="line faces">${es.map(([i])=>portrait({art:16+i})).join('')}</div><h2>${name}</h2><p>${story}</p><strong>${id==='rose'?'Optional · +3 max HP, heal 6, +2 salves':id==='vault'?'Chapter boss':'Begin encounter'}</strong>`,'panel door')
   }).join('')}</div></section>${roster()}</div></main>`
 }
 function interlude(){
  const {page,id}=g,won=page==='won'
  if(page==='rest')return `<main class="wrap short"><div class="kicker">Sanctuary · Strain cleared on departure</div><h1>Two offerings</h1><p>Water drips upward into the hand of an iron saint. In the palm, someone has scratched a message with the tip of a spoon. “If you find my ticket, tell them I still have the book.”</p><p>You have time for one blessing.</p><div class="choices">${b('rest:spring','<h2>Drink</h2><p>Restore everyone to full health.</p>','panel door')+b('rest:iron','<h2>Take the iron</h2><p>Heal 6 each and gain 1 guard every round for the rest of the descent.</p>','panel door')}</div></main>`
  if(page!=='lost')tale.discover(id)
  const story={porch:'The bell struck an empty floor. Your third techniques are now ready. Try the Fencer’s Dive from above.',pipes:'A column can reach through every floor. Keep this in mind when the Undertaker draws a whole plane.',pendulum:'The shadows fall still. Below, a figure lays out a sheet of marble as thin as paper.',graves:'Three points can define a plane. Pull a fourth point away from it and you have a solid. You will need one soon.',rose:'The fragments lodge in the plate. Everyone gains 3 maximum HP and heals 6. You find two salves.'}
  return `<main class="wrap short"><div class="panel ending">${portrait({art:g.enemies[0].art})}<div class="kicker">${C.chambers[id][0]} · ${g.round} rounds</div>
  <h1>${won?'The second plate':page==='lost'?'The vault falls silent':'Chamber cleared'}</h1>
  <p>${won?'The Architect hands you a drawing of the cathedral from outside. You turn it over. The back shows the same room, viewed from a direction none of you can point to.':page==='lost'?g.band?'The chamber remembers the fallen. Their successors will take the next watch.':(alive(g).length?'The shell was still closed when a corner fell. Keep all four alive until the shell breaks.':'All four lamps went dark. The doorway remembers your party.'):story[id]}</p>
  ${page==='lost'?'':tale.scene(id)}
  ${won?`<p class="brass">Chapter II complete · ${g.clears.length} rooms · ${g.rounds} rounds · ${levels[g.level][0]}</p>`:''}
  ${F.register(g.band)}${g.fallen?.length&&!g.band&&page==='clear'?`<p>Back on their feet at 1 HP · ${g.fallen.join(', ')}</p>`:''}
  <div class="summary">${g.team.map(h=>`<div>${h.name} · ${h.hp}/${h.max} HP${hp(h)}</div>`).join('')}</div>
  ${won?b('library','Continue to Chapter III','gold')+b('exit','Title screen'):page==='lost'?b('retry','Retry room','gold')+b('leave','Return to doorway'):b('next','Continue','gold')}</div></main>`
 }
 function tip(v){
  const h=v.team[k],boss=v.id==='vault',goal=pads[k]
  if(!foes(v).length)return 'Commit to finish. Check the forecast for a final echo.'
  if(mode)return 'Select a lit enemy on the board or in the enemy list to use '+mode+'.'
  if(!acted()&&walked()&&boss&&!v.opened)return 'Brace while the others take their corners, then commit.'
  if(acted())return 'Check the forecast. Commit when ready, or Undo to try another square.'
  if(boss&&!v.opened){
   if(same(h.p,goal))return 'You hold a corner. Brace here while the others move.'
   const p=C.suggestion(v,h)
   return 'Aim for the gold corner at '+position(goal)+'. '+(p?'Try '+position(p)+' on the '+floors[p[2]]+' floor, then Brace.':'')
  }
  if(v.id==='porch'&&v.round===1){
   if(h.p[2]===1&&!walked())return 'The bell hits the red floor for 4. Follow the white ring above '+h.name+' to climb one floor to the Nave.'
   if(h.p[2]===1)return 'Still on the red floor. Undo and climb, or absorb the bell with Brace.'
   return ['Safe. Use Ray, then select the keeper. Section also hits, but leaves a dangerous echo.','Use Shelter to guard nearby friends, or Brace.','Choose Thrust if in reach, then select the keeper.','Use Lancet, then select the keeper.'][k]
  }
  if(v.old.some(p=>same(p,h.p)))return 'You stand on a due echo. Walk off the gold mark or gain at least 3 guard.'
  if(foes(v).some(e=>e.intent.tiles.some(p=>same(p,h.p))))return 'A red mark will hit '+h.name+'. Leave it, guard, or kill the caster before the round ends.'
  return walked()?'Use a technique or commit this walk.':'Choose a lit tile to walk or a technique to act. You can do both, in either order.'
 }
 function fight(){
  const v=plan(),h=v.team[k],future=C.forecast(v),allowed=legal(v),boss=g.id==='vault'
  const suggested=hints&&!mode&&!walked()&&allowed.length?C.suggestion(v,h):null
  const where=t=>floors[t.p[2]]+' '+position(t.p)
  // A held scholar's strain is zero and stays there, so the readout would be a
  // permanent "0 strain" that says nothing. Name the virtue in its place, with
  // its rule on hover, and show the step allowance whenever it is not two.
  const condition=t=>t.shaken?'1 step':F.virtues[t.response]
   ?`<span class="brass" title="${F.virtues[t.response]}">✦ ${t.response}${C.steps(t)===3?' · 3 steps':''}</span>`
   :t.strain+' strain'
  const team=v.team.map(t=>{
   const loss=t.hp-future.team[t.k].hp
   return b('pick:'+t.k,`${portrait(t)}<div class="grow"><div class="line"><strong>${t.name}</strong>${t.hp}/${t.max}</div><small>${t.role} · ${t.done?'Acted':t.guard+' guard'}</small>${hp(t)}${F.background(t)}<small>${t.hp?where(t):'Fallen'} · ${condition(t)}</small></div>`,'scholar '+(k===t.k?'current':''),!t.hp||t.done)
  }).join('')
  const enemies=foes(v).map(e=>{
   const aim=mode&&allowed.some(p=>same(p,e.p))
   return `<article class="omen">${b('tile:'+key(e.p),`${portrait(e)}<div class="grow"><strong>${e.name}</strong>${hp(e)}<small>${e.hp} HP · ${where(e)}</small></div>`,aim?'aim':'')}<p>${e.intent.label} · ${e.intent.dmg} damage</p><details><summary>How to dodge</summary><p>${C.laws[e.type]}</p></details></article>`
  }).join('')
  const bar=C.skills(v,h).map(([s,d,kind])=>{
   const blocked=acted()||!foes(v).length||!C.targets(v,h,s).length
   return b('skill:'+s,`<strong>${sigil(s)}${s}</strong><small>${s==='Diffusion'?v.heals+' uses · ':''}${s==='Tetrahedron'&&!C.solid(v)?alive(v).length<4?'Needs four living scholars.':'Your four corners lie flat. Move one out of the plane.':d}</small>`,mode===s?'active':'',blocked)
  }).join('')
  const losses=alive(v).map(t=>{
   const after=future.team[t.k]
   if(after.hp>=t.hp&&!future.fallen?.includes(t.name))return ''
   return t.name+' · '+(after.hp&&!future.fallen?.includes(t.name)?'−'+(t.hp-after.hp)+' HP':(v.band?'Dies':'Falls'))
  }).filter(Boolean)
  const layer=i=>b('view:'+i,(i?floors[i]:'Stack')+(i&&allowed.some(p=>p[2]===i)?' •':''),'mini '+(slice===i?'active':''))
  return `<main class="vault"><div class="battlehead"><div>${chapterMark(1)}<div class="kicker">Round ${g.round} · ${levels[g.level][0]}</div><h2>${C.chambers[g.id][0]}</h2></div>
  <div class="actions">${b('hint',hints?'Hints on':'Hints off','mini')+b('log','Log','mini')+b('ask','Retry','mini')}</div></div>
  <div class="spire">
   <aside><div class="kicker">Scholars</div>${team}
    <div class="prediction"><b>${v.band?'☠ Mortal · ':''}At round end</b><p class="${losses.length?'red':''}">${losses.join('<br>')||'No predicted harm.'}</p></div>
   </aside>
   <section class="model">
    <div class="angles">${[0,1,2,3].map(layer).join('')}${b('rotate:-1','↶','mini',!!slice,'Rotate left')+b('rotate:1','↷','mini',!!slice,'Rotate right')}</div>
    ${volume(v,{yaw,slice,legal:allowed,k,pads:boss&&!v.opened&&showPads,showShape:rods,suggested})}
    ${suggested?`<div class="vkey">${b('tile:'+key(suggested),(boss?'Step toward corner':'Climb to Nave')+' · '+position(suggested),'mini gold')}</div>`:''}
    <div class="vkey"><span>● Available</span><span class="red">▧ Danger</span><span class="brass">◎ Echo</span> ${b('wire',rods?'Threads on':'Threads off','mini')}</div>
   </section>
   <aside><div class="kicker">Enemy intent</div>
    ${boss?`<div class="shell">${v.opened?'Shell shattered · Attack freely':`Four corners needed · ${v.team.filter(t=>same(t.p,pads[t.k])).length}/4 assigned<br>${b('pads',showPads?'Hide corners':'Show corners','mini')}`}</div>`:''}
    ${enemies||'All enemies down'}
    ${v.old.length||v.fresh.length?`<p class="brass">${v.old.length?'Solid gold rings now for 3. ':''}${v.fresh.length?'Dashed gold rings next round.':''}</p>`:''}
    ${b('end','End round','mini')}
   </aside>
   <section class="vcommand">
    <div class="line"><strong>${h.name}</strong><span aria-live="polite">${hints?tip(v):mode?'Choose a target.':draft.map(([s])=>s).join(' · ')||'Walk or use a technique.'}</span>${b('undo','Undo','mini',!draft.length&&!mode)}</div>
    <div class="vskills">${bar}${b('commit',draft.length?'Commit':'Pass turn','gold',!!mode)}</div>
   </section>
  </div></main>`
 }
 let overlay=''
 function draw(){
  document.body.className='cathedral '+(!g?'gateview':'')
  let page=overlay==='help'?help():overlay==='log'?`<main class="wrap short"><h2>Bell ledger</h2>${b('log','Return','mini')}${g.log.map(t=>`<p>${t}</p>`).join('')||'<p>Nothing has sounded yet.</p>'}</main>`:!g?intro():g.page==='map'?map():g.page==='fight'?fight():interlude()
  if(!overlay&&g&&g.page!=='fight'&&F.vacancy(g.band)>=0)page='<main class="wrap short">'+F.roll(g.band,b,portrait,roles)+F.register(g.band)+'</main>'
  app.innerHTML=heading()+page
 }
 function open(){
  try{backup=JSON.parse(localStorage.getItem(saveKey()))}catch{backup=null}
  g=null;overlay='';draw();window.scrollTo(0,0)
 }
 function change(){save();reset();draw();window.scrollTo(0,0)}
 function ask(message,accept){
  const dialog=document.createElement('dialog')
  dialog.innerHTML=`<form method="dialog"><h2>${message}</h2><div class="actions"><button value="no" autofocus>Cancel</button><button class="gold" value="yes">Confirm</button></div></form>`
  dialog.onclose=()=>{dialog.remove();if(dialog.returnValue==='yes')accept()}
  app.append(dialog);dialog.showModal()
 }
 function click(id,value,confirmed=false){
  const n=Number(value)
  if(id==='library')return openLibrary()
  if(id==='exit'){exit();return}
  if(id==='home')return open()
  if(id==='help'||id==='log'){
   overlay=overlay===id?'':id;draw();window.scrollTo(0,0);return
  }
  if(overlay)return
  if(id==='oath'){mortal=!mortal;return draw()}
  if(id==='successor'){
   const slot=F.vacancy(g.band)
   if(F.replace(g.band,n)){
    const h=g.team[slot]
    delete h.affliction
    Object.assign(h,g.band.crew[slot],{hp:h.max,strain:0,guard:0,shaken:false,response:null})
    save();draw()
   }
   return
  }
  if(id==='level'){difficulty=n;return draw()}
  if(id==='start'){
   if(backup&&backup.page!=='won'&&!confirmed)return ask('Replace your Chapter II descent? Your Academy save stays intact.',()=>click(id,value,true))
   const alumni=faculty()
   g=C.begin(difficulty,alumni)
   if(mortal)F.join(g,F.company(alumni))
   return change()
  }
  if(id==='resume'){g=copy(backup);rods=g.id==='vault';slice=0;reset();return draw()}
  if(id==='room'){C.enter(g,value);rods=value==='vault';slice=yaw=0;return change()}
  if(id==='heal'){C.aid(g,n);save();return draw()}
  if(id==='next'){C.advance(g);return change()}
  if(id==='rest'){C.rest(g,value);return change()}
  if(id==='leave'){g=C.doorway(g);return change()}
  if(id==='ask'||id==='retry'){
   if(id==='ask')return ask('Retry this chamber from the beginning?',()=>click('retry'))
   if(F.vacancy(g.band)>=0){g.page='lost';return change()}
   g=C.retry(g);slice=0;return change()
  }
  if(g?.page!=='fight')return
  const v=plan(),h=v.team[k],count=draft.length
  if(id==='view')slice=n
  if(id==='rotate')yaw=(yaw+n+4)%4
  if(id==='pads')showPads=!showPads
  if(id==='wire')rods=!rods
  if(id==='hint')hints=!hints
  if(id==='undo'){if(mode)mode='';else {draft.pop();if(slice)slice=plan().team[k].p[2]}}
  if(id==='pick'){
   if(draft.length)return flash('Undo or commit your plan first.')
   if(!g.team[n]?.hp||g.team[n].done)return
   k=n;mode='';if(slice)slice=v.team[n].p[2]
  }
  if(id==='skill'){
   if(acted())return
   const t=C.skills(v,h).find(a=>a[0]===value)
   if(!t||!C.targets(v,h,value).length)return
   if(t[2]==='self'){draft.push([value,h.p]);mode=''}
   else mode=mode===value?'':value
  }
  if(id==='tile'){
   const p=value.split(',').map(Number),t=at(v,p)
   if(legal(v).some(q=>same(q,p))){
    if(slice)slice=p[2];draft.push([mode||'Walk',p]);mode='';tone(349)
   }else if(t?.k!=null&&!mode)return click('pick',String(t.k))
   else return flash(t&&!mode?t.name+' · '+C.laws[t.type]:mode?'Choose a lit enemy in range.':'Choose a bright point within two steps.')
  }
  if(id==='commit'||id==='end'){

   const oldRound=g.round
   if(g.band&&!confirmed){
    const now=id==='end'?g:v,after=copy(now)
    C.commit(after,id==='end'?null:k)
    const dead=alive(now).filter(h=>!after.team[h.k].hp)
    if(dead.length)return ask(dead.map(h=>h.name).join(', ')+' will die permanently. Accept this loss?',()=>click(id,value,true))
   }
   if(id==='end'&&!confirmed)return ask('Skip all remaining turns and discard this plan?',()=>click(id,value,true))
   if(id==='commit')g=v
   C.commit(g,id==='end'?null:k)
   if(g.page!=='fight'||g.round!==oldRound){slice=0;tone(220);if(g.page==='clear'||g.page==='won')tone(523,.15)}
   save();reset()
   if(slice)slice=g.team[k].p[2]
   if(g.page!=='fight')window.scrollTo(0,0)
  }
  draw()
  if(draft.length>count)illuminateVolume(v,plan(),k,draft.at(-1),p=>camera(p,yaw,slice))
 }
 return {open,click,hotkey(e){
  if(app.querySelector('dialog[open]')||overlay||g?.page!=='fight')return
  if(e.key==='Escape')click('undo')
  if(/^[1-4]$/.test(e.key))click('pick',e.key-1)
  if(e.key==='q'||e.key==='e')click('rotate',e.key==='q'?-1:1)
  if(e.key==='Enter'&&e.target.closest('g[data-a]'))click('tile',e.target.closest('g[data-a]').dataset.a.split(':')[2])
 }}
}
