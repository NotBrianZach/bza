'use strict'
let pendingJob=1,transformList=[]
const badgeHero=i=>'<span class="scholar art'+i+'"></span>'
const heroName=()=>scholars[state.job]?.[0]||'The Weaver'
const zone=f=>state.stages===7?regions[chapter(f)]:'The Last Observatory'
const written=a=>a.map(pretty).join(' · ')
// What sets this scholar's spellbook apart. A lesson replaces the schools, so
// naming them there would promise something the run does not do.
function schoolNote(i,tier,lesson){
 if(lesson)return ''
 let own=schools[i].filter(x=>seqGrade[x]<=tier)
 return '<small class="school"><b>'+own.length+' of their own</b> '+own.slice(0,3).map(x=>seqs[x][0]).join(', ')+(own.length>3?' and '+(own.length-3)+' more':'')+'</small>'
}
function scholarOptions(draft=false){
 let open=jobPool(draft?pendingTier:undefined)
 return '<div class="scholars">'+scholars.map(([name,talent,text,l],i)=>!open.includes(i)?'':btn((draft?'job:':'recruit:')+i,badgeHero(i)+'<b>'+name+'</b><strong>'+talent+'</strong><small>'+text+'</small>'+schoolNote(i,draft?pendingTier:grade(),draft?pendingLesson:lessonSet())+'<em>'+(draft?(pendingTier>=2?seqs[l][0]+' opening':'Choose talent'):state.castsMade===0&&state.floor===1&&canIndex()?seqs[l][0]+' opening':'Choose talent')+'</em>','scholarchoice '+(draft&&i===pendingJob?'pickedjob':''))).join('')+'</div>'
}
function school(){
 let s=state
 if(s.job==null){
  popup('Choose your scholar','<p>'+(s.stages===7&&s.castsMade===0?'Seven floors, three trials and one final boss. Choose a talent for this run.':'Choose a talent for the rest of this run. Your cards, route and progress stay with you.')+'</p>'+scholarOptions()+'<small>'+(canTransform()?'Try the Analyst to explore transformations. ':'')+'Tap your character’s name to check their ability.</small>',zone(s.floor))
 }else{
  let [name,talent,text]=scholars[s.job]
  popup(name,'<div class="rivalintro">'+badgeHero(s.job)+'<section><b>'+talent+'</b><p>'+text+'</p></section></div><h3>'+zone(s.floor)+'</h3><p>'+(s.stages===7&&terrain[chapter(s.floor)]||'No regional bonus on this floor.')+'</p>'+(s.school!=null&&!s.lesson?'<h3>Their sequences</h3><p>'+schools[s.job].filter(inPool).map(x=>seqs[x][0]+(s.patterns.includes(x)?' ★':'')).join(' · ')+'</p><small>★ equipped. No other scholar can draft these.</small>':'')+skillsPanel()+'<div class="summary">'+(canTransform()?'<b>'+s.charges+' transforms left</b>':'')+(canLink()?'<b>'+s.links.length+' links this run</b>':'')+'<b>'+grades[grade()][0]+'</b></div><div class="choices">'+(canTransform()?btn('weave','Transform','basic'):'')+(canLink()?btn('atlas','Link atlas','basic'):'')+btn('deck','Deck & relics','basic')+'</div>','Scholar · Floor '+s.floor)
 }
}
function transformationGuide(){
 return '<details><summary>How transformations work</summary><p>Read your chosen values from smallest to largest. A transform must produce at least two consecutive terms in the exact order in the Codex. The original cards can be unrelated. The result casts one sequence from your complexity or lesson, even if it is unequipped.</p><p>Spend one cast and one transform. Using indexed values also spends Index. Keep the original suit bonuses and add 4 damage, plus 2 per term removed. The output sets the spell tier and enemy counter. Enemy suit checks use all spent cards. For spell effects, output terms inherit suits left to right from the sorted inputs.</p>'+transforms.map(([sign,title,desc])=>'<p><b>'+sign+' · '+title+'</b><small>'+desc+'</small></p>').join('')+'</details>'
}
function linkTitle(j){let [a,b]=links[j];return seqs[a][0]+' ↔ '+seqs[b][0]}
function linkPay(j){
 let [,,,,,k,v]=links[j]
 return fxText({[k]:v*(has('kepler')?2:1)})
}
function weave(all=false){
 let s=state,examples=all||chosen.length<2,a=visibleHand()
 if(!canTransform())return
 transformList=[]
 if(!examples)transformList=transformChoices(selected())
 else if(s.charges&&s.casts){
  let found=new Map()
  for(let mask=3;mask<(1<<a.length);mask++){
   let group=a.filter((_,i)=>mask>>i&1)
   if(!all&&!chosen.every(x=>group.some(c=>c.id===x)))continue
   for(let m of transformChoices(group)){
    let key=m.trans.op+'-'+m.trans.target
    let score=x=>x.dmg+x.block+Number(x.counter)*6+(x.goal?12:0)+(x.link>=0?6:0)
    if(!found.has(key)||score(m)>score(found.get(key)))found.set(key,m)
   }
  }
  transformList=[...found.values()].sort((x,y)=>(y.goal?1:0)-(x.goal?1:0)||Number(y.link>=0)-Number(x.link>=0)||y.dmg+y.block-x.dmg-x.block)
 }
 let intro=examples?'Try one of these plays, or select cards first to see just their transformations.':'Selected · '+written(selected().map(c=>c.v).sort((a,b)=>a-b))
 let content=transformList.map((m,i)=>{
  let {op,input,out,target}=m.trans
  return btn('recipe:'+i,'<section><b>'+transforms[op][0]+' '+transforms[op][1]+' → '+seqs[target][0]+'</b>'+(examples?'<small>'+written(input)+'</small>':'')+'<div class="nums">→ '+written(out)+'</div>'+(m.link>=0?'<small class="prize">'+linkTitle(m.link)+'</small>':'')+(m.goal?'<small class="yes">✓ Floor goal</small>':'')+(m.counter?'<small class="yes">✓ Counters '+foes[s.foe][0]+'</small>':'')+'</section><aside>'+amounts(m)+'</aside>','line')
 }).join('')
 let fallback=indexed()&&s.charges&&s.casts?btn('plainweave','Try printed ranks','basic full'):''
 let none=!s.charges?'No transforms left in this battle.':!s.casts?'No casts left this turn.':'No output matches a sequence in this run. Try another selection, change Index or switch to Numbers.'
 popup('Transform','<div class="lessonnav">'+btn('atlas','Link atlas','link')+(examples?'':btn('weaveall','Explore whole hand','link'))+'</div><p>'+intro+'</p>'+transformationGuide()+(content||'<p>'+none+'</p>'+fallback),s.charges+(s.charges===1?' charge':' charges')+' · '+s.casts+(s.casts===1?' cast':' casts')+' left')
}
function recipe(idx){
 let m=transformList[idx],{op,target,input,out,j}=m.trans,[sign,title,desc]=transforms[op]
 popup(title+' → '+seqs[target][0],'<p>'+desc+'</p><div class="workbox">'+written(input)+'<strong>'+sign+' ↓</strong>'+written(out)+'</div><small>'+seqs[target][0]+' · n = '+nAt(target,j)+' to '+nAt(target,j+out.length-1)+' · '+ref(target)+'</small><p>'+seqs[target][5]+'</p><div class="total"><b>Cast total</b>'+amounts(m)+'</div><small>'+m.loss+' HP damage after armor. Incoming hit after cast · '+predictedLoss(m)+' HP. '+fxText(m.fx)+'</small>'+counterLine(m)+mathNotes(m)+'<div class="choices">'+btn('weave','Back','basic')+btn('sendspell:'+idx,'Cast '+seqs[target][0],'primary')+'</div>','1 cast · 1 transform'+(indexed()?' · Uses Index':''))
}
function mathNotes(m){
 return (typeof castMusic==='undefined'?'':castMusic.explain(m))+(m.notes||[]).map(x=>'<small class="prize">'+x+'</small>').join('')+(m.link>=0?'<div class="spell"><b>Link · '+linkPay(m.link)+'</b><small>'+links[m.link][4]+'</small></div>':'')
}
function linkGuide(){
 return '<details><summary>How to activate a link</summary><p>Cast the two sequences together or on consecutive casts in the same fight, in either order. You can also transform a stretch of one into the other. A link needs the two sequence names, so the indices may differ.</p><p>One bonus fires per cast, once per link per battle. New discoveries take priority. Gold lines show links found in any run. Dashed lines show what you can still discover.</p></details>'
}
function atlas(center=state.lastHits[0]??state.lens){
 if(!inPool(center))center=seqPool()[0]
 let branches=links.map(([a,b],j)=>({id:a===center?b:b===center?a:null,j})).filter(x=>x.id!=null&&inPool(x.id))
 let h=branches.length*60,mid=h/2
 let wires=branches.map(({j},k)=>'<path class="'+(meta.links.includes(j)?'lit':'')+'" d="M 32 '+mid+' C 47 '+mid+' 42 '+(30+60*k)+' 56 '+(30+60*k)+'"/>').join('')
 let nodes=branches.map(({id,j},k)=>btn('edgeinfo:'+j+':'+center,'<b>'+seqs[id][0]+'</b><small>'+(state.fired.includes(j)?'Used · ':meta.links.includes(j)?'✓ ':'')+linkPay(j)+'</small>','branch '+(meta.links.includes(j)?'lit':'')).replace('<button ','<button style="top:'+(k*60+4)+'px" ')).join('')
 let chooser='<select aria-label="Center sequence" id="centerseq">'+seqPool().map(i=>'<option value="'+i+'" '+(center===i?'selected':'')+'>'+seqs[i][0]+'</option>').join('')+'</select>'
 let active=state.lastHits.length?'<small>Last cast · '+state.lastHits.map(i=>seqs[i][0]).join(' + ')+'</small>':''
 popup('Link atlas','<div class="lessonnav">'+chooser+btn('codex','Codex','link')+'</div>'+active+'<p>Choose a neighbor to inspect the connection. Tap the center for its lesson.</p><div class="network" style="height:'+h+'px"><svg viewBox="0 0 100 '+h+'" preserveAspectRatio="none">'+wires+'</svg>'+btn('foelesson:'+center,seqs[center][0],'rootnode')+nodes+'</div>'+linkGuide()+'<div class="choices">'+(indexAvailable()?btn('equip:'+center,'Index '+seqs[center][0],'basic'):'')+btn('alllinks','All connections','link')+'</div>',meta.links.length+' / '+links.length+' discovered · '+state.links.length+' this run')
 $('centerseq').onchange=e=>atlas(+e.target.value)
}
function allLinks(){
 let shown=links.map((l,j)=>j).filter(j=>inPool(links[j][0])&&inPool(links[j][1]))
 popup('All connections',linkGuide()+shown.map(j=>btn('edgeinfo:'+j+':'+links[j][0],'<section><b>'+linkTitle(j)+'</b><small>'+linkPay(j)+'</small></section><aside>'+(meta.links.includes(j)?'✓':'◇')+'</aside>','line')).join(''),meta.links.filter(j=>shown.includes(j)).length+' / '+shown.length+' in this catalogue')
}
function edgeInfo(j,center){
 let [a,b,op,input,text]=links[j],other=center===a?b:a
 let work=op<0?'':'<div class="workbox">'+written(input)+'<strong>'+transforms[op][1]+' ↓</strong>'+written(transforms[op][3](input))+'</div>'
 popup(linkTitle(j),'<p>'+text+'</p>'+work+'<div class="spell"><b>'+linkPay(j)+'</b><small>'+(state.fired.includes(j)?'Already used in this fight.':'Play the two spells together, in succession, or by transforming one into the other.')+'</small></div><div class="choices">'+btn('atlas:'+center,'Back','basic')+btn('atlas:'+other,'Explore '+seqs[other][0],'basic')+'</div>'+(indexAvailable()?'<div class="choices">'+[a,b].map(i=>btn('equip:'+i+':0','Index '+seqs[i][0],'basic')).join('')+'</div>':'')+linkGuide(),meta.links.includes(j)?'Discovered':'Undiscovered')
}
function trialStage(){
 let s=state,[title,q,answers,right,why,r]=currentTrial()
 let solved=s.solved!=null
 popup(title,'<div class="vista region'+chapter(s.floor+1)+'"></div>'+(solved?'<h3>'+s.eventResult+'</h3>'+(s.solved<0?'':'<p>'+q+'</p><div class="spell"><b>'+answers[right]+'</b><small>'+why+'</small></div>')+btn('camp',state.ways?'Continue':'Continue to market','primary full'):'<p>'+q+'</p><div class="line item">'+relic(r)+'</div><small>Choose correctly to earn this relic. A miss grants 5 gold. You can rest instead.</small><div class="choices">'+answers.map((x,i)=>btn('trial:'+i,x,'basic')).join('')+'</div>'+btn('trial:-1','Rest · Heal 10 HP','link')),'Crossing into '+zone(s.floor+1),true)
}
function atlasAction(cmd){
 let [k,arg,from]=cmd.split(':'),id=Number(arg)
 switch(k){
 case 'atlas':if(!canLink())return true;atlas(arg==null?undefined:id);break
 case 'alllinks':allLinks();break
 case 'edgeinfo':edgeInfo(id,+from);break
 case 'scholar':school();break
 case 'job':pendingJob=id;setup();break
 case 'recruit':adventurer(id);close();resetSelection();render();sfx([392,523,659]);break
 case 'plainweave':state.indexMode=false;op='';update();weave(true);break
 case 'weave':case 'weaveall':weave(k==='weaveall');break
 case 'recipe':recipe(id);break
 case 'sendspell':{
  let m=transformList[id]
  if(!m||!state.casts||!state.charges||state.mode!=='battle')break
  chosen=m.ids.slice();op='';close();animate(true,m.trans);break
 }
 case 'trial':roadside(id);save();trialStage();break
 case 'camp':state.event=null;save();stage();break
 default:return false
 }
 return true
}
