const $=id=>document.getElementById(id)
const game=$('game'),modal=$('modal')
let chosen=[],op='',busy=false,toastTimer,audio,undo=null,viewList=[],saved=true,slot=0
const suits=['sword','shield','fire'],suitnames=['Sword','Shield','Flame']
// One stream per UTC day, so everyone gets the same climb without a server.
const dayKey=()=>new Date().toISOString().slice(0,10)
const dailySeed=()=>seedOf('sequencebreaker/'+dayKey())
const gradeSummary=t=>[['Numbers',0],['Δ Transform',1],['Index',2],['Atlas',2]].map(([x,need])=>(t>=need?'✓ ':'· ')+x).join('  ')
function save(){
 // A run still choosing its scholar has nothing in it, so its save stays empty.
 let open=!onStart&&!state.planning
 try{
  localStorage.setItem(OPTION_KEY,JSON.stringify(optionsOf(meta)))
  if(open)localStorage.setItem(saveKey(slot),JSON.stringify({state,meta,at:Date.now()}))
 }catch{saved=false;if(open)held[slot]={state,meta}}
}
function blankRun(){meta={...blankMeta(),...readOptions()};newGame(false,'',null,7,'normal',true);migrate()}
function openStart(){
 save();close();score.leave();resetSelection()
 onStart=true;blankRun();render()
}
function openSlot(n){
 let data=readSave(n)
 try{
  blankRun()
  if(data?.state){state=data.state;meta={...data.meta,...readOptions()};migrate()}
  slot=n;onStart=false;pendingLevel=state.journey?.mode||'normal'
  pendingTier=1;pendingSeed=0;pendingLesson=null;pendingAsc=0;pendingJob=1
  close();resetSelection();score.fresh();render()
 }catch(e){
  console.error(e);onStart=true;blankRun();render();return toast('That save could not be opened.')
 }
 if(state.mode==='battle'&&state.job==null){if(state.journey&&!state.castsMade)planRun();else school()}
}
function start(){
 return startScreen({name:'Sequencebreaker',lead:'A card game about integer sequences',attr:'data-cmd',
  saves:range(SAVES,i=>saveRow(i-1)),settings:'settings',guide:'manual:0',
  warning:saved?'':'This browser is not storing progress. Keep this tab open.'})
}
function confirmWipe(n){
 let row=saveRow(n)
 popup('Erase save '+(n+1)+'?','<p>'+[row.title,row.detail].filter(Boolean).join(' · ')+'</p><p>This also erases its wins, unlocks and records.</p><div class="choices">'+btn('close','Cancel','basic')+btn('burn:'+n,'Erase','primary')+'</div>')
}
function sfx(notes,d=.11,type='sine'){
 if(!meta.sound||meta.effects===false)return
 try{
  audio??=new AudioContext()
  audio.resume()
  notes.forEach((freq,i)=>{
   let o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime+i*d*.56
   o.type=type;o.frequency.value=freq;g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(.073,t+.008);g.gain.exponentialRampToValueAtTime(.001,t+d)
   o.connect(g);g.connect(audio.destination);o.start(t);o.stop(t+d+.01)
  })
 }catch{}
}
function toast(str,ms=2500){let el=$('toast');el.innerHTML=str;el.className='show';clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.className='',ms)}
function btn(cmd,label,cl='',title='',disabled=false){return `<button class="${cl}" data-cmd="${cmd}" ${title?'aria-label="'+title+'" title="'+title+'"':''} ${disabled?'disabled':''}>${label}</button>`}
function head(){
 let s=state
 return `<header><div class="left">${btn('start',icon('logo')+'Sequencebreaker','title','Saved games')}<span class="gold" title="Gold to spend between battles">${icon('coin')} ${s.gold}</span></div>
 ${btn('map','<span>'+(s.journey?'<span class="levelname">'+levelName()+' · </span>':s.hard?'Hard · ':'')+'Floor '+s.floor+' <em>/ '+finalFloor()+'</em></span><div class="track">'+range(finalFloor(),i=>'<i class="'+(i===s.floor?'current':i<s.floor?'done':'')+'">'+(i===finalFloor()?icon('crown'):'')+'</i>').join('')+'</div>','progress','View route')}
 <nav>${canLink()?btn('atlas',icon('map')+'<span>Atlas</span>','codex atlasnav','Link atlas'):''}${btn('codex',icon('book')+'<span>Codex</span>','codex','Sequence codex and rules')}${btn('deck',icon('deck'),'navicon','Deck and relics')}${btn('sound',icon(meta.sound?'sound':'mute'),'navicon',meta.sound?'Mute sound':'Enable sound')}${btn('settings',icon('settings'),'navicon','Settings')}</nav></header>`
}
function fighter(enemy){
 let s=state,f=enemy?s.foe:0,name=enemy?(s.elite?'Elite ':'')+foes[f][0]:heroName(),hp=enemy?s.life:s.hp,max=enemy?s.full:s.max,block=enemy?s.armor:s.block
 return `<div class="unit ${enemy?'enemy':'hero'} f${f} ${!enemy&&s.job!=null?'art'+s.job:''}" id="${enemy?'enemy':'hero'}">
 ${enemy?btn('enemy',icon('sword')+'<b>'+intent()+'</b> Attack','intent','Enemy intent and attack pattern'):''}
 <div class="shadow"></div><div class="body"><div class="sprite"></div></div>
 <div class="stats"><div class="name">${enemy?name:btn('scholar',name+(s.job==null?' · Choose':' ⌄'),'heroName','Choose or inspect your scholar')} ${block?'<b>'+icon('shield')+block+'</b>':''}</div>
 <div class="health"><div style="width:${hp*100/max}%"></div>${icon('heart')}<strong>${hp} / ${max}</strong></div></div>
 </div>`
}
const motes=range(23,i=>`<i style="left:${(i*73)%99}%;top:${25+(i*17)%63}%;animation-delay:-${i*.44}s"></i>`).join('')
function scene(){
 let s=state
 return `<section class="scene floor${s.floor} ${s.stages===7?'region'+chapter(s.floor):''}" ><div class="land"></div><div class="motes">${motes}</div>
 ${fighter(false)}${fighter(true)}${tell()}${effectStatus()}${s.stages===7?btn('map',zone(s.floor),'zone',terrain[chapter(s.floor)]||'View route'):''}
 ${s.relics.length?btn('deck',s.relics.map(r=>icon(relics[r][1])).join(''),'relicbar','Equipped relics'):''}</section>`
}
function bonus(c){return ['+'+(c.p+(has('edge')?2:0))+' damage','+'+(c.p+(has('mirror')?2:0))+' block','+'+(c.p+(has('flame')?2:0))+' damage, +'+(c.p+(has('flame')?1:0))+' block'][c.k]}
function indexCard(c,i,pos){
 let n=nAt(state.lens,c.j),val=pretty(c.v),explain='Rank '+c.rank+' · a('+n+') = '+val+' · '+bonus(c)
 return `<button class="card indexcard k${c.k} ${chosen.includes(c.id)?'picked':''}" data-cmd="card:${c.id}" style="--pos:${pos};--h:${pos**2};--digits:${Math.min(.46,1.42/val.length)}" aria-label="${explain}" aria-pressed="${chosen.includes(c.id)}" title="${explain}" ${state.casts?'':'disabled'}>
 <span class="paper"><span class="corner">${c.rank}</span><span class="indexnum">n=${n}</span><span class="indexvalue ${val.length>6?'long':''}"> ${val.length>6?val.replace(/,(?=\d{3},\d{3}$)/,',<wbr>'):val}</span><span class="indexsuit">${icon(suits[c.k])}${c.p>1?'+'+c.p:''}</span>${c.base!==c.rank?'<span class="moved">◆</span>':''}</span></button>`
}
function card(c,i){
 let pos=i-(state.hand.length-1)/2
 if(indexed())return indexCard(c,i,pos)
 return `<button class="card k${c.k} ${chosen.includes(c.id)?'picked':''}" data-cmd="card:${c.id}" style="--pos:${pos};--h:${pos**2}" aria-label="${c.v} ${suitnames[c.k]}, ${bonus(c)}" aria-pressed="${chosen.includes(c.id)}" title="${suitnames[c.k]} · ${bonus(c)}${c.base!==c.v?' · Originally '+c.base:''}" ${state.casts?'':'disabled'}>
 <span class="paper"><span class="corner">${c.v}</span><span class="corner inverted">${c.v}</span><span class="symbol"><strong>${c.v}</strong>${icon(suits[c.k])}</span>${c.p>1?'<span class="up">+'+c.p+'</span>':''}${c.base!==c.v?'<small>'+c.base+'↗</small>':''}</span></button>`
}
function pile(isDraw){
 let n=(isDraw?state.pile:state.used).length
 return btn(isDraw?'draw':'discard','<div class="back '+(!n?'empty':'')+'">'+(n?icon('logo'):icon('deck'))+'</div><span>'+(isDraw?'Draw':'Discard')+' <b>'+n+'</b></span>','stack',isDraw?'View draw pile':'View discard pile')
}
function amounts(m){
 return '<span class="amount dmg">'+icon('sword')+m.dmg+'</span><span class="amount def">'+icon('shield')+m.block+'</span>'
}
const selected=()=>visibleHand().filter(c=>chosen.includes(c.id))
const names=m=>m.hits.map(i=>seqs[i][0]).join(' + ')
function panel(){
 let s=state,m=match(selected()),ready=s.casts>0&&s.hand.length>=2
 let note=op?'Pick a card to '+(op==='shift'?'increase by 1':'double') : !ready?'End your turn to draw a new hand':m?'<b>'+names(m)+'</b>'+amounts(m)+btn('why','Why?','why'):chosen.length>1?(indexed()?'Find consecutive terms':matches(selected().map(c=>c.v)).size?'Unequipped match':'No match')+btn('why','Why?','why'):chosen.length?'Pick another card or use an operator':(indexed()?'Pick consecutive terms · 3+ for effects':s.focus!=null?'Trial · '+seqs[s.focus][0]:'Select 2+ cards to form a sequence')+btn('study',icon('book')+' Study','why')
 return `<div class="board"><div class="toolbar"><div class="energy" title="Casts remaining this turn">${range(cap(),i=>'<span class="'+(i>s.casts?'spent':'')+'">'+icon('gem')+'</span>').join('')}<span>${s.casts} / ${s.startCasts||cap()} <em>Casts</em></span></div>
 <div class="note" aria-live="polite">${note}${chosen.length||op?btn('clear',icon('close'),'clear','Clear selection'):''}</div>
 ${btn('redraw',icon('redraw')+' <span>Redraw</span> <b>'+s.redraw+'</b>','redraw',chosen.length?'Replace selected cards':'Replace the remaining hand',!s.redraw||!s.hand.length||!s.casts)}</div>
 <div class="handrow">${pile(true)}<div class="hand ${s.hand.length>handSize()?'eight':''} ${op?'editing':''}">${visibleHand().map(card).join('')||'<span>Hand spent</span>'}</div>${pile(false)}</div>
 <div class="controls"><div class="ops">${canTransform()?btn('weave','<b>Δ</b><span>Transform</span> '+s.charges,'op weave','Transform cards · '+s.charges+' charges',!ready||!s.charges):''}${['shift','double'].map((k,i)=>btn(k,'<b>'+(i?'×2':'+1')+'</b><span>'+(i?'Double':'Shift')+'</span>'+(s[k]>1?' ×'+s[k]:''),'op '+(op===k?'active':''),(i?'Double':'Add 1 to')+' one card this turn. '+s[k]+' use(s) left.',!s[k]||!ready)).join('')}${undo?btn('undo',icon('redraw'),'undo','Undo last operator'):''}</div>
 ${btn('cast',icon('cast')+' Cast Sequence','primary castbtn','',!m||!ready||!!op)}
 <div class="end">${btn('hint',icon('bulb')+'<span>Hints</span>','hint','Show possible sequences',!ready)}${btn('end','End Turn','endbtn '+(!ready?'primary':''))}</div></div></div>`
}
// Rebuilding innerHTML drops focus to the body. Remember which control was
// focused and give it back afterwards, matched on its command rather than a
// node reference, since the node itself is replaced.
function keepFocus(redraw){
 let el=document.activeElement
 let key=el&&el!==document.body?el.dataset?.cmd||el.id||'':''
 redraw()
 if(!key)return
 let back=game.querySelector('[data-cmd="'+key+'"]')||document.getElementById(key)
 if(back&&!back.disabled)back.focus({preventScroll:true})
}
function swap(sel,html){let el=game.querySelector(sel);if(el)el.outerHTML=html}
function refreshHead(){let el=game.querySelector('header');if(el)el.outerHTML=head()}
function render(){
 save();score.sync()
 if(onStart){game.classList.remove('journey');game.innerHTML=start();return}
 game.classList.toggle('journey',!!state.journey&&state.mode==='battle')
 keepFocus(()=>{game.innerHTML=head()+scene()+goalBar()+lensBar()+panel()})
 if(state.mode!=='battle')stage()
}
function update(){
 keepFocus(()=>{
  swap('.taskbar',goalBar());swap('.tell',tell())
  swap('.lensbar',lensBar());swap('.board',panel())
 })
 save()
}
function resetSelection(){chosen=[];op='';undo=null}
function popup(title,html,sub='',locked=false){
 modal.innerHTML=`<div class="popup">${!locked?btn('close',icon('close'),'x','Close'):''}${sub?'<div class="eyebrow">'+sub+'</div>':''}<h2>${title}</h2>${html}</div>`
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
}
function close(){modal.close()}
function rules(){
 popup('How to play',`${state.journey?'<p>Open the goal bar to see a worked tip. The first goal you complete per fight gives 4 gold. A timed goal adds attack on its last turn if you miss it. Watch the damage forecast while selecting cards.</p>':''}${btn('manual:0','The Keeper’s Field Guide','basic full')}${canTransform()?'<p>Δ Transform can rescue a hand. Select cards, open Transform and check which new sequences they can make. For example, differences take 1, 4, 9, 16 to 3, 5, 7.</p>'+transformationGuide():''}${canLink()?linkGuide()+btn('indexhelp','Index mode & spell effects','link'):''}<p>Tap the enemy’s pattern to see its counter. The badge turns green when a valid selection answers it. You can cast even if it misses.</p><p>Select two or more <b>consecutive terms</b> in any order. Every matching row adds its effect. Longer runs hit harder. Try <b>2, 3, 5</b> for Fibonacci and Primes together.</p>
 <div class="legend">${suits.map((k,i)=>'<span>'+icon(k)+['+1 damage','+1 block','+1 both'][i]+'</span>').join('')}</div>
 <details><summary>Combat rules & controls</summary>
 <p>Each cast spends the selected cards. Unused cards go to discard at turn end. Block absorbs the enemy’s attack, then expires. Enemy armor absorbs damage first. Long battles increase enemy attack after turn 5.${state.journey?' Bosses wait until after turn 7.':''}</p>
 <p>Shift (+1) and Double (×2) each change one card for this hand only, before index conversion. Click a single card then the operator, or the operator first. Redraw replaces selected cards, or the whole remaining hand when none are selected. Each tool refreshes next turn.</p>
 <p>${grades[grade()][0]} · ${seqPool().length} sequences. Codex values are for three cards in Numbers mode before suit bonuses. At three cards each spell also activates its special effect. Burn hits before the enemy attacks and fades by one each turn. Reflection returns blocked damage. Bonus draws wait for space in your eight-card hand, including on later turns of this fight. Pairs give roughly a third of the listed effect. Each additional card after three adds another copy of the three-card effect, rounded after scaling. Only positive terms appear.</p>
 <p>Press 1–8 for cards, Enter to cast, T to transform, A for the atlas, H for hints, E to end the turn, and Esc to cancel.</p></details>
 <p>Cards can be selected in any order. The game checks the OEIS order, including repeats and backward jumps. It uses positive stretches only and stops at the end of the included terms. The first match in each sequence scores once.</p>
 <p>Open the Codex and pick a sequence to try. Switch freely until you cast it. Its effect applies once, then your next trial is available in the next battle.</p>
 ${btn('codex','Sequence Codex','basic full')}`,'Sequencebreaker')
}
function hints(){
 viewList=options().filter(m=>chosen.every(i=>m.ids.includes(i))).sort((a,b)=>Number(!!b.goal)-Number(!!a.goal))
 let str=chosen.length?'Showing casts that include your selection. '+btn('all','Show all','link'):'Pick a row to select its cards. You can still change them before casting.'
 popup('Available sequences','<p>'+str+'</p>'+(viewList.map((m,i)=>btn('pick:'+i,'<section><b>'+names(m)+'</b><div class="nums">'+(indexed()?seqs[state.lens][2].slice(handMatches(visibleHand().filter(c=>m.ids.includes(c.id))).get(state.lens)).slice(0,m.ids.length):m.nums).map(pretty).join(' · ')+'</div><small>'+fxText(m.fx)+'</small>'+(m.goal?'<small class="yes">✓ Floor goal</small>':'')+counterLine(m)+'</section><aside>'+amounts(m)+'</aside>','line')).join('')||'<p>No matches. Try Shift, Double, Redraw or changing modes.</p>'),'Turn '+state.turn+' · '+viewList.length+' matches')
}
function mini(c,cmd){
 let html=icon(suits[c.k])+'<b>'+c.v+'</b>'+(c.p>1?'<em>+'+c.p+'</em>':'')
 return cmd?btn(cmd+':'+c.id,html,'mini',bonus(c)):'<div class="mini" title="'+bonus(c)+'">'+html+'</div>'
}
function list(cards,cmd=''){return '<div class="minis">'+cards.slice().sort((a,b)=>a.v-b.v).map(c=>mini(c,cmd)).join('')+'</div>'}
function relic(id){let [name,key,desc]=relics[id];return icon(key)+'<section><b>'+name+'</b><small>'+desc+'</small></section>'}
function deck(k){
 let s=state,all=k==='deck',cards=all?s.deck:s.deck.filter(c=>(k==='draw'?s.pile:s.used).includes(c.id))
 popup(all?'Your deck':k==='draw'?'Draw pile':'Discard pile',(cards.length?list(cards):'<p>This pile is empty.</p>')+(all?'<h3>Relics</h3>'+(s.relics.map(r=>'<div class="line item">'+relic(r)+'</div>').join('')||'<p>Defeat a foe to draft your first relic.</p>'):'<p>Cards are shown in numerical order.</p>'),cards.length+' cards')
}
function settings(){
 if(onStart)return popup('Settings','<div class="choices">'+btn('toggle',icon(meta.sound?'sound':'mute')+' All sound '+(meta.sound?'on':'off'),'basic')+'</div><h3>Soundtrack</h3>'+score.controls()+btn('jukebox','♫ Music box · 10 themes','basic full'),'Shared by all three saves')
 popup('Settings',`<p>${saved?'Your run saves automatically in this browser.':'Storage unavailable. Keep this tab open to continue.'}</p>
 <div class="ledger"><b>${grades[grade()][0]}</b><span>${gradeSummary(grade())}</span></div>
 ${state.seed?'<div class="ledger"><b>Seed '+seedCode(state.seed)+'</b><span>'+(state.seed===dailySeed()?'Today\u2019s daily challenge':'Shared seed')+'</span></div>':''}${preparedNote()?'<div class="ledger"><b>Prepared this run</b><span>'+preparedNote()+'</span></div>':''}<div class="choices">${btn('journal','Field journal','basic')}${btn('scholar','Scholar','basic')}${btn('toggle',icon(meta.sound?'sound':'mute')+' All sound '+(meta.sound?'on':'off'),'basic')}${btn('codex',icon('book')+' Rules & codex','basic')}${btn('bestiary','Bestiary','basic')}${btn('restart','New run','basic')}${btn('start','Saved games','basic')}</div>${btn('manual:0','The Keeper’s Field Guide','basic full')}<h3>Soundtrack</h3>${score.controls()}${btn('jukebox','♫ Music box · 10 themes','basic full')}`,'Best floor '+meta.best+' · '+meta.wins+' victories')
}
function setup(){planRun()}
function stage(){
 let s=state
 if(s.mode==='reward'){
  let [r,p,c]=s.gifts
  popup('Choose a reward',`<p>${foes[s.foe][0]} defeated. You found <b>${s.earned} gold</b>.${s.bonus?' Elite relic gained · '+relics[s.bonus][0]+'.':''}</p>
  ${reviewFight()}${btn('gift:0',r.id?relic(r.id):icon('heart')+'<section><b>Vitality</b><small>Gain 8 max HP and heal 8 HP.</small></section>','line item')}
  ${p.type==='vitality'?btn('gift:1',icon('heart')+'<section><b>Vitality</b><small>Gain 8 max HP and heal 8 HP. You have learned every sequence open to you.</small></section>','line item'):''}
  ${[p.id,s.alt].filter(i=>i!=null).map((i,k)=>'<div class="draft">'+btn('gift:'+(k?4:1),icon('book')+'<section><b>Learn '+seqs[i][0]+'</b><small>'+joinTerms(seqs[i][2].slice(0,6))+' …</small><small>'+abilities[i][0]+' · '+abilities[i][1]+'</small></section>','line item')+btn('preview:'+i,'Study','link')+'</div>').join('')}
  ${btn('gift:2',icon(suits[c.k])+'<section><b>Add a '+c.v+' · '+suitnames[c.k]+'</b><small>Enhanced card with '+bonus(c)+' per cast.</small></section>','line item')}
  ${btn('gift:3','Skip and heal 6 HP','basic full')}`,'Floor '+s.floor+' cleared · '+s.hp+' / '+s.max+' HP',true)
 }else if(s.mode==='road'){
  if(skillOptions().length)return talentChoice()
  if(s.event!=null)return trialStage()
  if(s.ways&&s.way==null)return forkStage()
  let goods={rest:'Heal '+restAmount()+' HP',forge:'Upgrade a card (+3)',remove:'Remove a card',shop:s.shop?relics[s.shop][0]:''}
  let market=!trading()?stopStage():`<h3>Wayside market</h3><div class="market">
  ${Object.entries(goods).map(([k,title])=>title?btn('buy:'+k,'<section>'+title+(k==='shop'?'<small>'+relics[s.shop][2]+'</small>':'')+'</section><b>'+(s.bought.includes(k)?'Sold':icon('coin')+cost(k))+'</b>','basic','',s.gold<cost(k)||s.bought.includes(k)||k==='rest'&&s.hp===s.max):'').join('')}</div>`
  popup(s.ways?stops[stopHere().t][0]:'Choose your path',`${wallet()}${market}
  <h3>${zone(s.floor+1)} · Floor ${s.floor+1}</h3>${s.stages===7?'<small>'+terrain[chapter(s.floor+1)]+'</small>':''}
  ${s.ahead.map((n,i)=>{
   // Elite is read off the node, never off the position. A row that narrows can
   // offer the rightmost column as an ordinary battle, and a camp screen that
   // guessed from the index would promise a relic the fight does not pay.
   let f=n.f,elite=n.t==='elite'
   return btn('go:'+i,portrait(f)+'<section><b>'+(elite?'Elite ':isBoss(f)?'Boss · ':'')+foes[f][0]+'</b><small class="prize">'+seqs[foes[f][4]][0]+'</small><small>'+foes[f][3]+'</small>'+pathGoal(i)+(elite?'<small class="prize">Bonus relic and 18 extra gold</small>':'')+'</section><aside>'+health(f,s.floor+1,elite)+' HP</aside>','line')
  }).join('')}
  ${btn('map','View the route ahead','link')}`,'Camp · Floor '+s.floor,true)
 }else if(s.mode==='lost'||s.mode==='won'){
  let win=s.mode==='won'
  if(s.seed&&s.seed===dailySeed()){
   meta.daily??={}
   meta.daily[dayKey()]={floor:s.floor,won:win,tier:grade(),mode:s.journey?.mode||'normal'}
   save()
  }
  popup(win?'The tower falls':'Expedition ended',`<p>${win?'You defeated '+foes[s.foe][0]+' and reached the observatory.':foes[s.foe][0]+' stopped your climb on floor '+s.floor+'.'}</p><div class="summary"><b>${s.total} damage</b><b>${s.castsMade} casts</b><b>${s.longest} longest run</b></div><p>${s.weaves} transforms · ${s.links.length} links activated</p><p>Largest indexed term · ${pretty(s.peak||0)}</p><p>Sequences cast · ${s.seen.map(i=>seqs[i][0]).join(', ')||'None'}</p>${unlockNote()}${ascNote(win)}${reviewRun()}${state.seed?'<p class="seedline">Seed <b>'+seedCode(state.seed)+'</b> · share it to set someone the same climb.</p>':''}${btn('share','Share result','basic full')}${btn('restart','Play again','primary full')}`,grades[grade()][0]+' · '+levelName()+' · Floor '+s.floor+' / '+finalFloor(),true)
 }
}
function hit(enemy,loss,extra){
 let actor=$(enemy?'hero':'enemy'),target=$(enemy?'enemy':'hero')
 actor.classList.add('lunge');target.classList.add('hit')
 target.insertAdjacentHTML('beforeend','<div class="float">'+(loss?'−'+loss:'Blocked')+'</div>')
 if(extra)actor.insertAdjacentHTML('beforeend','<div class="float blue">+'+extra+' Block</div>')
 $('live').textContent=(enemy?'Enemy':'You')+' lost '+loss+' health.'
}
function animate(enemy,spec){
 busy=true
 let m
 if(enemy){m=cast(chosen,spec);hit(true,m.loss,m.block);let msg=[m.goal?'✓ '+disciplines[state.journey.id][0]+(state.journey.hits===1?' · +4 gold':''):'',m.link>=0?'✦ '+linkTitle(m.link):m.trans?transforms[m.trans.op][1]+' → '+names(m):'',m.counter?'✓ '+foes[state.foe][5]+' countered':'',fxText(m.fx)].filter(Boolean).join(' · ');if(msg)toast(msg);if(!score.spell(m))sfx([392,523,659,784],.16,'triangle')}
 else{let impact=retaliation(),loss=endTurn();hit(false,loss);if(impact.burn+impact.reflect)toast('Burn & reflection · '+(impact.burn+impact.reflect));sfx(loss?[180,90]:[400,335],.2,'triangle')}
 save();resetSelection()
 setTimeout(()=>{busy=false;render()
 if(state.mode==='reward'||state.mode==='won')sfx([392,523,659,784,1046],.28)
 if(state.mode==='lost')sfx([220,196,174.61,146.83],.36)
 },550)
}
function apply(id,k){
 let c=state.hand.find(c=>c.id===id),v=c.v
 if(modify(id,k)){
  undo={id,k,v};op='';sfx([494,659]);update()
 }else toast('That change is unavailable.')
}
// Command handlers, in three tables by what they require.
//
// ── WHY TABLES AND NOT THE IF-CHAIN THIS REPLACES ─────────────────────────
//
// The chain was forty-odd sequential `if (k === …)` tests mixing early return
// with fall-through, and two bare guards sitting in the middle of it:
// `if (s.mode !== 'battle') return` and `if (!s.casts) return`. Every handler
// below those inherited both, invisibly, by position. That is the hazard: adding
// a command meant choosing a LINE, and choosing the wrong line gave it the wrong
// preconditions with nothing to catch it.
//
// Three tables say the same thing by construction. ANY runs in any mode, BATTLE
// needs a battle, CASTS needs a battle and a cast left to spend. A new command is
// a key in the table whose precondition it wants, and there is no line to get
// wrong.
//
// Each handler takes `(arg, id, cmd)` and returns nothing; `action` is what
// returns. Where the old code fell through — `redraw` reassigning `k` to
// `replace` — the handler now calls the other handler by name, because a
// fall-through that depends on table order would reintroduce exactly the coupling
// this removes.
// `manual` and `codex` are NOT here. Both have to run at a fixed point relative
// to the delegating chain — `manual` before it, `codex` after it — so they stay
// as explicit early returns in `action`. Listing them here as well would be dead
// code that reads like the authority.
const ANY_COMMANDS={
 map:()=>runMap(),
 bestiary:()=>bestiary(),
 profile:(a,id)=>profile(id),
 foelesson:(a,id)=>{origin='codex';lesson(id)},
 settings:()=>settings(),
 start:()=>openStart(),
 slot:(a,id)=>openSlot(id),
 wipe:(a,id)=>confirmWipe(id),
 burn:(a,id)=>{eraseSave(id);close();render()},
 enemy:()=>enemyInfo(),
 counterpick:arg=>{chosen=arg.split(',').map(Number);op='';close();update()},
 align:(arg,id,cmd)=>{
  let [,,pos,ids]=cmd.split(':')
  if(!useLens(id,+pos))return
  chosen=ids.split(',').map(Number);op='';close();update()
 },
 sound:()=>toggleSound(false),
 toggle:()=>toggleSound(true),
 deck:arg=>deck('deck'),draw:()=>deck('draw'),discard:()=>deck('discard'),
 restart:()=>setup(),
 gift:(a,id)=>{reward(id);sfx([494,659]);render()},
 buy:arg=>{
  if(arg==='forge'||arg==='remove')return popup(arg==='forge'?'Upgrade a card':'Remove a card','<p>'+(arg==='forge'?'Add 3 to this card’s suit bonus for the rest of the run.':'Permanently remove one card from this run.')+'</p>'+list(state.deck,arg)+btn('close','Back to camp','basic full'),cost(arg)+' gold')
  buy(arg);sfx([659,880]);render()
 },
 forge:(a,id)=>{buy('forge',id);sfx([523,784]);render()},
 remove:(a,id)=>{buy('remove',id);sfx([523,784]);render()},
 way:(a,id)=>{if(travel(id)){sfx([392,494]);render()}},
 stopinfo:arg=>stopInfo(arg),
 visit:(a,id)=>{if(visit(id)){sfx([494,659,784]);render()}},
 bench:(a,id)=>popup(id?'Remove a card':'Upgrade a card','<p>'+(id?'Permanently remove one card from this run.':'Add 3 to this card’s suit bonus for the rest of the run.')+'</p>'+list(state.deck,id?'shed':'hone')+btn('close','Back','basic full'),'Workshop · Free'),
 hone:(a,id)=>{if(visit(0,id)){sfx([523,784]);render()}},
 shed:(a,id)=>{if(visit(1,id)){sfx([523,784]);render()}},
 go:(a,id)=>{close();onward(id);resetSelection();render();sfx([330,392,523])},
 share:()=>shareResult(),
}
const BATTLE_COMMANDS={
 all:()=>{chosen=[];update();hints()},
 pick:(a,id)=>{chosen=viewList[id].ids.slice();op='';close();sfx([523,659]);update()},
 confirm:()=>{close();animate(false)},
 clear:()=>{chosen=[];op='';update()},
 end:()=>{
  let s=state
  if(s.casts===(s.startCasts||cap())&&(options().length||indexed())) {
   return popup('End turn without casting?','<p>You still have '+s.casts+' casts. The enemy will attack for '+intent()+'.</p><div class="choices">'+btn('close','Keep playing','basic')+btn('confirm','End turn','primary')+'</div>')
  }
  animate(false)
 },
}
const CAST_COMMANDS={
 card:(a,id)=>{
  if(op)return apply(id,op)
  if(chosen.includes(id)){chosen=chosen.filter(i=>i!==id);sfx([280])}
  else{chosen.push(id);sfx([[293.66,349.23,392,440,523.25,587.33,698.46,783.99][chosen.length-1]])}
  update()
 },
 hint:()=>{if(state.hand.length>1)hints()},
 cast:()=>{if(!op&&match(selected()))animate(true)},
 redraw:()=>{
  let s=state
  if(!s.redraw||!s.hand.length)return
  // Calls `replace` by name rather than falling through to it. The old code set
  // `k='replace'` and relied on the replace test sitting below this one.
  if(!chosen.length)return popup('Redraw your hand?','<p>Replace all '+s.hand.length+' remaining cards. To replace fewer cards, select them first.</p><div class="choices">'+btn('close','Cancel','basic')+btn('replace','Redraw all','primary')+'</div>')
  CAST_COMMANDS.replace()
 },
 replace:()=>{close();redraw(chosen);resetSelection();sfx([330,440,550]);update()},
 shift:()=>applyOrArm('shift'),
 double:()=>applyOrArm('double'),
 undo:()=>{
  let s=state
  if(!undo)return
  s.hand.find(c=>c.id===undo.id).v=undo.v;s[undo.k]++;s.hand.sort((a,b)=>a.v-b.v);undo=null;op='';update()
 },
}
function toggleSound(reopen){
 meta.sound=!meta.sound;score.sync();save()
 refreshHead();sfx([523,659])
 if(reopen)settings()
}
function applyOrArm(k){
 if(!state[k])return
 if(chosen.length===1)return apply(chosen[0],k)
 op=op===k?'':k;update()
}
function action(cmd){
 if(busy)return
 let [k,arg]=cmd.split(':'),id=Number(arg),s=state
 // Ahead of the tables, all three of them: `close` is the only command that has
 // to work while a modal is open over any mode, and the delegating chain owns
 // whole command namespaces rather than single keys.
 if(k==='close'){score.leave();close();if(s.mode!=='battle')stage();return}
 if(k==='manual')return fieldManual(arg)
 if(score.action(k,arg)||journeyAction(cmd)||atlasAction(cmd))return
 if(k==='codex')return codex()
 if(lensAction(cmd))return
 if(studyAction(cmd))return
 if(ANY_COMMANDS[k])return void ANY_COMMANDS[k](arg,id,cmd)
 if(s.mode!=='battle')return
 if(BATTLE_COMMANDS[k])return void BATTLE_COMMANDS[k](arg,id,cmd)
 if(!s.casts)return
 if(CAST_COMMANDS[k])return void CAST_COMMANDS[k](arg,id,cmd)
}
document.addEventListener('click',e=>{
 let b=e.target.closest('[data-cmd]')
 if(b&&!b.disabled)action(b.dataset.cmd)
 else if(e.target===modal&&modal.querySelector('.x'))action('close')
})
modal.addEventListener('cancel',e=>{e.preventDefault();if(modal.querySelector('.x'))action('close')})
document.addEventListener('keydown',e=>{
 if(onStart||modal.open||e.repeat||busy||e.ctrlKey||e.metaKey||e.altKey)return
 let k=e.key.toLowerCase(),c=state.hand[Number(k)-1]
 if(c)action('card:'+c.id)
 if(k==='enter'&&document.activeElement.tagName==='BUTTON')return
 let cmd={enter:'cast',h:'hint',t:'weave',a:'atlas',escape:'clear',e:'end',c:'codex'}[k]
 if(cmd==='weave'&&!canTransform())cmd=null
 if(cmd==='atlas'&&!canLink())cmd=null
 if(cmd){e.preventDefault();action(cmd)}
})
onStart=true
blankRun()
render()
