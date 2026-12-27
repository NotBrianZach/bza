import {sigil,illuminateRooms} from './illuminations.js'
import * as F from './faculty.js'
import {chapterMark,tale,endings} from './chronicle.js'
import * as L from './library.js'
import {same,key} from './space.js'
import {roles} from './engine.js'
import * as S from './slots.js'
import * as A from './annals.js'
const {worlds,floors,rooms,roomList,live,pads}=L
const storeKey=()=>S.key('library')
const where=p=>worlds[p[3]]+' · '+floors[p[2]]+' ('+p.slice(0,2).join(', ')+')'
const at=(g,p)=>live(g).find(t=>same(t.p,p))
const tag=(g,j)=>g.seal?'Seal':g.i===9&&!g.broken?['Hand','Eye','Heart'][j]:rooms[g.i][1]
const face=(i,cl='')=>`<span class="aFace ${cl}" style="background-position:${i%3*50}% ${Math.floor(i/3)*50}%"></span>`
const art=[0,1,0,2,3,4,5,6,7,8]
const glyph=['✒','♜','✒','∿','♬','✥','⟳','✣','◇','♛']
export function atlas({btn,app,portrait,tone,flash,exit},env=globalThis){
 // `k` is the selected unit's id, never its position in g.team. `names` stays
 // indexed by discipline, for the gold corners and the scripted advice; a unit's
 // own label always comes from L.nameOf.
 let fatal='',names=L.names,mortal=false,showMove=false,g,save,k=0,draft=[],yaw=0,z=2,stack=false,hints=true,level=0,highest=0,screen='intro',back,warning='',margins={}
 const b=(id,label,cl='',off=false,title='')=>btn('folio:'+id,label,cl,off,title)
 // Re-read on every entry: the module is built once but the open ledger is not
 // fixed for the session. `load` has to clear as well as set, or a second ledger
 // with no Library progress would inherit the first one's Continue button.
 function load(){
  save=undefined;highest=0;hints=true;level=0;g=undefined;margins={}
  try{
   const record=JSON.parse(env.localStorage.getItem(storeKey()))
   if(record){save=record.g;highest=record.highest;level=save.level;hints=record.hints;margins=record.margins||{}}
  }catch{}
 }
 load()
 // The Library builds a fresh party for every encounter and keeps no roster, so
 // a margin cannot live on the team the way it does in the other two chapters.
 // It is kept by DISCIPLINE in the chapter's own save instead — the chair
 // persists even when the body does not, which is the Library's whole subject.
 function fold(){
  if(!g||g.state!=='clear'||g.folded)return
  g.folded=true
  for(const h of g.team){
   const m=margins[h.k]||(margins[h.k]={k:h.k,annals:[],crossings:0,leaves:0})
   m.crossings+=h.crossings||0
   m.leaves=Math.max(m.leaves,g.i+1)
   if(g.i===9)m.bound=true
   A.inscribe(m,A.library)
  }
 }
 function persist(){
  fold()
  save=structuredClone(g)
  try{env.localStorage.setItem(storeKey(),JSON.stringify({g,highest,hints,margins}));S.touch()}catch{warning='Storage unavailable. Keep this tab open.'}
 }
 function reset(){
  showMove=false;draft=[];k=(L.free(g)[0]||live(g)[0]||g.team[0]).id;z=L.unit(g,k).p[2]
  screen=g.state
 }
 function start(i,band=save?.band){
  if(F.vacancy(band)>=0){
   g=structuredClone(save);g.state='lost';reset();persist();return draw(true)
  }
  g=L.begin(i,level);F.join(g,band);yaw=0;stack=i===6||i===8;reset();persist();draw(true)
 }
 // Kept by discipline, so the board reads as four chairs rather than four people.
 function marginBoard(){
  const held=[0,1,2,3].map(j=>margins[j]).filter(m=>m&&A.latest(m))
  if(!held.length)return ''
  return `<section class="aMargins"><div class="kicker">The margins</div>${held.map(m=>{
   const line=A.latest(m)
   return `<article class="margin"><small>${roles[m.k]} &nbsp;·&nbsp; ${line.title}</small><p>${line.text}</p></article>`
  }).join('')}</section>`
 }
 const heading=()=>`<div class="aHead"><span class="kicker">III &nbsp; ◆ &nbsp; The Unwritten Library</span><div>${screen==='play'?b('hints',hints?'Hints on':'Hints off','mini')+b('notes','Field notes','mini')+b('retry','Retry','mini'):''}${screen!=='intro'?b('home','Library','mini'):''}${b('exit','Title','mini')}</div></div>${warning}`
 function intro(){
  return `<section class="aIntro">${chapterMark(2)}<div class="kicker">Chapter III &nbsp; / &nbsp; Ten leaves</div><h1>The Unwritten<br>Library</h1>
   <p class="verse">“We found our names in the catalogue. Each appeared many times, in different hands, with different dates of death.”</p>
   <p>Two copies of a room sit one step apart. Walk between them. The first encounter starts with one scholar and one safe crossing.</p>
   ${save?b('resume',save.state==='clear'&&save.i===9?'Read the ending':'Continue · '+rooms[save.i][0],'gold big'):''}
   ${marginBoard()}
   <div class="aModes">${['Pilgrim','Scholar','Ordeal'].map((s,j)=>b('level:'+j,s,level===j?'active':'')).join('')}</div>
   <small>${['Recommended for a first visit. Follow the white rings.','Stronger attacks and longer fights.','The Library strikes hardest.'][level]} Each room restores your party. Earlier chapters keep their own saves.</small>
   ${F.oath(b,mortal)}<div class="aModes">${b('new',save?'Start over':'Enter the Library',save?'':'gold')+(highest?b('index','Revisit a leaf'):'')}</div>
  </section>`
 }
 function index(){
  return `<section class="aPanel"><h1>Contents</h1><p>Restart an unlocked encounter with full health. This replaces the current encounter.</p><div class="aList">${rooms.map(([t,,,concept],i)=>b('start:'+i,`<span>${i+1} · ${t}</span><small>${concept}</small>`,'',i>highest)).join('')}</div>${b('home','Back')}</section>`
 }
 // A crossing is a step through a veil, which is no longer the same square in
 // the next room: it is wherever that room writes this point.
 function cross(v,h){
  return L.moves(v,h).filter(p=>Math.abs(p[3]-h.p[3])===1&&same(p,L.counterpart(v,h.p,p[3])||[]))
 }
 function cell(v,p,legal,suggest,hit){
  const t=at(v,p),j=v.parts.findIndex(q=>same(p,q)),wall=v.walls.some(q=>same(q,p))
  const safe=!L.danger(v,p),ok=legal.has(key(p)),ring=Array.isArray(suggest)&&same(p,suggest)
  const socket=v.seal?pads.findIndex(q=>same(q,p)):-1
  const me=L.unit(v,k)
  const ghost=!t&&j<0&&!wall&&same(p,L.counterpart(v,me.p,p[3])||[])
  const label=[ring?'Suggested':'',t?L.nameOf(t):j>=0?tag(v,j):wall?'Bars':ghost?'Your counterpart':'',where(p),socket>=0?names[socket]+' corner':'',ok?'Move here':'',safe?'':'Danger '+L.threat(v)].filter(Boolean).join(' · ')
  const cl=['aTile',safe?'':'redTile',ok?'can':'',ring?'lit':'',t?.id===k?'chosen':'',socket>=0?'socket':'',hit.has(key(p))?'struck':''].join(' ')
  const mark=t?`<strong class="piece p${t.k}">${L.nameOf(t)[0]}</strong>`:j>=0?`<strong class="monster">${v.seal?'◇':v.i===9&&!v.broken?['✋','◉','♥'][j]:glyph[v.i]}</strong>`:wall?'▥':socket>=0?`<b>${names[socket][0]}</b>`:ghost?`<i>${L.nameOf(me)[0]}</i>`:ok?'•':''
  return `<button class="${cl}" data-a="folio:tile:${key(p)}" data-link="${key(L.orbit(v,p))}" aria-label="${label}" title="${label}">${mark}</button>`
 }
 function grid(v,world,layer,legal,suggest,hit){
  let tiles=''
  for(let y=1;y<=5;y++)for(let x=1;x<=5;x++){
   let a=x,c=y
   for(let r=0;r<yaw;r++)[a,c]=[c,6-a]
   tiles+=cell(v,[a,c,layer,world],legal,suggest,hit)
  }
  return `<div class="aGrid">${tiles}</div>`
 }
 function boards(v,h,suggest,hit){
  const legal=new Set(L.moves(v,h).map(key))
  const levels=stack?[3,2,1]:[z]
  const rows=roomList(v).map(w=>`<article class="aWorld w${w} ${h.p[3]===w?'present':''}">
    <div class="wTitle">${worlds[w]}<small>${h.p[3]===w?L.nameOf(h)+' here':' '}</small></div>
    ${levels.map(f=>`${stack?'<small>'+floors[f]+'</small>':''}${grid(v,w,f,legal,suggest,hit)}`).join('')}
   </article>`).join('')
  return `<div class="atlasBoards ${stack?'layered':''} ${v.i<3?'twins':''}">${rows}</div>`
 }
 function advice(v,h,s){
  if(v.state==='clear')return 'The page is yours. Commit to finish this encounter.'
  if(v.shift)return 'Commit to turn the page. The Witness will join you. Watch where the four scholars land.'
  if(!hints)return 'Walk and use one technique in either order. Commit to finish.'
  if(v.seal){
   if(h.walked&&!h.acted)return 'Your walk is spent. Brace and commit. You can adjust the corner next round.'
   if(h.acted&&h.walked)return 'Commit when ready. The fifth corner stays put.'
   if(same(pads[h.k],h.p))return 'Corner held. Brace and commit. Keep this scholar here.'
   return 'Move '+L.nameOf(h)+' toward the gold '+L.nameOf(h)[0]+' at '+where(pads[h.k])+'. The Witness holds W.'
  }
  if(v.broken&&g.seal)return 'Five corners enclose the Author. The shield is gone. Attack now.'
  if(!s){
   if(h.acted&&L.loss(v,h)&&!h.walked)return 'The stripes still hit you. Walk clear before committing.'
   if(h.acted)return 'Check the forecast and commit when ready.'
   if(h.walked)return 'You can still use a technique. Choose one to preview it.'
   return L.loss(v,h)?'How can you leave the stripes? Try a move, then check the forecast.':'You are safe here. Choose a technique or try another angle.'
  }
  if(v.i===6&&s==='Commit'&&L.member(v,2)&&!L.member(v,2).done&&g.parts[0][2]!==v.parts[0][2])return 'All three coils line up across the rooms. Commit to give '+names[2]+' the next turn.'
  if(s==='Commit')return 'Check the HP forecast. Commit ends this scholar’s turn. Undo is free.'
  if(v.i===0&&h.p[3]===2)return h.walked?'Still in red. Undo the walk and cross to the blue room.':'Select Cross to Unwritten or the white ring. Watch '+names[0]+'’s predicted loss drop to zero.'
  if(v.i===0)return 'The red room will be hit. '+names[0]+' is safe here. Try Ray to preview 3 damage.'
  if(v.i===1&&h.p[3]===2)return 'The Knight blocks attacks from Written. Cross to blue and strike through the veil.'
  if(v.i===2&&L.loss(v,h))return 'Changing rooms leaves you on the red column. Step sideways instead.'
  if(s==='Quarter turn'&&v.i===6)return 'Turn the three coils into a line across rooms. Preview all three destinations, then commit.'
  if(v.i===6&&g.parts[0][2]!==v.parts[0][2])return 'Now there’s one coil in each room. '+(L.loss(v,h)?'Step clear of the stripes before committing.':'After you commit, '+names[2]+' can hit all three with Transversal.')
  if(Array.isArray(s))return 'Try '+where(s)+'. '+(L.loss(v,h)?'Leave the stripes before the attack.':'Move within reach.')
  return 'Try '+s+'. '+(s==='Transversal'||s==='Extrude'?'Matching squares let you strike several parts at once.':'Preview the outcome before committing.')
 }
 function fight(){
  const v=L.plan(g,k,draft),h=L.unit(v,k),coach=hints&&(v.i<3||v.i===6&&v.round===1||v.i===8||showMove),s=coach?L.guide(v,h):null,skills=L.actions(v,h)
  const attack=draft.find(a=>typeof a==='string'),past=attack?L.plan(g,k,draft.slice(0,draft.indexOf(attack))):null
  const hit=new Set(attack?(attack==='Quarter turn'?v.parts:L.actions(past,L.unit(past,k)).find(t=>t.name===attack).indices.map(j=>past.parts[j])).map(key):[])
  const [title,enemy,rule]=rooms[v.i],losses=live(v).filter(t=>L.loss(v,t))
  const step=Array.isArray(s)?s:null
  const crossing=cross(v,h)
  const guideStep=step&&!crossing.some(p=>same(p,step))
  const moveButton=(p,label)=>b('tile:'+key(p),label,step&&same(step,p)?'prompt':'')
  const turns=v.team.map(t=>b('pick:'+t.id,`${t.witness?face(7,'witness'):portrait(t)}<span>${L.nameOf(t)} · ${t.hp} HP<small>${!t.hp?'Fallen':t.witness?'Fifth corner':t.done?'Acted':roles[t.k]} ${L.loss(v,t)?' · −'+L.loss(v,t):''}</small>${F.background(t)}</span>`,t.id===k?'active':'',t.done||!t.hp||!!draft.length)).join('')
  const controls=v.i>=5?`<div class="aFloors">${[1,2,3].map(f=>b('floor:'+f,floors[f]+(v.parts.some(p=>p[2]===f)?' ◆':'')+(live(v).some(t=>t.p[2]===f)?' ●':''),'mini '+(!stack&&z===f?'active':''))).join('')}${b('stack','All floors','mini '+(stack?'active':''))}${b('rotate','↻','mini',false,'Rotate all rooms')}</div>`:''
  const before=g.hp-v.hp
  const section=L.writing(v)?['Hand · +3 damage','Eye · turns parts','Heart · heals 5'].map((name,j)=>`<div class="${v.muted.includes(j)?'silenced':''}">${name}${v.muted.includes(j)?' ✓':''}</div>`).join(''):''
  const forecast=losses.map(t=>L.nameOf(t)+(v.band&&!t.witness&&L.loss(v,t)>=t.hp?' · dies':' −'+L.loss(v,t)+' HP')).join(' · ')||'Everyone safe'
  const text=v.seal?'The Witness holds W in Unwritten. Move toward the gold letters in Erased on Crypt and Crown. Any formation that surrounds the seal wins.':v.broken?'The shield is gone. Hit the exposed Author and dodge the marked room.':v.i===9?'Hit a part to silence it this round. At half health, the Author moves the scholars and revives fallen allies for the binding.':rule
  return `<main class="aFight"><div class="aBar"><div>${chapterMark(2)}<div class="kicker">${v.band?'☠ Mortal · ':''}Leaf ${v.i+1} / 10 · Round ${v.round}</div><h2>${title}</h2></div><div class="aParty">${turns}</div></div>
   <div class="aBrief"><strong>${v.seal?'The fifth vertex':rooms[v.i][3]}</strong> ${text}</div>
   <div class="aVeil"><strong>The correspondence</strong> ${L.rungs[v.rung??L.rung(v.i)][0]}</div>
   <div class="aLayout"><section class="aTable">
    ${controls}${boards(v,h,s,hit)}
    <div class="aLegend">● Reachable &nbsp; ▧ Attack ${step?' &nbsp; ◎ Suggested':''} &nbsp; <i>${L.nameOf(h)[0]}</i> Same square elsewhere</div>
   </section>
   <aside class="aEnemy">${face(art[v.i])}<div class="kicker">Enemy intent</div><h3>${enemy}</h3>
    <div>${v.seal?'Sealed':g.hp+' HP'+(before?' → '+v.hp+' HP':'')+' / '+v.max}</div>
    <div class="hp"><i style="width:${100*v.hp/v.max}%"></i></div>
    ${v.parts.length>1?'<small>One life shared across all three parts</small>':''}
    <p class="red">${v.state==='clear'?'Attack cancelled':v.shift?'The page turns':v.warning+' · '+L.threat(v)+' damage'}</p>
    ${section}
    ${v.i===7?'<p>Independent hits · '+v.basis.length+' / 4</p>':''}
    ${v.seal?'<p>Directions spanned · '+L.hull(v).rank+' / 4<br>Inside · no</p>':''}
    ${v.i===3?'<p>Next room · '+worlds[[1,2,3,2][v.round%4]]+'</p>':''}
    <div class="kicker">Round end forecast</div>
    ${L.regen(v)?'<small>Heart restores '+L.regen(v)+' HP</small>':''}<p class="${losses.length?'red':'aSafe'}">${forecast}</p>
    ${v.seal?'<small>Gold letters are one solution. A step changes room or floor. You get two.</small>':''}
    <small>${live(v).map(t=>L.nameOf(t)+' · '+where(t.p)).join('<br>')}</small>
    <details><summary>Recent actions</summary>${v.log.slice(0,6).join('<br>')||'No actions yet'}</details>
   </aside>
   <section class="aKeys"><div class="compactRisk">${forecast}</div><div class="aHint" aria-live="polite"><strong>${L.nameOf(h)}</strong> · ${advice(v,h,s)}</div>
   <div class="aButtons">${!coach&&hints&&v.state==='play'&&!v.shift?b('more','Show a move','mini'):''}${crossing.map(p=>moveButton(p,'Cross to '+worlds[p[3]])).join('')}${guideStep?moveButton(step,'Step to '+where(step)):''}
    ${skills.map(a=>b('skill:'+encodeURIComponent(a.name),`<span>${sigil(a.name)}${a.name}<small>${a.desc}</small></span>`,s===a.name?'prompt':'',a.desc.includes('blocked'))).join('')}
    ${b('undo','Undo','',!draft.length)}${b('commit',draft.length?'Commit':'Pass',s==='Commit'?'gold prompt':'gold')}
   </div></section></div></main>`
 }


 function draw(top=false){
  names=L.names.map((s,i)=>g?.team.find(t=>t.k===i)?.name||s)
  env.document.body.className='archive '+(screen==='intro'?'front':'')
  let html
  if(screen==='intro')html=intro()
  if(screen==='index')html=index()
  if(screen==='play')html=fight()
  if(screen==='notes')html=`<section class="aPanel"><h2>Reading the Library</h2>${F.register(g.band)}
   <p>Each board shows the same floor in a different room. Hover or focus a tile to trace its twins, which are the other rooms' readings of that one point and need not share its column and row. A hollow letter shows where your scholar would arrive by crossing. Solid letters are actual bodies.</p>
   <p>Take one walk and one technique in either order. A walk covers two steps after the first lesson. A step changes one of column, row or floor, or crosses a veil into the next room. Crossing spends your walk. Later, use the floor tabs to climb or view all floors together. ◆ marks a foe and ● marks a scholar on that floor.</p>
   <h3>The correspondence</h3><p>${L.rungs[g.rung??L.rung(g.i)][0]}</p>
   <p>Each room keeps its own column, row and floor. A veil is how one room writes the other's squares, so distances are read from the room you are standing in: the same pair of squares can be close from one side and far from the other. A hollow letter shows where a crossing would put you, and no hollow letter means the rooms do not meet there.</p>
   <p>Choose a technique to preview it directly. Gold outlines mark the affected parts. Damage to any part drains the same life. Undo removes the last choice. After every scholar has committed, striped tiles deal the listed damage. Guard expires at round end.</p>
   <p>White rings and buttons offer an example, and Hints turns them off. Use 1–4 for scholars and Escape to undo. Retry restarts only this leaf. The Library saves after each commitment. From leaf four onward, choose Show a move for extra help.</p>
   <h3>Four directions</h3><p>A position has a column, row, floor and room. The last of these is the fourth axis, called w. Each step costs the same. Attack range uses straight-line distance through all four directions. Ray and Lancet reach 4, Hammer and Thrust reach 3.</p>
   <h3>${rooms[g.i][3]}</h3><p>${rooms[g.i][4]}</p>
   ${g.i>=6?'<p>A quarter turn about the center sends the Crypt into Erased and the Crown into Unwritten. It swaps height for room and reverses one direction. A blocked destination prevents the turn.</p>':''}
   ${g.i>=8?'<p>A pentachoron is the four-dimensional cousin of a tetrahedron. The seal must lie strictly inside. The gold letters give one solution. Other formations count too.</p>':''}${b('back','Return to battle','gold')}</section>`
  if(screen==='fatal')html=`<section class="aPanel"><h2>The last bell</h2><p class="red">${fatal} will die permanently.</p>${b('back','Reconsider','gold')} ${b('accept','Accept loss')}</section>`
  if(screen==='confirm')html=`<section class="aPanel"><h2>Restart this encounter?</h2><p>Committed turns on this leaf will be lost. Your unlocked leaves stay available. ${g.band?'Mortal deaths and wounds remain.':''}</p>${b('back','Cancel')} ${b('start:'+g.i,'Restart','gold')}</section>`
  if(screen==='replace')html=`<section class="aPanel"><h2>Start again at the first leaf?</h2><p>This replaces the active Library encounter. Unlocked leaves stay available.</p>${b('home','Cancel')} ${b('start:0','Begin','gold')}</section>`
  if(screen==='clear'||screen==='lost'){
   const won=screen==='clear',end=g.i===9
   if(won)tale.discover('leaf'+g.i)
   html=`<section class="aPanel">${face(art[g.i])}<div class="kicker">Leaf ${g.i+1} / 10 · ${g.round} rounds</div><h1>${won?end?'The unwritten ending':'The page turns':'The ink runs dry'}</h1>
    <p class="verse">${won?rooms[g.i][4]:g.seal?'The binding needs all five corners. Move off the middle world before the seal strikes.':g.i===7?'Keep all four scholars alive. Try one attack from each starting square.':'Leave the striped squares or brace before the end of the round.'}</p>
    ${won?tale.scene('leaf'+g.i):''}
    ${won&&end?`<div class="lastWord">${Object.entries(endings).map(([id,[label]])=>b('ending:'+id,label,tale.ending===id?'gold':'')).join('')}</div><p>Chapter III complete</p>`:''}
    ${won&&!end?b('start:'+(g.i+1),'Next · '+rooms[g.i+1][0],'gold'):''}
    ${b('start:'+g.i,won?'Replay this leaf':'Retry encounter')} ${b('index','Contents')}</section>`
  }
  if(screen==='clear'||screen==='lost'){
   if(F.vacancy(g.band)>=0)html='<section class="aPanel">'+F.roll(g.band,b,portrait,roles)+'</section>'
   html+=F.register(g.band)
  }
  app.innerHTML=heading()+html
  if(top)env.scrollTo(0,0)
 }
 function open(){load();screen='intro';draw(true)}
 function click(id,value){
  const n=Number(value)
  if(id==='ending'&&screen==='clear'&&g.i===9){tale.decide(value);tone(440);return draw()}
  if(id==='exit')return exit()
  if(id==='home')return open()
  if(id==='level'){level=n;return draw()}
  if(id==='oath'){mortal=!mortal;return draw()}
  if(id==='successor'){if(F.replace(g.band,n)){persist();draw()}return}
  if(id==='new'&&!save||id==='start'&&screen==='replace')return start(0,mortal?F.company():null)
  if(id==='start')return start(n)
  if(id==='resume'){g=structuredClone(save);level=g.level;stack=g.i===6||g.seal;reset();return draw(true)}
  if(['notes','retry','new','index'].includes(id)){
   back=screen;screen=({retry:'confirm',new:'replace'})[id]||id;return draw(true)
  }
  if(id==='back'){screen=back;return draw(true)}
  const accepted=screen==='fatal'&&id==='accept'
  if(accepted){screen='play';id='commit'}
  if(screen!=='play')return
  const v=L.plan(g,k,draft),h=L.unit(v,k),count=draft.length
  if(id==='more')showMove=true
  if(id==='hints'){hints=!hints;persist()}
  if(id==='rotate')yaw=(yaw+1)%4
  if(id==='stack')stack=true
  if(id==='floor'){z=n;stack=false}
  if(id==='pick'){
   const t=L.unit(v,n)
   if(draft.length||!t?.hp||t.done)return
   showMove=false;k=n;z=t.p[2]
  }
  if(id==='undo'){draft.pop();z=L.unit(L.plan(g,k,draft),k).p[2]}
  if(id==='tile'){
   const p=value.split(',').map(Number),occupant=at(v,p)
   if(occupant&&!occupant.done&&!draft.length)return click('pick',occupant.id)
   if(!L.moves(v,h).some(q=>same(q,p)))return flash(occupant?L.nameOf(occupant)+' · '+where(p):v.parts.some(q=>same(q,p))?'Choose a technique below to preview its target.':h.walked?'Undo to change your walk.':'Choose a marked point within reach.')
   draft.push(p);z=p[2];tone(p[3]===h.p[3]?330:554)
  }
  if(id==='skill'){
   const s=decodeURIComponent(value)
   if(!L.actions(v,h).some(a=>a.name===s))return
   draft.push(s);tone(415)
   if(s==='Quarter turn')stack=true
  }
  if(id==='commit'){
   if(!accepted&&v.band&&v.state==='play'){
    const test=structuredClone(v);L.commit(test,k)
    const dead=test.band.graves.slice(0,test.band.graves.length-v.band.graves.length)
    if(dead.length){
     fatal=dead.map(h=>h.name).join(', ');back='play';screen='fatal';return draw(true)
    }
   }
   const rotated=draft.includes('Quarter turn')
   g=v
   if(g.state==='play')L.commit(g,k)
   if(g.seal)stack=true
   if(g.state==='clear'){highest=Math.max(highest,Math.min(9,g.i+1));tone(660,.12)}
   reset()
   const fencer=rotated&&g.i===6&&L.free(g).find(t=>t.k===2)
   if(fencer){k=fencer.id;z=fencer.p[2]}
   persist();return draw(screen!=='play')
  }
  draw()
  if(draft.length>count){
   const step=draft.at(-1)
   illuminateRooms(v,L.plan(g,k,draft),k,step,L.actions(v,h).find(t=>t.name===step)?.indices||[])
  }
 }
 function highlight(e){
  const link=e.target.closest('[data-link]')?.dataset.link
  for(const el of app.querySelectorAll('[data-link]'))el.classList.toggle('linked',el.dataset.link===link)
 }
 for(const event of ['pointerover','focusin'])app.addEventListener(event,e=>{if(env.document.body.classList.contains('archive'))highlight(e)})
 return {open,click,hotkey(e){
  if(screen!=='play')return
  if(e.key==='Escape')click('undo')
  if(/^[1-4]$/.test(e.key))click('pick',e.key-1)
 }}
}
