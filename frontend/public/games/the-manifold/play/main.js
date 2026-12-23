import {rank, ranks, experience, thresholds, slots, schools, techniques, paths, equip, specialize, migrate} from './disciplines.js'
import {point,outline,aim,capture,animate,busy,cancelFx} from './animation.js'
import {levels,visitors,codex,trials,depth} from './encounters.js'
import * as E from './engine.js'
const {classes,roles,rooms,variants,variantText,x,y,pts,coord,at,copy,foes,living,free,party,legal,intent,body}=E
const app=document.querySelector('#app'),modal=document.querySelector('#modal'),note=document.querySelector('#notice')
let g,menu=true,tab='Roster',selected=0,draft=[],mode='',targets=[],overlay='',saved,noticeTimer,forecast=true,record=0,ctx,musicTimer,focusPoint=42,blocked=false
const key='manifold.chapter1.1',prefs={music:false,sound:true,motion:true,flash:true,large:false}
try{saved=migrate(JSON.parse(localStorage.getItem(key)));Object.assign(prefs,JSON.parse(localStorage.getItem('manifold.options')))}catch{blocked=true}
function save(){
 if(!g||g.study)return
 saved=copy(g)
 try{localStorage.setItem(key,JSON.stringify(g))}catch{blocked=true}
}
function flash(m){note.textContent=m;note.classList.add('show');clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>note.classList.remove('show'),2800)}
function tone(f,t=0,d=.28,v=.04,type='sine',music=false){
 if(!ctx||!prefs[music?'music':'sound'])return
 const osc=ctx.createOscillator(),a=ctx.createGain(),start=ctx.currentTime+t
 osc.type=type;osc.frequency.value=f;a.gain.setValueAtTime(.0001,start);a.gain.exponentialRampToValueAtTime(v,start+.018);a.gain.exponentialRampToValueAtTime(.0001,start+d)
 osc.connect(a).connect(ctx.destination);osc.start(start);osc.stop(start+d+.02)
}
function sound(){
 if(!window.AudioContext)return
 ctx??=new AudioContext();if(ctx.state==='suspended')ctx.resume().catch(()=>{})
 if(prefs.music&&!musicTimer){
  let bar=0
  function play(){if(document.hidden)return;const f=[110,87.31,98,82.41][bar++%4]
   ;[1,1.5,2,3,4,3].forEach((p,i)=>tone(f*p,i*.76,i?3:6,i?.018:.034,'sine',true))}
  play();musicTimer=setInterval(play,4560)
 }else if(!prefs.music){clearInterval(musicTimer);musicTimer=null}
 tone(390,0,.09,.022)
}
const icons={book:'M2 5Q6 3 12 6Q18 3 22 5V20Q17 18 12 21Q7 18 2 20ZM12 6V21',gear:'M10 2H14L15 5L18 6L21 6L23 10L20 12L22 16L19 20L15 19L14 22H10L9 19L5 20L2 16L4 12L1 10L3 6L6 6L9 5ZM16 12A4 4 0 1 0 8 12A4 4 0 1 0 16 12',gate:'M3 21V12Q3 5 12 2Q21 5 21 12V21H3M8 21V12Q8 8 12 7Q16 8 16 12V21',study:'M3 20L12 3L21 20ZM3 20L17 13M12 3V20M21 20L7 13',coin:'M21 12A9 9 0 1 1 3 12A9 9 0 1 1 21 12M12 6L16 12L12 18L8 12Z',bag:'M9 3H15L14 7Q25 21 14 21H10Q-1 21 10 7ZM7 7H17',eye:'M1 12Q12 -2 23 12Q12 26 1 12ZM16 12A4 4 0 1 0 8 12A4 4 0 1 0 16 12',close:'M5 5L19 19M5 19L19 5',home:'M2 21H22M4 18H20M6 16V9M12 16V9M18 16V9M2 7L12 2L22 7Z',log:'M5 2H19V22H5ZM8 7H16M8 12H16M8 17H13',sound:'M3 9H7L12 4V20L7 15H3ZM15 8Q20 12 15 16M18 5Q26 12 18 19',mute:'M3 9H7L12 4V20L7 15H3ZM16 9L22 15M16 15L22 9',camp:'M2 20L14 3M22 20L10 3M4 18H20M9 18L12 12L15 18'}
function icon(n){return `<svg class="icon" aria-hidden="true" viewBox="0 0 24 24"><path d="${icons[n]}"/></svg>`}
function btn(a,t,cl='',dis=false,title=''){return `<button data-a="${a}" class="${cl}" ${dis?'disabled':''} ${title?'title="'+title+'" aria-label="'+title+'"':''}>${t}</button>`}
const tool=(a,i,t)=>btn(a,icon(i),'tool',false,t)
function seal(){return `<svg class="seal" viewBox="0 0 120 120" fill="none" stroke="currentColor"><circle cx="60" cy="60" r="47"/><circle cx="60" cy="60" r="43"/><circle cx="60" cy="60" r="24"/><path d="M60 1V119M1 60H119M60 13L101 84H19ZM19 36H101L60 107Z"/><circle cx="60" cy="60" r="4" fill="currentColor"/>${Array.from({length:48},(_,i)=>`<path d="M60 13V${i%3?16:20}" transform="rotate(${7.5*i} 60 60)"/>`).join('')}</svg>`}
function portrait(h){let i=h.art??h.k
 if(i>=10)return `<span class="face visitor" style="background-position:${(i-10)%3*50}% ${i>=13?100:0}%"></span>`
 if(i>7)return `<span class="face other" style="background-position:${i===8?0:100}% center"></span>`
 return `<span class="face" style="background-position:${i%4*100/3}% ${i>=4?100:0}%"></span>`}
function hp(h){return `<div class="hp"><i style="width:${h.hp/h.max*100}%"></i></div>`}
function strain(h){return `<div class="strain" title="Strain ${h.strain} / 6">${Array.from({length:6},(_,i)=>`<i class="${i<h.strain?'on':''}"></i>`).join('')}</div>`}
function title(){
 return `<main class="title"><div class="corner">${tool('toggleSound',prefs.sound?'sound':'mute','Sound effects')+tool('settings','gear','Settings')}</div><div class="mast">
 ${seal()}<h1><small>The</small>Manifold</h1>
 <div class="chapter">Chapter I <span>◆</span> The Ruined Academy</div>
 <nav>${btn(saved?'resume':'new',icon('gate')+(saved?'Continue expedition':'Begin expedition'),'gold begin')}
 ${btn('study',icon('study')+'Field study','plain')+btn('book',icon('book')+'Field book','plain')}
 ${btn('arena','Practice encounters','arena-link')}</nav>
 </div><footer>${blocked?'Storage unavailable · keep this tab open':saved?'Week '+saved.week+' · Saved on this device':'A tactical expedition in geometry'}</footer></main>`
}
function top(){
 let run=!!g.team
 return `<header>${btn('menu',seal()+'<span>The Manifold</span>','brand',false,'Title screen')}<div class="resources">
 ${g.study?'Practice':('Week '+g.week)} <span>${icon('coin')} ${run?g.loot:g.silver} <b>silver</b></span><span>${icon('book')} ${run?g.papers:g.folios} <b>folios</b></span>
 ${run?`<span>${icon('bag')} ${g.stock} <b>rations</b></span>`:''}</div><div class="tools">${run?tool('log','log','Expedition log'):''}${tool('book','book','Field book')+tool('settings','gear','Settings')}</div></header>`
}
function row(h){return `<div class="row">${portrait(h)}<div><strong>${h.name}</strong> <small>${roles[h.k]}</small>${hp(h)}<small>${h.dead?'Dead':h.out?'Carried':h.hp+' / '+h.max+' HP'} · ${h.strain} strain${h.fracture?' · Fracture':''}</small></div></div>`}
function badge(h){
 const r=rank(h),n=experience(h),next=thresholds[r+1]
 return `<div class="training"><div class="line"><span class="rank">${ranks[r]}${h.path?' · '+h.path:''}</span><small>${n} XP${next?' / '+next:''}</small></div><div class="pips">${[1,2,3,4,5].map(i=>'<i class="'+(n>=i?'filled':'')+'"></i>').join('')}</div></div>`
}
function progression(h){
 const r=rank(h)
 return `<div class="line training-row">${badge(h)}${btn('training:'+h.k,r>=2&&!h.path?'Choose mastery':'Training','mini '+(r>=2&&!h.path?'gold':''))}</div>`
}
function training(h){
 const k=h.k,r=rank(h)
 const hint=['Clear a room standing to unlock both electives and a second slot.','At 3 XP, choose a mastery.','At 5 XP, carry all three techniques.','All technique slots unlocked.'][r]
 return `<div class="kicker">${roles[k]} · Training</div><h2>${h.name}</h2>
 ${badge(h)}<p>${hint} Earn 1 XP for each room you finish standing. Progress belongs to the individual.</p>
 <h3>Techniques · ${slots(h)} equipped</h3>
 <p class="muted">${r===0?'Your first technique is ready to use.':r===3?'Your three techniques supplement the base kit.':'Equipping a new technique replaces '+h.loadout[0]+', your oldest selection.'}</p>
 ${schools[k].map((s,i)=>{
  const active=h.loadout.includes(s)
  return `<article class="lesson"><div class="line"><strong>${s}</strong>${btn('equip:'+k+':'+i,active?'Equipped':r?'Equip':'1 XP','mini '+(active?'active':''),active||!r)}</div><p>${techniques[s][1]}</p><small>${techniques[s][2]}</small></article>`
 }).join('')}
 <h3>Mastery · ${r<2?'3 XP':'Choose one'}</h3><p class="muted">Change your specialization freely between fights.</p>
 ${paths[k].map(([name,info],i)=>btn('specialize:'+k+':'+i,`<strong>${h.path===name?'✓ ':''}${name}</strong><small>${info}</small>`,'choice '+(h.path===name?'active':''),r<2)).join('')}`
}
function schoolBook(){
 return `<details><summary>Training and mastery</summary><p>Every scholar who finishes combat standing earns 1 XP, even if you later withdraw. At 1 XP choose two of three new techniques. At 3 XP choose a passive mastery. At 5 XP equip all three. Use Training at the university or between rooms to adjust your build. Your original three techniques and Brace remain available.</p><p>Field marks and Library research still unlock variants of the original kit. Field study lends you all twelve new techniques without changing your saved game.</p></details>`+
 roles.map((role,k)=>`<details><summary>${role} · mathematics</summary>${schools[k].map(s=>`<article class="lesson"><strong>${s}</strong><p>${techniques[s][1]}</p><small>${techniques[s][2]}</small></article>`).join('')}</details>`).join('')
}
function mathHint(v,h,s,p,sel){
 const t=at(v,p)
 if(s==='Integral'){
  const patient=sel.length?at(v,sel[0]):t
  const terms=Array.from({length:h.path==='Analyst'?4:3},(_,i)=>Math.min(8,patient.b+i*patient.g))
  return terms.join(' + ')+' = '+terms.reduce((a,b)=>a+b,0)+' · '+E.sumWound(h,patient)+' damage after cap'
 }
 if(s==='Balance'){const {from,to,n}=E.transfer(h,t);return from.name+' gives '+to.name+' '+n+' HP'+(n>=3?' · +2 guard':'')}
 if(s==='Orbit')return (E.sq(h.p,p)===4?4:3)+' damage · 1 guard · land at '+coord(E.orbit(h.p,p))
 if(s==='Determinant')return 'Area '+Math.abs(E.cross(h.origin,h.p,p))+' · '+E.damage(v,h,s,t)+' damage before defenses'
 if(s==='Fulcrum'&&sel.length)return 'Reflect through '+coord(p)+' to '+coord(E.reflect(sel[0],p))
 if(s==='Ricochet')return 'Bank off '+coord(p)+' · '+foes(v).filter(e=>E.bank(h.p,p).cells.includes(e.p)).map(e=>e.name+' −'+(E.bank(h.p,p).reflected.includes(e.p)?4:2)).join(', ')
 if(E.constructs.includes(s)&&(!E.two(s)||sel.length)){
  const shape=E.region(v,h,s,[...sel,p])
  const hits=foes(v).filter(e=>shape.cells.includes(e.p))
  return shape.cells.length+' echo points · '+(hits.map(e=>e.name).join(', ')||'No immediate hits')
 }
 return ''
}


let practiceLevel=1
function difficulty(level,practice=false){
 return `<div class="difficulty"><div class="line"><strong>Difficulty</strong><div>${levels.map(([name],i)=>btn((practice?'pace:':'level:')+i,name,'mini '+(i===level?'active':''))).join('')}</div></div><small>${levels[level][1]}</small></div>`
}
function arena(){
 return `<div class="kicker">Field study</div><h2>Practice encounters</h2><p>All twelve techniques are available. Choose masteries during deployment. Your campaign stays unchanged.</p>
 ${difficulty(practiceLevel,true)}
 ${[['Bosses',['mirror','choir','boss']],['New encounters',['tiles','pit','armillary']],['Academy',['drill','reading','lift','ward','stairs']]].map(([label,list])=>`<h3>${label}</h3><div class="practice-list">${list.map(k=>btn('spar:'+k,`${portrait({art:E.enemyTypes[rooms[k][1][0]][1]})}<div><strong>${rooms[k][0]}</strong><small>${rooms[k][1].join(' · ')}</small></div>`)).join('')}</div>`).join('')}`
}
function bestiary(){
 return `<details><summary>Bestiary · Six new adversaries</summary>${Object.entries(codex).map(([n,d])=>`<article class="entry">${portrait({art:visitors[n][1]})}<div><strong>${n}</strong><p>${d}</p></div></article>`).join('')}</details>`
}
function hall(){
 let titles=['Roster','Library','Memorial']
 let panel=tab==='Roster'?`<div class="roster">${classes.map(k=>{
 let h=party(g)[k],list=g.roster.filter(t=>t.k===k)
 return `<article class="panel member">${row(h)}
 <div class="line"><small>${h.marks} field mark${h.marks===1?'':'s'}</small>${btn('swap:'+k,'Change','mini',list.length===1&&g.silver<2)}</div>
 <p>${h.loadout.join(' · ')}</p>${progression(h)}<div class="line">${btn('heal:'+h.id,'Infirmary · '+(h.fracture?3:2),'mini',h.hp===h.max&&!h.fracture||g.silver<(h.fracture?3:2))+btn('calm:'+h.id,'Chapel · 2','mini',!h.strain||g.silver<2)}</div>
 ${g.learned.includes(k)?btn('variant:'+k,(h.alt?'Equipped · ':'Equip · ')+variants[k],'mini',h.marks<2):''}</article>`}).join('')}</div>`:
 tab==='Library'?`<article class="panel"><h2>Bind a chart</h2><p>Spend your first folio to open the brass door and choose a law for both sides. Change the law freely between expeditions.</p>
 ${!g.bound?btn('bind','Bind first folio','gold',!g.folios):charts()}
 <h3>Electives</h3><p>Research for one folio each. Equip a variant in the roster at two field marks.</p>${classes.map(k=>`<div class="line">${btn('learn:'+k,(g.learned.includes(k)?'Learned · ':'')+variants[k],'mini',g.learned.includes(k)||!g.folios||!g.bound)}<span>${variantText[k]}</span></div>`).join('')}</article>`:
 `<article class="panel"><h2>The vacant chairs</h2>${g.grave.map(h=>`<p>Week ${h.week} · ${h.name}, ${roles[h.k]}<br>${h.room} · Last technique: ${h.last||'none'} · Last carried by ${h.rescuer||'no one'}</p>`).join('')||'<p>Every chair is still occupied.</p>'}<h3>Campaign record</h3><p>${g.stats.wins} victories · ${g.stats.falls} falls · ${g.stats.retreats} retreats · ${g.stats.echoes} friendly echo hits</p></article>`
 return `<main class="wrap"><div class="kicker">Week ${g.week} · University</div><h1>The last faculty</h1>
 <p>${g.summary||'The eastern stair has swallowed the faculty of medicine. Bring a research folio back from the abbey to unlock the Rector’s door.'}</p>
 ${difficulty(g.level)}
 <div class="line tabs"><div>${titles.map(t=>btn('tab:'+t,t,tab===t?'active':'')).join('')}</div>${btn('depart',icon('gate')+'Descend','gold')}</div>
 ${g.folios&&!g.bound&&tab!=='Library'?btn('bind','Bind a folio to open the brass door','gold'):''}
 ${panel}<p class="muted">${g.bound?g.chart+' is bound. Change it in the Library.':'Choose one scholar of each class. Resting reserves recover after a week.'} ${g.week===1?'For a guided fight, try Field study from the title screen.':''}</p></main>`
}
function charts(){return ['Long Hall','Close Hall'].map((t,i)=>btn('chart:'+i,`<strong>${g.chart===t?'✓ ':''}${t}</strong><small>${i?'Gain 1 guard near a friend at reveal.':'All segments extend into full lines.'}</small>`,'choice '+(g.chart===t?'active':''))).join('')}
function reward(key){let [,,s,f]=rooms[key];s+=Number(g.level===2);return [s?s+' silver':'',f?f+' folio'+(f>1?'s':''):'',key==='boss'?'Atlas plate':''].filter(Boolean).join(' · ')}
function door(key){
 let [name,list,,,desc]=rooms[key]
 return btn('door:'+key,`<div class="line faces">${list.map(n=>portrait({art:E.enemyTypes[n][1]})).join('')}</div><h2>${name}</h2><small>${trials.includes(key)?'Optional boss · ':''}${list.join(' · ')}${depth(key)?' · +'+depth(key)+' HP each':''}</small><p>${desc}</p><strong>${reward(key)}</strong>`,'panel door')
}
function mapPage(){
 let i=g.stage
 return `<main class="wrap"><div class="kicker">The Ruined Academy · ${levels[g.level][0]} · ${g.chart||'Unbound'}</div>
 <h1>${['The threshold','The lower halls','A quiet landing','The second fork','The brass door'][i]}</h1>
 <div class="route">${['Threshold','Fork','Landing','Archive','Rector'].map((a,j)=>`<span class="${i===j?'current':i>j?'past':''}">${a}</span>`).join('')}</div>
 <div class="mapgrid"><section><p>${['Choose your first room. The drill is a gentler start.','A folio opens the brass door once bound at the university.','The bells have stopped. You have time to make camp.','The ossuary offers silver at a cost.',g.trialDone?(g.bound?'The trial is over. Challenge the Rector or carry your spoils home.':'The trial is over. Return home and bind a folio to unseal the door.'):'You may fight one optional boss here, even while the brass door is sealed. Only the Rector holds the Atlas plate.'][i]}</p>
 <div class="choices">${i===0?door('drill')+door('reading')+door('tiles'):i===1?door('lift')+door('ward')+door('pit'):i===2?btn('camp','<h2>Make camp</h2><p>+3 HP and −1 strain to each standing scholar.</p><strong>1 ration</strong>','panel door',!g.stock)+btn('walk','<h2>Keep walking</h2><p>Save your supplies for a rescue.</p>','panel door'):i===3?door('stairs')+door('armillary')+btn('ossuary','<h2>Ossuary</h2><p>One scholar takes 2 strain. No battle.</p><strong>3 silver</strong>','panel door'):g.bound?door('boss'):'<article class="panel"><h2>Sealed</h2><p>Bring a folio home and bind it in the Library. Return here on a later descent.</p></article>'}${i===4&&!g.trialDone?trials.map(door).join(''):''}</div>
 <div class="line">${btn('home',icon('home')+'Return safely',i===4?'gold':'')}<small>Bank all silver and folios.</small></div></section>
 <aside class="panel"><h3>Field dressings</h3><small>Restore 4 HP for 1 ration.</small>${g.team.map(h=>`<div class="fieldrow"><div class="line">${row(h)}${btn('dress:'+h.k,'Heal','mini',!h.hp||h.out||!g.stock||h.hp===h.max)}</div>${!h.out&&h.hp?progression(h):''}</div>`).join('')}</aside></div></main>`
}
function result(){
 const won=g.result==='won',end=g.page==='ending'
 return `<main class="wrap center"><div class="panel ending">${seal()}<div class="kicker">${end?'Chapter I complete':rooms[g.key][0]+' · Round '+g.round}</div>
 <h1>${end?'The first plate':won?'Room cleared':'The chairs fall silent'}</h1>
 <p>${end?'You set the brass plate against the west window. By moonlight, its lines resolve into a map of the university. The Rector’s chamber is your office. Beneath your desk, a stair descends into the infirmary.':g.study?'Field study complete. Your campaign is unchanged.':won?reward(g.key):'No scholar returned. The university will remember them.'}</p>
 ${end?'':`<div class="summary">${g.team.map(h=>{
  const gain=g.gains?.find(t=>t.k===h.k)
  return '<div>'+row(h)+(gain?'<div class="earned">'+(gain.promoted?ranks[gain.level]+' · '+['','New techniques','Mastery available','All slots open'][gain.level]:'')+' +1 XP</div>':'')+'</div>'
 }).join('')}</div>`}
 <div class="actions">${g.spar?btn('spar:'+g.spar,'Retry','gold')+btn('arena','Practice encounters')+btn('menu','Title screen'):g.study?btn(g.lesson==='disk'?'disk':'study','Try again','gold')+btn(g.lesson==='disk'?'study':'disk',g.lesson==='disk'?'Triangle path':'Compass path')+btn('menu','Title screen'):end?btn('university','Visit university','gold'):btn('next',won&&g.key!=='boss'?'Continue descent':'Return to university','gold')+btn('log','Read log')}</div></div></main>`
}

function reset(k){selected=k??(g.page==='battle'?free(g)[0]?.k:g.team&&living(g)[0]?.k)??0;draft=[];mode='';targets=[]}
function plan(v=copy(g)){
 for(let [s,t] of draft)E.act(v,selected,s,t)
 return v
}
const moved=()=>draft.some(([s])=>s==='Move'||s==='Passage'&&g.team[selected].alt)
const used=()=>draft.some(([s])=>!['Move','Bond'].includes(s))
function points(v){
 let h=v.team[selected]
 if(v.page==='deploy')return pts.filter(p=>x(p)<3&&!at(v,p))
 if(!foes(v).length)return []
 return legal(v,h,mode||'Move',targets,moved())
}
function glyphs(i){
 if(!i.special)return ''
 let paths=i.links.map(([a,b])=>`<path d="M${point(a).join(' ')} L${point(b).join(' ')}" stroke="${i.axis?'#6be1c9':'#ff7964'}" stroke-width="5"/>`).join('')
 if(i.axis){
  const [ax,n]=i.axis
  paths+=`<path d="${ax==='x'?'M'+(100*n-50)+' 0V700':'M0 '+(750-100*n)+'H900'}" stroke="#ffd68b" stroke-dasharray="16 7" stroke-width="5"/>`
 }
 if(i.circle){
  const [p,radii]=i.circle,[cx,cy]=point(p)
  paths+=radii.map(r=>`<circle cx="${cx}" cy="${cy}" r="${r*100}" fill="none" stroke="#ff9475" stroke-dasharray="12 6" stroke-width="4"/>`).join('')
 }
 return paths
}
function board(v,preview){
 const available=points(v),deploy=v.page==='deploy',h=v.team[selected],intents=deploy?[]:foes(v).map(e=>intent(v,e))
 const threats=intents.flatMap(i=>i.cells),marks=Object.assign({},...intents.map(i=>i.marks))
 let under=`<svg class="geometry" viewBox="0 0 900 700"><defs><pattern id="grid" width="100" height="100" patternUnits="userSpaceOnUse"><path d="M0 50H100M50 0V100" stroke="#63858462" stroke-width="2"/></pattern></defs><rect x="50" y="50" width="800" height="600" fill="url(#grid)" stroke="#63858462" stroke-width="2"/>
 ${intents.map(glyphs).join('')}
 ${intents.map(i=>!i.special&&i.cells.length>1&&!i.double&&i.plumb!==false?`<polyline points="${i.cells.map(p=>point(p).join(',')).join(' ')}" fill="none" stroke="#ec645b" stroke-width="4" opacity=".8"/>`:'').join('')}
 ${outline(v.old,true)+outline(v.fresh)}</svg>`
 return `<div class="board">${under}${pts.map(p=>{
 let t=at(v,p),enemy=t?.art!=null,active=t===h,target=available.includes(p),threat=threats.includes(p),echo=v.old?.cells.includes(p),newmark=v.fresh?.cells.includes(p)
 let after=t&&[...preview.team,...preview.enemies].find(z=>z.id===t.id)
 let loss=after?t.hp-(after.out&&!t.out?0:after.hp):0
 let label=[coord(p),marks[p],t?.name,t?t.hp+' HP':'',target?mode||'Move':'',threat?'Enemy mark':'',echo?'Echo · 3':'',newmark?'Next echo':'',...(deploy?[]:intents.filter(i=>i.cells.includes(p)).map(i=>i.text)),loss?'Projected loss '+loss:''].filter(Boolean).join(' · ')
 return `<button data-a="cell:${p}" class="cell ${target?'legal':''} ${threat?'danger':''} ${echo?'echo':''} ${newmark?'newmark':''} ${targets.includes(p)?'vertex':''}" title="${label}" aria-label="${label}">
 ${marks[p]?`<span class="glyph ${t?'':'empty'}" data-v="${marks[p]}">${marks[p]}</span>`:''}
 ${x(p)===1?`<span class="axis y">${y(p)}</span>`:''}${y(p)===1?`<span class="axis x">${x(p)}</span>`:''}
 ${t?`<span class="token ${enemy?'enemy':''} ${active?'selected':''} ${t.done?'spent':''} ${body(t)?'fallen':''}">${portrait(t)}<small>${body(t)?'†':t.hp}</small></span>${loss&&forecast?`<span class="loss">−${loss}</span>`:''}`:'<i></i>'}</button>`
 }).join('')}</div>`
}
function scholar(h,after){
 let status=h.dead?'Dead':h.out?'Carried':body(h)?'Rescue by round '+h.until:[h.done?'Acted':'',h.guard?h.guard+' guard':'',h.b?'Bleed '+h.b+' (+'+h.g+')':'',h.vow?'Vow':'',h.response||'',h.riposte?'Counter':'',h.friend!=null&&g.bonds.some(b=>b[0]===h.id)?'Bond':''].filter(Boolean).join(' · ')
 let amount=h.out?0:h.hp-(after.out&&!h.out?0:after.hp)
 return btn('pick:'+h.k,`${portrait(h)}<div><div class="line"><strong>${h.name}</strong><span>${h.hp}/${h.max}</span></div><small>${roles[h.k]} ${amount>0&&forecast?'<em>−'+amount+'</em>':''}</small>${hp(h)+strain(h)}${status?`<small class="status">${status}</small>`:''}</div>`,'scholar '+(selected===h.k?'current':''),h.out||!h.hp||h.done)
}
function prompt(v){
 if(v.page==='deploy')return 'Place '+v.team[selected].name+' in either highlighted column or keep this formation.'
 if(!foes(v).length)return 'The last foe falls. Commit to resolve echoes and wounds.'
 if(mode==='Fulcrum')return targets.length?'Pick a lit pivot next to the foe. The second ring is the landing point.':'Choose a movable foe within 3. Rooted foes resist reflection.'
 if(mode==='Integral')return targets.length?'Select a foe within 4. The wound will be cleared.':'Choose a bleeding scholar within 3, including yourself.'
 if(mode==='Compass')return 'Select the opposite end of a diameter. The whole disk strikes and echoes.'
 if(mode==='Bisector')return 'Pick an ally. The line hits points equally distant from both of you.'
 if(mode==='Orbit')return 'Select a foe to turn 90° around it. Check the landing ring.'
 if(mode==='Ricochet')return 'Select a lit point on the wall to bounce a ray off it.'
 if(mode==='Determinant')return 'Select a foe. Sideways movement increases area and damage.'
 if(mode==='Diffusion')return 'Pick a center. The six healing points go to the greatest deficits within 2.'
 if(mode==='Balance')return 'Choose a companion. Up to 5 HP move toward the lower total.'
 if(mode==='Half-life')return 'Pick a foe. The first dose hits after the enemy acts.'
 if(mode==='Triangulate')return targets.length?'Select the final ally. Collinear points cannot form a triangle.':'Choose two highlighted allies. The Surveyor is the first vertex.'
 if(mode)return 'Choose a highlighted target for '+mode+'.'
 if(used()&&moved())return 'Review the result, then commit this activation.'
 if(used())return 'Choose a lit point to move, or commit now.'
 if(moved())return 'Choose a technique, or commit movement alone.'
 return 'Select a lit point to move or a technique to act first.'
}
function practiceHint(v){
 const m=v.team[3]
 if(g.round===2){
  if(g.lesson==='disk'){
   if(!g.team[2].done)return 'Ysra · Orbit the Cantor at (4,4). Commit without walking.'
   if(!g.team[0].done)return 'Elian · Use Compass on Ivo at (2,6) to catch the Cantor on the rim.'
   if(!g.team[3].done&&m.b)return 'Maud · Use Integral on herself, then on the Cantor. Spend the next three ticks.'
   if(!g.team[3].done)return 'Maud · Commit the attack. Save your movement.'
   if(!g.team[1].done)return 'Ivo · Walk to (3,6). Use Fulcrum on the Leech, then pivot at (4,5).'
  }
  if(!g.team[2].done)return 'Ysra · Thrust the Cantor at (4,4), then move to (8,4).'
  if(!g.team[0].done)return 'Elian · Triangulate with Ivo and Ysra.'
  if(!g.team[3].done)return 'Maud · Move to (1,3), then Clamp herself.'
  return 'Ivo · Vow on Ysra.'
 }
 if(v.old?.kind==='Compass'&&v.old.cells.includes(53)){
  if(!g.team[0].done)return 'Elian · Move to (1,2) to leave the disk. Commit.'
  if(!g.team[1].done)return 'Ivo · Use Partition for 2 guard each, then commit. Maud will survive the echo.'
  return 'Ysra and Maud · Pass each remaining turn. The echo finishes the Leech.'
 }
 return v.old?'Move clear or guard against the echo. Watch the forecast before ending the round.':'Use the forecast to find a safe finish.'
}
function practicePanel(v){
 if(v.spar)return v.page==='deploy'?`<div class="tip"><b>Choose masteries</b><div class="mentor">${v.team.map(h=>btn('training:'+h.k,h.name+' · '+(h.path||'Choose'),'mini')).join('')}</div></div>`:''
 const disk=g.lesson==='disk'
 const alternative=draft.find(([s])=>techniques[s]&&(!disk||!['Orbit','Compass','Integral','Fulcrum','Partition'].includes(s)))
 const free=g.experiment||alternative||(techniques[mode]&&!disk)
 return `<div class="tip"><b>${free?'Free study':disk?'Compass path':'Triangle path'}</b><p>${free?'All twelve techniques are ready. Try a new formation or open the Field book for the math.':practiceHint(v)}</p>
 ${btn(disk?'study':'disk',disk?'Restart · Triangle':'Restart · Compass','mini')}</div>`
}


function battle(){
 const v=plan(),h=v.team[selected],deploy=v.page==='deploy',preview=copy(v)
 if(!deploy)E.resolve(preview)
 let o=E.options(v,h),team=v.team.map((t,i)=>scholar(t,preview.team[i])).join('')
 let enemies=foes(v).map(e=>`<div class="intent">${portrait(e)}<div><div class="line"><strong>${e.name}${v.key==='ward'&&e.name==='Leech'?' '+coord(e.p):''}</strong><small>${e.hp} HP</small></div>${hp(e)}<small>${deploy?'At '+coord(e.p):intent(v,e).text}</small>${e.guard?' · '+e.guard+' guard':''}${e.decay?'<small> · Dose '+e.decay+'</small>':''}${e.seals?'<small>'+e.seals+' seals</small>':''}</div></div>`).join('')
 let skills=o.map(([s,d])=>btn('skill:'+s,`<strong>${s}</strong><small>${d}</small>`,(mode===s?'active ':'')+(techniques[s]?'mathskill':''),!foes(v).length||(used()&&s!=='Bond')||!legal(v,h,s,[],moved()).length)).join('')
 return `<main class="combat">
 <div class="battlehead"><div><div class="kicker">${deploy?'Formation':g.study?'Field study':'The Ruined Academy'} · ${levels[g.level][0]} ${g.chart?'· '+g.chart:''}</div><h2>${rooms[g.key][0]}</h2></div>
 <div class="round">${deploy?'Deploy':'Round '+v.round}</div>
 <div class="actions">${g.study?btn(g.spar?'spar:'+g.spar:g.lesson==='disk'?'disk':'study','Restart','mini')+btn('menu','Exit','mini'):btn(deploy?'backmap':'retreat',deploy?'Back':'Withdraw','mini')}${!deploy?btn('pass','End round','mini'):''}</div></div>
 <div class="arena"><aside><div class="kicker">Scholars</div>${team}</aside>
 <section class="middle">${board(v,preview)}<div class="legend">${deploy?'':v.key==='mirror'?'<span class="brass">◇ Pair here</span>':v.key==='choir'?'<span class="brass">Aim for sum 0</span>':v.enemies.some(e=>e.name==='Binder')?'<span class="brass">◆ Anchor</span>':''}<span>○ Move</span><span class="red">▧ Intent</span><span class="brass">${v.old?'◎ Echo now':'◌ Echo next'}</span></div></section>
 <aside><div class="kicker">Enemy intent</div>${enemies||'<p>All foes down</p>'}
 ${foes(v).some(e=>codex[e.name])?btn('rules',icon('book')+'Enemy rules','mini rules'):''}
 ${!deploy&&foes(v).length&&trials.includes(v.key)?`<div class="tip"><b>${v.enemies[0].intent.low?'Phase II':'Phase I'}</b><p>${v.key==='choir'?(v.enemies[0].intent.low?'Pair +1 with −1. Avoid 0 when balanced.':'Sum to zero to deal 7 through guard.'):(living(v).length===1?'Take the axis to return 4.':'Pair across the gold line to return 4 per pair.')}</p></div>`:''}
 ${v.level===2&&v.round>=4?'<p class="red">Ordeal · +1 strain and enemy guard at reveal</p>':''}
 ${g.study?practicePanel(v):''}
 ${v.old?`<div class="tip brass">The double line rings for 3 this round.${v.fresh?' The dashed shape rings next round.':''}</div>`:v.fresh?'<div class="tip brass">The dashed outline rings next round.</div>':''}
 ${deploy?`<p>${rooms[g.key][4]}</p>`:`<div class="forecast">${btn('forecast',icon('eye')+'Forecast','mini '+(forecast?'active':''))}${forecast?`<small>If the round ends now</small><p>${living(v).map(t=>{let u=preview.team[t.k];return (t.hp!==u.hp||u.out||u.p!==t.p||u.strain!==t.strain)?t.name+' · '+(u.out||!u.hp?'Falls':u.hp+' HP'+(u.p!==t.p?' at '+coord(u.p):'')+(u.strain!==t.strain?' · '+u.strain+' strain':'')):''}).filter(Boolean).join('<br>')||'No projected losses.'}</p>`:''}</div>`}
 </aside></div>
 <section class="controls"><div class="line"><strong>${h.name} · ${roles[h.k]}</strong><span class="instruction" aria-live="polite">${prompt(v)}</span>${btn('undo','Undo','mini',deploy||!draft.length&&!mode)}</div>
 <div class="skillbar">${deploy?'<p>Choose a scholar, then an empty lit point. All four can act in any order.</p>':skills}
 ${btn(deploy?'reveal':'commit',deploy?'Begin battle':draft.length?'Commit':'Pass turn','gold',!!mode)}</div>
 ${!deploy?`<small class="latest">${v.log.slice(0,2).join('  /  ')}</small>`:''}</section></main>`
}
function draw(){
 document.body.className=[menu?'opening':'',prefs.motion?'':'still',prefs.large?'large':'',prefs.flash?'':'noflash'].join(' ')
 app.innerHTML=menu?title():top()+({hall,map:mapPage,battle,deploy:battle,result,ending:result}[g.page]())
 if(!menu&&g.prompts?.length&&!modal.open)show('strain')
 if(!menu&&g.page==='battle'){
  for(const el of app.querySelectorAll('.mathskill')){
   const skill=el.dataset.a.slice(6)
   el.title=techniques[skill][1]+' '+techniques[skill][2]
  }
  let v=plan(),board=app.querySelector('.board'),geometry=board.querySelector('.geometry'),h=v.team[selected]
  const original=geometry.innerHTML
  for(let p of points(v)){
   const cell=board.querySelector('[data-a="cell:'+p+'"]')
   cell.onmouseenter=cell.onfocus=()=>{
    if(!E.constructs.includes(mode)&&!techniques[mode])return
    const {html,cells}=aim(v,h,mode,targets,p)
    geometry.innerHTML=original+html
    const hint=mathHint(v,h,mode,p,targets)
    if(hint)app.querySelector('.instruction').textContent=hint
    for(const e of foes(v))if(cells.includes(e.p))board.querySelector('[data-a="cell:'+e.p+'"]').classList.add('aimed')
   }
   cell.onmouseleave=cell.onblur=()=>{
    if(E.constructs.includes(mode)||techniques[mode]){app.querySelector('.instruction').textContent=prompt(v);geometry.innerHTML=original;board.querySelectorAll('.aimed').forEach(el=>el.classList.remove('aimed'))}
   }
  }
 }
}
function change(){save();reset();draw();if(g.page!=='battle'||innerWidth>850)window.scrollTo(0,0)}
function pick(k){
 if(!g.team[k].hp||g.team[k].out||g.team[k].done)return
 if(draft.length){flash('Commit or undo this activation first.');return}
 reset(k);draw()
}
function choose(p){
 let v=plan(),t=at(v,p)
 if(!points(v).includes(p)){
  if(t&&t.k!=null&&!mode)pick(t.k)
  else flash(t?(t.name+' · '+(t.art!=null&&v.page==='battle'?intent(v,t).text:t.hp+' HP')):'Choose a highlighted point.')
  return
 }
 if(g.page==='deploy'){g.team[selected].p=p;save();draw();return}
 if(E.two(mode)&&!targets.length){targets=[p];tone(330);draw();return}
 draft.push([mode||'Move',[...targets,p]])
 if(E.constructs.includes(mode)){tone(440);tone(660,.14,1)}else tone(260)
 mode='';targets=[];draw()
}
async function finish(skip=false){
 const v=copy(g),frames=capture(v),r=v.round
 if(!skip)plan(v)
 if(v.study&&!v.spar&&!skip){
  const route=v.lesson==='disk'
   ?[['Compass','Fulcrum','Orbit','Integral'],['Move','Partition',null,null]]
   :[['Triangulate','Vow','Thrust','Clamp'],['Move','Move','Move',null]]
  const expected=route[v.round-2]?.[selected]
  const technique=draft.find(([s])=>s!=='Move')?.[0]||draft[0]?.[0]
  if((technique||null)!==(expected||null))v.experiment=true
 }
 const discovery=!g.journal.edge&&v.journal.edge
 if(skip||!draft.length)v.stats.passes++
 E.commit(v,skip?null:selected)
 E.record(v,null)
 g=v
 save()
 try{await animate(frames,portrait,tone,prefs)}finally{reset();draw()}
 if(r!==g.round&&!g.result)flash('Round '+g.round+' · '+g.log.slice(1,3).join('  /  '))
 if(g.result==='won')[330,392,494,660].forEach((f,i)=>tone(f,i*.13,1))
 if(discovery&&!g.result)flash('Field note recorded · An edge counts')
 if(g.page!=='battle')window.scrollTo(0,0)
}

function book(){
 return `<h2>Field book</h2><p>Bring a folio back to the university, bind it, then return to the brass door. Defeat the Rector and bring his plate home.</p>
 ${bestiary()}
 <details><summary>Difficulty and trials</summary><p>Choose a difficulty at the university. On all settings, foes gain 1 HP in the lower halls and 2 in the archive. Defeat either optional boss at the brass door for two folios. The other trial closes until your next descent.</p>${levels.map(([n,d])=>`<p><b>${n}</b> · ${d}</p>`).join('')}</details>
 <details open><summary>Playing a round</summary><p>Activate each standing scholar once, in any order. Move up to two orthogonal steps and use one technique in either order. Select lit circles to move. Choose a technique and then a highlighted target. Disabled techniques have no legal target or are spent. Technique range uses straight-line distance.</p>
 <p>Commit to lock an activation. Pass turn skips one scholar. End round skips all remaining scholars. The old echo rings, surviving foes act from top to bottom, then wounds tick even if the last enemy died.</p>
 <p>Ivory rings identify allies, red diamonds identify enemies. Striped marks are danger. Read the intent panel to distinguish a fixed attack from a tether that follows you. The small bars beneath HP track strain. At six, choose a response.</p></details>
 <details><summary>Field study · Two ways to win</summary><p>Practice starts on the Triangle path. Restart with Compass to try Orbit, Compass, Integral, Fulcrum and Partition together. Select scholars in the order shown in the hints. Use Commit after each scholar. All twelve new techniques are available in either lesson.</p></details>
 <details><summary>Constructions and echoes</summary><p>Triangulate selects the Surveyor and two friends. Sightline joins the Surveyor to a friend. The first strike only hits enemies. One construction per round. The dashed outline stays behind. Next round its double line rings for 3 against everyone inside or on an edge. Move clear, Brace, or push an enemy in.</p><p>Guard absorbs up to 6 damage and expires after the round. Bleeding ignores guard. Vow redirects a direct hit, including a bite, before guard applies.</p></details>
 <details><summary>Rescue, recovery and retreat</summary><p>Reach an orthogonally adjacent fallen ally by the end of the following round. Carry costs a technique and one ration. Victory rescues for free. A rescued scholar suffers Fracture (−3 maximum HP) and must rest or visit the Infirmary. On the next trip together a rescuer and patient share one free Bond swap within 3.</p><p>At cleared exits you can return safely. Withdrawing during combat sacrifices cargo. A wipe permanently kills the entire expedition. Resting reserves heal completely. Travelers regain 4 HP and lose 1 strain at home. Clear two rooms in a trip to earn a field mark.</p></details>
 <details><summary>The Rector of Measures</summary><p>Each seal reduces incoming damage by 1. Echoes remove a seal before damage. On odd rounds, align the named pair through the Rector to shatter a seal and deal 4. The line tracks until your party finishes acting. At half health or below a perpendicular line joins it. On even rounds stay within 2 of a friend to survive Census. Every fourth round adds strain. Starting round 7 everyone gains strain on reveal.</p></details>
 <details><summary>Field notes · An edge counts</summary><div id="lab"></div></details>
 <details><summary>Field notes · An accelerating wound</summary><div id="wound"></div></details>
 ${schoolBook()}<details><summary>Keyboard controls</summary><p>1–4 select a scholar. Arrow keys focus the board. Enter chooses the focused point or button. Escape undoes one choice. Space toggles the forecast. Tab moves between controls.</p></details>`
}
function lab(reset=false){
 const a=(menu?saved:g)?.journal?.edge,el=document.querySelector('#lab')
 if(!el)return
 if(reset)record=a?.v[2]||48
 let v=[...(a?.v||[22,62,48])];v[2]=record
 const p=a?.p||55,z=E.signs(v,p),inc=E.footprint(v).includes(p)
 el.innerHTML=`<p>${a?'Week '+a.week+' · '+a.name:'Study · the Leech'} at ${coord(p)}. Choose a point to move the third corner. Compare (6,4) and (8,4) in the study.</p>
 <svg id="model" viewBox="0 0 900 700">${outline({v})}${pts.map(q=>`<circle data-a="lab:${q}" cx="${point(q)[0]}" cy="${point(q)[1]}" r="${q===p||v.includes(q)?29:14}" fill="${q===p?'#ff846c':v.includes(q)?'#ffdb90':'#6a928d'}"/>`).join('')}</svg>
 <p>${coord(record)} · ${!E.cross(...v)?'Zero area':inc?'Hit':'Miss'} · Signed double areas: ${z.join(', ')}. In a nondegenerate triangle, three matching signs include the point. Zero means it lies on an edge line. Graphics software uses this test to decide which pixels to fill.</p>`
}
function wound(reset=false){
 const a=(menu?saved:g)?.journal?.bleed,el=document.querySelector('#wound')
 if(!el)return
 if(reset)el.innerHTML=`<p>${a?'Week '+a.week+' · '+a.name:'Field study'} · ${a?.hp||10} HP. Each tick subtracts the current rate, then adds growth to the rate, capped at 8.</p><label>Rate <input id="rate" type="range" min="0" max="8" value="${a?.b??2}"></label><label>Growth <input id="growth" type="range" min="0" max="2" value="${a?.g??1}"></label><p id="ticks"></p><p>Before the cap, n ticks cost n × rate + growth × n(n−1)/2. Clamp clears the progression. Suture buys time.</p>`
 let b=+document.querySelector('#rate').value,j=+document.querySelector('#growth').value,h=a?.hp||10
 document.querySelector('#ticks').textContent='Rate '+b+' · growth '+j+' · HP after each tick: '+[0,1,2,3,4].map(i=>Math.max(0,h-=Math.min(8,b+j*i))).join(' / ')
}
function show(id,n){
 overlay=id
 let content=''
 if(id==='book')content=book()
 if(id==='arena')content=arena()
 if(id==='rules')content='<h2>Enemy rules</h2>'+g.enemies.filter(e=>codex[e.name]).map(e=>`<article class="entry">${portrait(e)}<div><strong>${e.name}</strong><p>${codex[e.name]}</p></div></article>`).join('')
 if(id==='training')content=training((g.team||party(g))[n])
 modal.classList.toggle('trainingview',id==='training')
 if(id==='log')content='<h2>Expedition log</h2>'+g.log.map(m=>'<p>'+m+'</p>').join('')
 if(id==='settings')content=`<h2>Settings</h2>${Object.entries({music:'Music',sound:'Effects',motion:'Motion',flash:'Pulses',large:'Large text'}).map(([k,label])=>`<div class="line">${label}${btn('option:'+k,prefs[k]?'On':'Off','mini '+(prefs[k]?'active':''))}</div>`).join('')}<p>${blocked?'Saving is unavailable in this browser.':'Progress saves in this browser after each commitment.'}</p>${saved?btn('erase','New campaign','red'):''}`
 if(id==='erase')content='<h2>Start over?</h2><p>This replaces your local campaign, including its roster and memorial.</p>'+btn('new','Replace campaign','gold')
 if(id==='pass')content='<h2>End the round?</h2><p>Skip all remaining activations and discard any uncommitted plans.</p>'+btn('confirmPass','Resolve round','gold')
 if(id==='retreat')content=`<h2>Withdraw?</h2><p>${g.stock?'Spend a ration and keep '+Math.floor(g.loot/2)+' silver and '+Math.floor(g.papers/2)+' folios.':'Leave all silver and folios behind.'} Fallen scholars without an adjacent standing companion will die. Uncommitted plans are discarded.</p>${btn('flee','Withdraw','gold')}`
 if(id==='swap')content=`<h2>${roles[n]}s</h2>${g.roster.filter(h=>h.k===n).map(h=>`<div class="line">${row(h)}${h.rest?btn('heal:'+h.id,'Treat · 3','mini',g.silver<3):btn('assign:'+h.id,g.picked[n]===h.id?'Selected':'Select','mini',g.picked[n]===h.id)}</div>`).join('')}${btn('hire:'+n,'Recruit · 2 silver','',g.roster.filter(h=>!h.rest).length>=8||g.silver<2)}`
 if(id==='ossuary')content='<h2>Who opens the tomb?</h2>'+living(g).map(h=>btn('open:'+h.k,h.name+' · '+h.strain+' strain','choice')).join('')
 if(id==='strain'){
  let h=living(g).find(t=>t.id===g.prompts[0])
  content=`<h2>${h.name} breaks</h2><p>Strain has reached 6. Choose a response until the expedition ends.</p>
  ${btn('detach','Detachment · one extra step, half healing from others','choice')}
  <p>Fixation grants 2 guard at reveal within 2 of a companion. Otherwise move just one step.</p>
  ${living(g).filter(t=>t!==h).map(t=>btn('fix:'+t.id,'Fixate on '+t.name,'choice')).join('')}`
 }
 modal.innerHTML=(id==='strain'?'':tool('close','close','Close'))+content
 if(!modal.open){modal.showModal();modal.scrollTop=0}
 if(id==='book'){lab(true);wound(true)}
}
function close(){modal.close();overlay=''}
function click(a){
 let [s,b,i]=a.split(':'),n=Number(b)
 if(busy()){if(s==='skip')cancelFx();return}
 if(s==='rules'||s==='arena')return show(s)
 if(s==='pace'){practiceLevel=n;return show('arena')}
 if(s==='spar'){
  const paths=!menu&&g?.spar===b?g.team.map(h=>h.path):[]
  close();menu=false;g=E.spar(b,practiceLevel)
  paths.forEach((path,k)=>g.team[k].path=path)
  change();return
 }
 if(s==='training')return show('training',n)
 if(['equip','specialize'].includes(s)){
  const h=(g.team||party(g))[n]
  if(s==='equip')equip(h,+i)
  else specialize(h,+i)
  save();draw();show('training',n);return
 }
 if(['book','settings','log','erase','swap','retreat','pass','ossuary'].includes(s))return show(s,n)
 if(s==='close')return close()
 if(s==='option'||s==='toggleSound'){
  let k=b||'sound';prefs[k]=!prefs[k];try{localStorage.setItem('manifold.options',JSON.stringify(prefs))}catch{}
  sound();draw();if(b)show('settings');return
 }
 if(s==='lab') {record=n;lab();return}
 if(s==='menu'){note.classList.remove('show');note.textContent='';menu=true;draw();window.scrollTo(0,0);return}
 if(s==='resume'||s==='new'||s==='study'||s==='disk'){
  close();menu=false;g=s==='resume'?copy(saved):s==='new'?E.fresh():E.study()
  if(s==='disk')g.lesson='disk'
  tab='Roster';change();if(g.study)pick(2);return
 }
 if(s==='pick')return pick(n)
 if(s==='cell'){focusPoint=n;return choose(n)}
 if(s==='undo'){
  if(targets.length)targets.pop()
  else if(mode)mode=''
  else draft.pop()
  return draw()
 }
 if(s==='skill'){
  mode=mode===b?'':b;targets=[]
  if(['Shelter','Riposte','Brace','Voronoi','Partition'].includes(mode))return choose(plan().team[selected].p)
  return draw()
 }
 if(s==='forecast'){forecast=!forecast;return draw()}
 if(s==='commit')return finish()
 if(s==='confirmPass'){close();return finish(true)}
 close()
 const h=g.roster.find(t=>t.id===n)
 switch(s){
 case 'level':g.level=n;break
 case 'tab':tab=b;break
 case 'assign':g.picked[h.k]=h.id;break
 case 'hire':g.silver-=2;g.picked[n]=E.recruit(g,n).id;break
 case 'heal':g.silver-=h.fracture?3:2;h.fracture=h.rest=false;h.max=E.max[h.k];h.hp=Math.min(h.max,h.hp+6);break
 case 'calm':g.silver-=2;h.strain=0;break
 case 'variant':party(g)[n].alt=!party(g)[n].alt;break
 case 'bind':g.bound=true;g.chart='Long Hall';g.folios--;tab='Library';break
 case 'chart':g.chart=['Long Hall','Close Hall'][n];break
 case 'learn':g.learned.push(n);g.folios--;break
 case 'depart':E.depart(g);break
 case 'door':E.enter(g,b);break
 case 'backmap':g.page='map';break
 case 'reveal':E.reveal(g);break
 case 'dress':g.stock--;g.team[n].hp=Math.min(g.team[n].max,g.team[n].hp+4);break
 case 'camp':g.stock--;living(g).forEach(t=>{t.hp=Math.min(t.max,t.hp+3);if(!t.response)t.strain=Math.max(0,t.strain-1)});g.stage++;break
 case 'walk':g.stage++;break
 case 'open':g.loot+=3;E.stricken(g,g.team[n],2);g.stage++;break
 case 'fix':case 'detach':{
  let t=g.team.find(u=>u.id===g.prompts.shift());t.response=s==='fix'?'Fixation':'Detachment';t.fix=n;break}
 case 'next':if(E.onward(g))break
 case 'home':E.returnHome(g);tab='Roster';break
 case 'flee':E.retreat(g);tab='Roster';break
 case 'university':g.page='hall';break
 }
 change()
}
document.addEventListener('click',e=>{
 let t=e.target.closest('[data-a]')
 if(!t||t.disabled)return
 sound();click(t.dataset.a)
})
modal.addEventListener('cancel',e=>{if(overlay==='strain')e.preventDefault()})
modal.oninput=()=>wound()
modal.onpointermove=e=>{if(e.buttons&&e.target.closest('#model')&&e.target.dataset.a?.startsWith('lab:'))click(e.target.dataset.a)}
document.addEventListener('keydown',e=>{
 if(busy()){if(['Escape',' '].includes(e.key)){e.preventDefault();cancelFx()}return}
 if(menu||modal.open||!['battle','deploy'].includes(g.page))return
 if(e.key==='Escape')click('undo')
 if(/^[1-4]$/.test(e.key))pick(Number(e.key)-1)
 if(e.key===' '){e.preventDefault();click('forecast')}
 const d={ArrowUp:10,ArrowDown:-10,ArrowLeft:-1,ArrowRight:1}[e.key]
 if(d){
  e.preventDefault()
  let p=Number(document.activeElement?.dataset.a?.split(':')[1])||focusPoint
  if(pts.includes(p+d))focusPoint=p+d
  document.querySelector('[data-a="cell:'+focusPoint+'"]')?.focus()
 }
})
draw()
