'use strict'
let pendingLevel='normal',pendingTier=1,pendingSeed=0,pendingLesson=null,pendingAsc=0,pendingCard='',pendingExtra=null
// Complexity is remembered across runs; most players settle on one and stay.
function gradeDetail(t){
 let extra=t===0?'A six-card hand and one way to cast.':t===3?'Worked hints are withheld.':''
 return grades[t][1]+(extra?' '+extra:'')
}
function complexityPicker(){
 let best=meta.grades?.[pendingTier]
 return '<div class="levelset">'+grades.map(([label],i)=>btn('grade:'+i,label,pendingTier===i?'current':'')).join('')+'</div>'+
 '<div class="levelhint">'+gradeDetail(pendingTier)+'<small class="gradefeat">'+gradeSummary(pendingTier)+'</small>'+
 (best?'<small>Best floor cleared · '+best.best+' / 7 · '+best.wins+' wins</small>':'')+'</div>'
}
function seedPicker(){
 let today=dailySeed(),isDaily=pendingSeed===today
 let done=meta.daily?.[dayKey()]
 return '<h3>Seed</h3><div class="levelset">'+
 btn('seed:0','Random',pendingSeed?'':'current')+
 btn('seed:'+today,'Daily',isDaily?'current':'')+
 btn('seedask','Enter code…',pendingSeed&&!isDaily?'current':'')+'</div>'+
 '<div class="levelhint">'+(pendingSeed?'Seed <b>'+seedCode(pendingSeed)+'</b> fixes the boss, the route, every reward and every trial. Share the code to set the same climb.':'A fresh stream each run.')+
 (isDaily&&done?'<small>Today · reached floor '+done.floor+(done.won?', cleared':'')+'.</small>':'')+'</div>'
}
const levelName=()=>state.journey?levels[state.journey.mode][0]+(ascLevel()?' · Ascension '+ascLevel():''):(state.hard?'Hard':'Classic')
// The ladder picker. Hidden entirely until the chosen scholar has won on Master,
// because a row of twenty locked buttons is noise to a player who has not got
// there and tells them nothing they can act on. The single line explaining how
// to unlock it is shown in its place, and only to someone already on Master —
// anywhere else it would be an advertisement for content three steps away.
function ascensionPicker(){
 let cap=ascCap(pendingJob),cleared=ascCleared(pendingJob)
 if(!ascUnlocked(pendingJob)){
  return pendingLevel==='master'
   ?'<h3>Ascension</h3><div class="levelhint">Win on Master as '+scholars[pendingJob][0]+' to open the ascension ladder for them. Each scholar climbs their own.</div>'
   :''
 }
 // Only the rungs at or below the cap are offered, and the cap is one above the
 // highest cleared — so the ladder opens as it is climbed.
 let rungs=Array.from({length:cap+1},(_,i)=>btn('asc:'+i,i||'Off',pendingAsc===i?'current':''))
 let here=pendingAsc?ascents[pendingAsc]:null
 return '<h3>Ascension</h3><div class="levelset ladder">'+rungs.join('')+'</div><div class="levelhint">'+
  (here?'<b>'+here[0]+'</b> · '+here[1]+'<small>Every rung below this one applies as well. An ascending run is always a Master run.</small>'
   :'No ascension. '+scholars[pendingJob][0]+' has cleared '+(cleared?'rung '+cleared+' of '+ASC_MAX+'.':'none of the ladder yet.'))+
  '</div>'+(pendingAsc?btn('ascall','What every rung does','link'):'')
}
// The preparations panel: what finished runs have paid for, and what the next
// one would pay. Every row is read from the `unlocks` table, so the gate and
// the sentence describing the gate cannot drift apart — which they previously
// could, with `meta.best >= 3` written once in the picker and once in the
// end-of-run text.
function preparations(){
 let shelf=boonPool(pendingTier)
 let out=''
 if(shelf.length){
  // The chosen relic survives a complexity change only if the new tier can
  // still teach it, the same rule the lesson picker follows.
  if(boon&&!shelf.includes(boon))boon=''
  out+='<h3>Starting relic</h3><div class="shelf">'+shelf.map(k=>btn('boon:'+k,relic(k),'line item '+(boon===k?'active':''))).join('')+'</div>'
 }
 if(unlocked('card')){
  out+='<h3>Prepared card</h3>'+preparedCards.map(([id,name,desc,c])=>
   btn('prep:'+id,'<section><b>'+name+'</b><small>'+desc+'</small></section><aside>'+c.v+'</aside>','line item '+(pendingCard===id?'active':''))).join('')+
   (pendingCard?btn('prep:','Take no card','link'):'')
 }
 if(unlocked('pattern')){
  // The scholar is passed explicitly: this list has to be the same list
  // `newGame` will equip from, and the run has not started yet so there is no
  // `state.job` for `seqPool` to default to. Switching scholar below therefore
  // re-draws the shelf, and the pruning on the next line drops a ninth sequence
  // that the newly chosen scholar cannot reach — the same rule the relic and the
  // lesson already follow.
  let pool=seqPool(pendingTier,pendingJob),start=pool.slice(0,8),extra=pool.slice(8)
  // Nothing to offer when the complexity equips everything it has. Say so
  // rather than drawing an empty heading.
  if(!extra.length)out+='<h3>Ninth sequence</h3><div class="levelhint">This complexity equips its whole catalogue already.</div>'
  else{
   if(pendingExtra!=null&&!extra.includes(pendingExtra))pendingExtra=null
   out+='<h3>Ninth sequence</h3><div class="levelhint">Start with one sequence beyond the usual eight.</div><div class="shelf">'+
    extra.map(i=>btn('extra:'+i,'<section><b>'+seqs[i][0]+'</b><small>'+lessons[i][0]+'</small></section>','line item '+(pendingExtra===i?'active':''))).join('')+'</div>'+
    (pendingExtra!=null?btn('extra:','Take no sequence','link'):'')
  }
 }
 let pending=unlocks.filter(u=>!u[3](meta))
 if(pending.length)out+='<h3>Still to earn</h3>'+pending.map(([,name,desc,,how])=>
  '<div class="ledger dim"><b>'+name+'</b><span>'+desc+' '+how+'</span></div>').join('')
 return out
}
function ascensionList(){
 let cap=ascCap(pendingJob)
 let rows=ascents.slice(1).map(([name,desc],i)=>{
  let n=i+1,state=n<=(ascCleared(pendingJob)??-1)?'✓':n<=cap?'◇':'·'
  return '<div class="ledger'+(n<=cap?'':' dim')+'"><b>'+n+' · '+name+'</b><span>'+desc+' '+state+'</span></div>'
 }).join('')
 popup('The ascension ladder','<p>Each rung adds one change and keeps every change below it. '+scholars[pendingJob][0]+' may climb to rung '+cap+'.</p>'+rows+btn('ascback','Back to the plan','basic full'),
  scholars[pendingJob][0]+' · cleared '+(ascCleared(pendingJob)??0)+' / '+ASC_MAX,true)
}
function difficultyPicker(){
 let best=meta.records?.[pendingLevel]
 return '<div class="levelset">'+Object.entries(levels).map(([id,[label]])=>btn('level:'+id,label,pendingLevel===id?'current':'')).join('')+'</div><div class="levelhint">'+levels[pendingLevel][1]+(best?'<small>Best floor cleared · '+best.best+' / 7 · '+best.wins+' wins</small>':'')+'</div>'
}

// The teaching mode: pick the sequences this week's lesson covers, share a code.
//
// A lesson narrows the catalogue and leaves the mechanics to the tier, so the
// picker only ever lists what the chosen complexity can already reach — there is
// no way to pick something the run would then refuse to show. Changing the tier
// prunes the selection for the same reason `planRun` prunes the scholar.
function lessonSummary(){
 let pool=seqs.map((_,i)=>i).filter(i=>seqGrade[i]<=pendingTier)
 let n=pendingLesson?pendingLesson.length:0
 return '<h3>Lesson</h3><div class="levelset">'+
  btn('lesson','Choose sequences…',n?'':'current')+
  btn('lescode','Enter a code…','')+
  (n?btn('lesclear','Use all '+pool.length,''):'')+'</div>'+
  '<div class="levelhint">'+(n
   ?'This run draws on <b>'+n+'</b> of the '+pool.length+' sequences this complexity offers. Share <b>'+lessonCode(pendingTier,pendingLesson)+'</b> to set the same catalogue.'
   :'The full catalogue for this complexity. Narrow it to teach a particular set.')+'</div>'
}
function lessonPicker(){
 let pool=seqs.map((_,i)=>i).filter(i=>seqGrade[i]<=pendingTier)
 let on=pendingLesson||pool
 let rows=pool.map(i=>btn('lestoggle:'+i,
  '<section><b>'+seqs[i][0]+'</b><small>'+lessons[i][0]+' · '+lessons[i][2]+'</small></section><aside>'+(on.includes(i)?'✓':'◇')+'</aside>',
  'line '+(on.includes(i)?'lit':''))).join('')
 let short=on.length<LESSON_MIN
 popup('Choose the sequences',
  '<p>Pick the set this lesson covers. The complexity still decides which mechanics exist; this decides what they operate on.</p>'+
  (short?'<small class="prize">At least '+LESSON_MIN+' sequences are needed — below that a floor goal stops being meetable.</small>':
   '<div class="seedline">Code <b>'+lessonCode(pendingTier,on)+'</b></div>')+
  '<div class="choices">'+btn('lesall','Select all','basic')+btn('lesnone','Clear','basic')+'</div>'+rows+
  btn('lesdone','Use these '+on.length,short?'basic full':'primary full',null,short),
  on.length+' of '+pool.length+' selected',true)
}
function planRun(){
 let s=state,fresh=!!s.planning,scroll=modal.querySelector('[data-cmd=begin]')&&modal.open?modal.scrollTop:0
 let replay=meta.wins&&pendingLevel!=='study'?'<small>After a win, opening hands shuffle and the first four floors favor your least practiced goals.</small>':''
 // A scholar whose talent needs a gated mechanic cannot be carried into a run.
 if(!jobPool(pendingTier).includes(pendingJob))pendingJob=jobPool(pendingTier)[0]
 // The ladder belongs to the scholar, so switching scholar re-clamps the rung
 // rather than carrying an Analyst's rung 9 over to a Geometer who has cleared
 // none. Ascension is a Master-only axis, so leaving Master drops it too.
 if(pendingLevel!=='master')pendingAsc=0
 pendingAsc=Math.min(pendingAsc,ascCap(pendingJob))
 // A lesson is a subset of its tier, so lowering the complexity drops whatever
 // the new tier cannot reach — and drops the lesson entirely if that leaves it
 // under the floor, rather than silently running a three-sequence catalogue.
 if(pendingLesson){
  pendingLesson=pendingLesson.filter(i=>seqGrade[i]<=pendingTier)
  if(pendingLesson.length<LESSON_MIN)pendingLesson=null
 }
 // The simulations clear this pairing on roughly one seed in fifteen. Say so
 // rather than hiding the combination.
 let extreme=pendingTier===0&&pendingLevel==='master'?'<small class="prize">Elementary on Master is a stunt run. The narrow catalogue leaves very little room against the final floors.</small>':''
 let start=btn('begin','Start as '+scholars[pendingJob][0],'primary full')
 let boons=preparations()
 let warn=fresh||['won','lost'].includes(s.mode)?'':'<small class="prize">Starting a new expedition replaces your current run.</small>'
 popup('Choose your scholar','<h3>Complexity</h3>'+complexityPicker()+'<h3>Difficulty</h3>'+difficultyPicker()+extreme+replay+ascensionPicker()+seedPicker()+lessonSummary()+'<h3>Scholar</h3>'+scholarOptions(true)+boons+warn+start,'Seven floors · Two specializations · One final boss',fresh)
 modal.scrollTop=scroll
}
// What the end-of-run screen says about the ladder. Read AFTER `recordAscent`
// has run, so a win at a new rung reports the rung it just opened rather than
// the one it started from.
// What THIS run opened, by diffing the unlocks it started with against the ones
// standing now. Read after `win()` has bumped `meta.wins`, so a victory that
// crosses a threshold reports the threshold it just crossed.
function unlockNote(){
 let had=state.had||[],now=unlockIds(),fresh=now.filter(id=>!had.includes(id))
 if(fresh.length)return '<p class="prize">Unlocked · '+fresh.map(id=>unlocks.find(u=>u[0]===id)[1]).join(' · ')+'. Prepare it before your next climb.</p>'
 let next=unlocks.find(u=>!u[3](meta))
 return next?'<p>Next preparation · <b>'+next[1]+'</b> · '+next[4]+'</p>':''
}
function ascNote(won){
 let s=state,job=s.job,n=ascLevel(s)
 if(job==null)return ''
 let who=scholars[job][0]
 if(!n){
  if(!won||s.journey?.mode!=='master')return ''
  return '<p class="prize">Ascension unlocked for '+who+'. The ladder runs to rung '+ASC_MAX+'.</p>'
 }
 return won
  ?'<p class="prize">Ascension '+n+' cleared · '+ascents[n][0]+'.'+(n<ASC_MAX?' Rung '+(n+1)+' is now open for '+who+'.':' '+who+' has topped the ladder.')+'</p>'
  :'<p>Ascension '+n+' · '+ascents[n][0]+'. '+who+' has cleared rung '+(ascCleared(job)??0)+'.</p>'
}
function skillsPanel(){
 let p=state.journey
 if(!p)return ''
 return p.skills.map(id=>{
  let [name,desc]=pathsOfStudy[id>>1][id%2]
  return '<div class="spell"><b>'+name+'</b><small>'+desc+'</small></div>'
 }).join('')
}
function talentChoice(){
 let s=state
 popup('Choose a specialization','<div class="rivalintro">'+badgeHero(s.job)+'<section><b>'+heroName()+'</b><small>Choose one effect for the rest of this expedition. It stacks with your existing abilities.</small></section></div>'+skillOptions().map(id=>{
  let [name,desc]=pathsOfStudy[id>>1][id%2]
  return btn('talent:'+id,'<section><b>'+name+'</b><small>'+desc+'</small></section>','line item')
 }).join('')+skillsPanel(),'Floor '+s.floor+' cleared · Talent '+s.floor/2+' of 2',true)
}
function goalBar(){
 let s=state,p=s.journey
 if(!p||s.mode!=='battle')return ''
 let m=match(selected()),[name,desc]=disciplines[p.id],risk=pressure()
 let met=p.done||m?.goal,when=p.done?'Complete':m?.goal?'On cast':!risk?'Practice':danger()?'Now · +'+risk+' attack':(p.until-s.turn+1)+' turns · +'+risk+' attack'
 let loss=predictedLoss(m),current=predictedLoss()
 let action=m?'After cast':'End turn'
 return '<div class="taskbar '+(met?'cleared':danger()?'urgent':'')+'">'+btn('goal','<b>'+(met?'✓ ':'')+name+'</b><span class="detail">'+desc+'</span><strong>'+when+'</strong>','task','Floor goal · '+desc+' '+when)+btn('forecast','<span>'+action+'</span><b>'+(m&&loss!==current?current+' → ':'')+loss+' HP hit</b>','forecast'+(loss?' wound':''),'Projected incoming damage')+'</div>'
}
function challengeInfo(){
 let s=state,p=s.journey,[name,desc,hint]=disciplines[p.id],risk=pressure()
 let note=p.done?'Goal complete. '+(risk?'The next goal appears on turn '+(p.until+1)+'.':'You can focus on defeating the enemy now.'):risk?'Meet this goal by the end of turn '+p.until+' to cancel '+risk+' extra attack. '+(danger()?'The current attack already includes this penalty.':'The penalty applies only on the final turn of the challenge.'):'This is a practice goal. There’s no penalty for missing it.'
 let context=fatigue()&&s.lastHits.length?'<p>Last spell · '+seqs[s.lastHits[0]][0]+'. Repeating it immediately cuts damage and block by '+fatigue()+'.</p>':''
 let coaching=grade()>=3?'':'<div class="spell"><b>Try this</b><small>'+hint+'</small></div>'
 popup(name,'<p>'+desc+' '+note+'</p>'+coaching+context+'<p>The first completed goal in a battle earns 4 gold. Each completion goes into your journal.</p><div class="choices">'+btn('journal','Journal','basic')+btn('enemy','Enemy pattern','basic')+(s.casts&&s.hand.length>1?btn('all','Find plays','basic')+btn('weaveall','Transforms','basic'):'')+'</div>',levelName()+' · Floor '+s.floor+' · Turn '+s.turn)
}
function forecast(){
 let s=state,m=match(selected()),hit=predictedLoss(m),attack=intent(m),shield=s.block+(m?.block||0)
 let dead=s.life<=(m?.loss||0)+(s.burn||0)+(m?.fx.burn||0)
 popup('Incoming damage','<p>If you end now, you take <b>'+predictedLoss()+' damage</b> before any recovery.</p>'+(m?'<div class="spell"><b>After '+names(m)+'</b><small>'+(dead?'The enemy falls before its attack.':attack+' attack against '+shield+' block leaves '+hit+' damage.')+'</small></div>':'')+(danger()?'<p>Unanswered goal · +'+danger()+' attack this turn. '+(m?.goal?'This cast cancels it.':'')+'</p>':'')+'<div class="choices">'+btn('goal','Floor goal','basic')+btn('status','Combat effects','basic')+'</div>','Turn '+s.turn)
}
function journal(){
 let p=state.journey
 let rows=disciplines.map(([name,desc,hint],i)=>{
  let count=meta.badges?.[i]||0
  return '<details class="entryrow"><summary><b>'+name+'</b><span>'+(count?count+' solved':'Untried')+'</span></summary><p>'+desc+' '+hint+'</p></details>'
 }).join('')
 let records=Object.entries(levels).map(([key,[name]])=>{
  let r=meta.records?.[key]
  return '<div class="ledger"><b>'+name+'</b><span>'+(r?'Floor '+r.best+' · '+r.wins+' wins · '+r.skills+' skills':'No clears yet')+'</span></div>'
 }).join('')
 popup('Field journal',(p?'<p>'+p.answered+' goals answered this run · '+new Set(p.cleared).size+' distinct skills. Choose specializations after floors 2 and 4.</p>'+skillsPanel():'')+'<h3>Personal bests</h3>'+records+'<small>Highest floor cleared, total wins and most distinct goals solved in one run. Records stay in this browser.</small><h3>Practice log</h3>'+rows+'<div class="choices">'+btn('map','Route','basic')+btn('codex','Codex','basic')+'</div>',Object.keys(meta.badges||{}).length+' / '+disciplines.length+' skills practiced')
}
function reviewFight(){
 let p=state.journey
 if(!p)return ''
 let x=p.log.at(-1)
 return '<div class="review"><span>'+x.turns+' turn'+(x.turns===1?'':'s')+'</span><span>'+x.damage+' HP lost</span><span>'+(x.hits?x.hits+' solved · +4 gold':'Goal missed')+'</span></div>'+(x.hits?'':'<details><summary>Practice · '+disciplines[x.id][0]+'</summary><p>'+disciplines[x.id][2]+'</p></details>')
}
function reviewRun(){
 let p=state.journey
 if(!p)return ''
 let tough=p.log.reduce((a,b)=>a.damage>=b.damage?a:b)
 let advice=state.mode==='lost'?(p.done?foes[state.foe][3]:'Practice '+disciplines[p.id][0]+' · '+disciplines[p.id][2]):'Try a new scholar or a higher difficulty for a different route.'
 return '<div class="spell"><b>'+levelName()+' · '+p.answered+' goals · '+new Set(p.cleared).size+' skills</b><small>Most damage taken · '+foes[tough.foe][0]+' ('+tough.damage+' HP)</small><small>'+advice+'</small></div>'+btn('journal','View field journal','link')
}
function pathGoal(i){
 let s=state,p=s.journey
 if(!p)return ''
 let [name,desc]=disciplines[p.routes[i]],risk=pressure(s.floor+1,s.ahead[i]?.t==='elite')
 return '<small class="routegoal">'+name+' · '+(risk?'+'+risk+' attack if missed':'Practice')+'</small><small>'+desc+'</small>'
}
function journeyAction(cmd){
 let [key,arg]=cmd.split(':'),p=state.journey
 switch(key){
 case 'level':pendingLevel=arg;planRun();break
 case 'asc':pendingAsc=Math.max(0,Math.min(Number(arg)||0,ascCap(pendingJob)));planRun();break
 case 'prep':pendingCard=preparedCard(arg)?arg:'';planRun();break
 case 'extra':pendingExtra=arg===''||arg==null?null:Number(arg);planRun();break
 case 'ascall':ascensionList();break
 case 'ascback':planRun();break
 case 'grade':pendingTier=Number(arg);planRun();break
 case 'seed':pendingSeed=Number(arg)>>>0;planRun();break
 case 'seedask':{
  let code=prompt('Enter a seed code, or a word to turn into one.','')
  if(code!=null){
   code=code.trim()
   // A six-digit base-36 code round-trips exactly; anything else is hashed.
   let exact=/^[0-9a-z]{1,7}$/i.test(code)?parseInt(code,36)>>>0:0
   pendingSeed=!code?0:exact&&seedCode(exact)===code.toUpperCase().padStart(6,'0')?exact:seedOf(code)
  }
  planRun();break
 }
 case 'begin':close();score.fresh();newGame(false,boon,pendingJob,7,pendingLevel,false,{tier:pendingTier,seed:pendingSeed,lesson:pendingLesson,asc:pendingAsc,card:pendingCard,extra:pendingExtra});resetSelection();render();sfx([330,392,523]);break
 case 'lesson':lessonPicker();break
 case 'lestoggle':{
  let pool=seqs.map((_,i)=>i).filter(i=>seqGrade[i]<=pendingTier)
  let on=(pendingLesson||pool).slice()
  pendingLesson=on.includes(+arg)?on.filter(i=>i!==+arg):on.concat(+arg).sort((a,b)=>a-b)
  lessonPicker();break
 }
 case 'lesall':pendingLesson=null;lessonPicker();break
 case 'lesnone':pendingLesson=[];lessonPicker();break
 case 'lesdone':{
  let pool=seqs.map((_,i)=>i).filter(i=>seqGrade[i]<=pendingTier)
  // Selecting everything is the same thing as having no lesson, and storing it
  // as a lesson would print a code for the default catalogue.
  if(pendingLesson&&(pendingLesson.length<LESSON_MIN||pendingLesson.length===pool.length))pendingLesson=null
  planRun();break
 }
 case 'lesclear':pendingLesson=null;planRun();break
 case 'lescode':{
  let code=prompt('Enter a lesson code.','')
  if(code!=null){
   let got=lessonOf(code)
   if(got){pendingTier=got.tier;pendingLesson=got.set}
   else if(code.trim())toast('That lesson code is not valid.')
  }
  planRun();break
 }
 case 'talent':studyPath(+arg);save();stage();break
 case 'goal':if(p)challengeInfo();break
 case 'forecast':forecast();break
 case 'journal':journal();break
 default:return false
 }
 return true
}
