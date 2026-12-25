'use strict'
let family='All',search='',quiz=null,origin='',savedScroll=0
const practiced=()=>meta.practiced||[]
// Per-attempt practice evidence, for a host page that wants to credit it.
//
// `meta.practiced` cannot serve that purpose and this is the whole reason the
// outbox exists. It is a set, written once per sequence; `startQuiz` always puts
// the answer among the four choices; and `case 'answer'` below allows unlimited
// retries and credits a correct pick after any number of wrong ones. A player
// who clicks every option therefore reaches `practiced` with probability 1. It
// is an honest record of "has met this sequence" and worthless as evidence of
// anything else.
//
// An observation carries what distinguishes evidence from participation: whether
// the answer was found on the first pick, how many wrong picks preceded it, and
// whether `reveal` had already shown it. A host that grants credit for a
// revealed answer is grading attendance, and now it has no excuse.
//
// Its own key, not a field in `breaker.v1`: a host drains this and clears it,
// and clearing must never be able to truncate a save. `breaker.obs.v1` is unique
// against the save key, the app's `bza-*`/`bza_*` keys and The Manifold's
// `manifold.*` — the same check the save key got. The last 200 are kept so an
// outbox nobody collects cannot grow without bound; the cap is a ring, not an
// error, because dropping the oldest practice is the right loss.
//
// NOTHING HERE SENDS ANYTHING. No fetch, no postMessage, no token. The game is
// reached by a plain <a> to a static bundle, so there is no parent frame to
// message, and reading the host's auth token out of the shared origin would be a
// far worse design than letting the host come and read a queue on its own terms.
// The bundle keeps working opened as a local file, where this is just a key
// nobody drains.
const OUTBOX='breaker.obs.v1'
function observe(firstTry,revealed){
 try{
  let q=JSON.parse(localStorage.getItem(OUTBOX)||'[]')
  if(!Array.isArray(q))q=[]
  q.push({a:seqs[quiz.i][1],term:quiz.j,firstTry,wrong:quiz.wrong.length,revealed,at:Date.now()})
  localStorage.setItem(OUTBOX,JSON.stringify(q.slice(-200)))
 }catch{}
}
const joinTerms=a=>a.join(' · ')
const ref=i=>'<a target="_blank" rel="noopener" href="https://oeis.org/A'+seqs[i][1]+'">OEIS A'+seqs[i][1]+'</a>'
function handExamples(){
 let a=visibleHand(),found=new Map()
 for(let mask=3;mask<1<<a.length;mask++){
  let cards=a.filter((_,j)=>mask>>j&1)
  for(let [i,j] of handMatches(cards)){
   if(!found.has(i)||found.get(i).cards.length<cards.length)found.set(i,{cards,j})
  }
 }
 return found
}
function studyStatus(){
 if(state.mode!=='battle')return 'Choose a sequence reward to equip it for the rest of this run.'
 if(state.focusUsed)return canIndex()?'Your Numbers trial is spent. Index lets you cast any sequence once per turn.':'Your trial for this battle is spent. Equipped sequences still cast freely.'
 if(state.focus!=null)return 'Trying '+seqs[state.focus][0]+'. You can switch until you cast it.'
 return canIndex()?'Index any sequence once per turn. Numbers mode also allows one extra trial per battle.':'Cast your equipped sequences, plus one extra trial sequence per battle.'
}
function rows(examples){
 let fold=str=>str.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
 let q=fold(search.trim())
 let ids=seqPool().filter(i=>{
  let [name,id,vals,,,rule]=seqs[i]
  if(q&&!((/^[0-9,· ]+$/.test(q)?(' '+vals.join(' ')+' ').includes(' '+q.replace(/[,· ]+/g,' ').trim()+' ')||id===q:fold([name,'A'+id,rule,lessons[i][2]].join(' ')).includes(q))))return false
  return family==='All'||family==='In hand'&&examples.has(i)||family==='Equipped'&&active(i)||family==='Untried'&&!meta.known.includes(i)||family===lessons[i][0]
 })
 if(family==='In hand')ids.sort((a,b)=>examples.get(b).cards.length-examples.get(a).cards.length)
 return '<div class="micro">'+ids.length+(ids.length===1?' sequence':' sequences')+' <span>3-card effect</span></div>'+ids.map(i=>{
  let [name,id,vals,,,rule]=seqs[i],ex=examples.get(i)
  let label=indexed()&&i===state.lens?'Indexed':active(i)?state.focus===i?'Trial':'Equipped':!state.focusUsed?'Try once':'Draft'
  let nums=ex&&family==='In hand'?joinTerms(vals.slice(ex.j,ex.j+ex.cards.length)):joinTerms(vals.slice(0,7))+' …'
  return btn('learn:'+i,'<section><div class="entry"><b>'+name+'</b><span>'+label+'</span>'+(meta.known.includes(i)?'<span title="Cast in a run">✓</span>':'')+'</div><div class="nums">'+nums+'</div><small>'+rule+'</small></section><aside>'+amounts(payoff(i,3))+'</aside>','line lessonrow')
 }).join('')+(ids.length?'':'<p>No sequences found. Try a different search or family.</p>')
}
function codex(filter='All',resume=false){
 if(!resume){family=filter;search='';savedScroll=0}
 origin='codex'
 let examples=handExamples()
 popup('Sequence Codex',`<p class="guide">${studyStatus()}</p>
 <div class="studytools">${canLink()?btn('atlas','Link atlas','basic'):''}${btn('random','Practice','basic')}${btn('rules','How to play','basic')}</div>
 <label class="searchbox"><input type="search" id="search" placeholder="Name, terms or OEIS number" aria-label="Search sequences"></label>
 <div class="chips">${['All','In hand','Equipped','Untried',...new Set(lessons.map(l=>l[0]))].map(f=>btn('filter:'+f,f,f===family?'on':'')).join('')}</div>
 <div id="entries">${rows(examples)}</div><p>Each lesson links to the <a href="https://oeis.org/" target="_blank" rel="noopener">On-Line Encyclopedia of Integer Sequences</a>. ${canIndex()?'Index mode can access every term in the included finite stretches. ':''}Some entries begin after leading zeros. ${grade()<3?'Longer catalogues unlock at higher complexity.':''}</p>`,meta.known.filter(inPool).length+' / '+seqPool().length+' cast · '+practiced().filter(inPool).length+' practiced correctly')
 let field=$('search')
 field.value=search
 field.oninput=()=>{search=field.value;$('entries').innerHTML=rows(examples)}
 if(resume)modal.scrollTop=savedScroll
}
function labels(i,j,n,mark=true){
 let a=seqs[i][2],from=Math.max(0,j-2),end=Math.min(a.length,j+n+2)
 return '<div class="strip">'+(from?'…':'')+a.slice(from,end).map((x,t)=>{
  let idx=from+t
  return '<span class="'+(mark&&idx>=j&&idx<j+n?'selected':idx===j+n?'following':'')+'">'+x+'</span>'
 }).join('')+(end<a.length?'…':'')+'</div>'
}
// Which sequences need the "first matching stretch" caveat: the ones where some
// stretch repeats as a MULTISET, so `handMatches` — which keeps only the first
// position per signature — can point at an earlier occurrence than the one being
// read. Derived rather than listed. It used to be the literal 24, 36, 37, which
// named Recamán, Golomb and Binary weight and missed Padovan, whose opening 1, 1,
// 1 makes {1,1} ambiguous on its second term; the two arithmetic functions
// appended for the Arithmetician would have been missed the same way, and their
// small repeated terms make almost every short window ambiguous.
const ambiguous=seqs.map(([, ,a])=>{
 const seen=new Set()
 for(let j=0;j<a.length;j++)for(let n=2;n<=8&&j+n<=a.length;n++){
  const key=signature(a.slice(j,j+n))
  if(seen.has(key))return true
  seen.add(key)
 }
 return false
})
function detailsFor(i,j,n){
 let a=seqs[i][2],offset=lessons[i][1]
 return labels(i,j,n)+'<div class="index">Term indices '+(offset+j)+'–'+(offset+j+n-1)+(ambiguous[i]?' · First matching stretch shown':'')+'</div>'+
 (j+n<a.length?'<div class="next"><b>Next term · '+a[j+n]+'</b><small>'+reason(i,j+n)+'</small></div>':'<p>End of the included stretch. See the OEIS entry for more terms.</p>')
}
function lesson(i,pos){
 let [name,id,vals,,,rule]=seqs[i], [group,offset,formula,example,idea,relative]=lessons[i],ex=handExamples().get(i)
 let j=pos??(origin==='why'&&handMatches(selected()).has(i)?handMatches(selected()).get(i)+chosen.length:ex?ex.j+ex.cards.length:Math.min(4,vals.length-1))
 j=Math.min(vals.length-1,Math.max(0,j))
 let isTrial=state.focus===i,canBorrow=!state.focusUsed&&!state.patterns.includes(i)&&state.casts>0&&state.mode==='battle'
 let actionText=(indexAvailable()?btn('equip:'+i+':'+Math.min(j,vals.length-3),'Index from '+pretty(vals[Math.min(j,vals.length-3)]),'primary'):'')+(canBorrow?btn('borrow:'+i,isTrial?'Cancel trial':'Trial in Numbers','basic'):'')
 let castText=ex&&(!indexed()?active(i):i===state.lens)&&state.casts&&state.mode==='battle'?btn('playex:'+i,'Select '+joinTerms(vals.slice(ex.j,ex.j+ex.cards.length)),'primary'):''
 popup(name,`<div class="lessonnav">${btn('return',origin==='why'?'Your selection':origin==='reward'?'Rewards':'Codex','link')}${ref(i)}</div>
 <p>${rule}</p>${canLink()?btn('atlas:'+i,'Explore connections','link'):''}${abilityNote(i)}<div class="studybox"><div class="formula">${formula}</div>
 <div class="stepper">${btn('step:'+i+':'+(j-1),'−','step','Previous term',!j)}
 <div class="stepvalue">a(${offset+j}) = ${vals[j]}</div>
 ${btn('step:'+i+':'+(j+1),'+','step','Next term',j===vals.length-1)}</div>
 ${labels(i,j,1,true).replace('class="following"','class=""')}
 <div class="math">${reason(i,j)}</div>${picture(i,j)}</div>
 <div class="choices">${btn('quiz:'+i,'Predict a term','basic')}${actionText}${castText}</div>
 <small>${state.patterns.includes(i)?'Equipped for this run.':studyStatus()}</small>
 <h3>Worked example</h3><p>${example}</p><h3>How it connects</h3><p>${idea}</p>
 ${inPool(relative)?btn('related:'+relative,icon('book')+' Explore '+seqs[relative][0],'link'):''}
 <div class="micro statshead">Numbers mode <span>Before suits</span></div>
 <div class="payoffs">${[2,3,4].map(n=>'<div>'+n+' cards<aside>'+amounts(payoff(i,n))+'</aside></div>').join('')}</div>
 `,group+' · '+(active(i)?isTrial?'Trial active':'Equipped':'Study'))
}
function why(){
 origin='why'
 let cards=selected(),values=cards.map(c=>c.v),n=cards.length,m=match(cards)
 let found=[...handMatches(cards)].sort(([i],[j])=>Number(active(j))-Number(active(i)))
 if(indexed())found=found.filter(([i])=>i===state.lens||active(i)).sort(([i],[j])=>Number(j===state.lens)-Number(i===state.lens))
 if(indexed()&&!m)found=[]
 let main=m?'<div class="total"><b>Cast total</b>'+amounts(m)+'</div>':''
 if(m){
  let base=m.hits.map(i=>parts(i,n))
  let rest={dmg:m.dmg+m.penalty+(m.fatigue||0)-base.reduce((t,f)=>t+f.dmg,0),block:m.block+(m.tiredBlock||0)-base.reduce((t,f)=>t+f.block,0)}
  main+='<small>Includes '+rest.dmg+' damage and '+rest.block+' block from cards, relics, abilities and other bonuses. After armor, this deals '+m.loss+' damage.</small>'
  if(indexed()){
   let bonus=indexBonus(cards)
   main+='<p>Index bonuses · +'+bonus.dmg+' damage, +'+bonus.block+' block. Equipped spells add 2 of each. Three or more cards including a term ≥ 100 add 3 damage.</p>'
  }
  if(typeof mathNotes==='function')main+=mathNotes(m)
  if(typeof counterLine==='function')main+=counterLine(m)
  if(fxText(m.fx))main+='<div class="spell"><b>On cast</b><small>'+fxText(m.fx)+'</small></div>'
 }
 if(!found.length){
  let possible=options().filter(o=>chosen.every(c=>o.ids.includes(c))).sort((a,b)=>a.ids.length-b.ids.length)[0]
  if(possible){
   let extra=visibleHand().filter(c=>possible.ids.includes(c.id)&&!chosen.includes(c.id)).map(c=>c.v)
   main+='<p>These terms leave a gap. Add <b>'+joinTerms(extra)+'</b> to complete '+names(possible)+'.</p>'+btn('complete:'+possible.ids.join(','),'Select '+joinTerms(possible.nums),'primary')
  }else{
   let near=[]
   for(let i of (indexed()?[state.lens]:state.patterns)){
    let a=seqs[i][2]
    for(let j=0;j<a.length;j++){
     let piece=a.slice(j,j+n)
     if(piece.length!==n)continue
     let left=values.slice(),missing=[]
     for(let x of piece){let p=left.indexOf(x);if(p===-1)missing.push(x);else left.splice(p,1)}
     if(missing.length===1){near.push(btn('related:'+i,'<section><b>'+seqs[i][0]+'</b><small>Replace '+left[0]+' with '+missing[0]+' to get '+joinTerms(piece)+'.</small></section>','line'));break}
    }
   }
   main+='<p>These cards do not form a consecutive stretch in '+(indexed()?seqs[state.lens][0]:'the included sequences')+'. Every repeated term needs another copy of its card.</p>'+near.slice(0,3).join('')+btn('hint','See hints','basic')
  }
 }
 for(let [i,j] of found){
  let a=seqs[i][2],next=a[j+n],extension=visibleHand().find(c=>!chosen.includes(c.id)&&c.v===next)
  let canTry=!indexed()&&!active(i)&&!state.focusUsed
  main+='<article class="explain"><div class="total"><b>'+seqs[i][0]+'</b>'+(m?.hits.includes(i)?amounts(parts(i,n)):'<small>Unequipped</small>')+'</div><p>'+seqs[i][5]+'</p>'+detailsFor(i,j,n)+abilityNote(i)+
  '<div class="lessonnav">'+btn('related:'+i,'Full lesson','link')+(canTry?btn('borrow:'+i,'Try once','basic'):extension&&(!indexed()||i===state.lens)&&m?.hits.includes(i)?btn('extend:'+extension.id,'Add '+next,'basic'):'')+'</div></article>'
 }
 popup(joinTerms(values),main,found.length?found.length+' matching '+(found.length===1?'sequence':'sequences')+' · '+(m?m.hits.length:0)+' active':'Check your hand')
}
function startQuiz(i){
 let a=seqs[i][2],j=3+roll(Math.min(8,a.length)-3)
 let x=a[j],choices=shuffle([...new Set([x,...shuffle([x+1,Math.max(0,x-1),x+2,2*a[j-1],a[j-1]+a[j-2]])])].slice(0,4))
 quiz={i,j,x,choices,wrong:[],solved:false}
 showQuiz()
}
function showQuiz(){
 let {i,j,x,choices,wrong,solved}=quiz,a=seqs[i][2]
 popup(seqs[i][0],`<p>Which number comes next under this rule?</p>
 <div class="strip">${a.slice(0,j).map(v=>'<span>'+v+'</span>').join('')}<span class="selected">${solved?x:'?'}</span></div>
 <div class="answers">${choices.map(v=>btn('answer:'+v,v,solved&&v===x?'primary':'basic',null,wrong.includes(v)||solved&&x!==v)).join('')}</div>
 ${solved?'<div class="next"><b>'+(quiz.revealed?'Answer':'Correct')+' · '+x+'</b><p>'+reason(i,j)+'</p>'+picture(i,j)+'</div><p>'+seqs[i][5]+'</p>':'<details '+(wrong.length?'open':'')+'><summary>'+(wrong.length?'Try again · Check the rule':'Show the rule')+'</summary><p>'+seqs[i][5]+'</p><small>'+lessons[i][2]+'</small></details>'}
 <div class="choices">${btn('related:'+i,'Full lesson','basic')}${solved?btn('random','Another sequence','primary'):btn('reveal','Explain answer','basic')}${btn('codex','Codex','link')}</div>
 <small>Practice leaves your hand and battle unchanged.</small>`,'Practice · '+practiced().filter(inPool).length+' / '+seqPool().length+' solved')
}
function studyAction(cmd){
 let [k,arg,param]=cmd.split(':'),i=Number(arg)
 switch(k){
 case 'filter':family=arg;savedScroll=0;codex(arg,true);break
 case 'learn':savedScroll=modal.scrollTop;lesson(i);break
 case 'related':lesson(i);break
 case 'preview':origin='reward';lesson(i);break
 case 'return':if(origin==='why')why();else if(origin==='reward')stage();else codex('All',true);break
 case 'step':lesson(i,Number(param));break
 case 'why':why();break
 case 'study':codex('In hand');break
 case 'rules':rules();break
 case 'borrow':{
  borrow(i);state.indexMode=false;state.preferIndex=false;sfx([440,659]);update()
  if(origin==='why')why();else lesson(i)
  break}
 case 'playex':{
  let ex=handExamples().get(i)
  if(ex){chosen=ex.cards.map(c=>c.id);op='';close();update()}
  break}
 case 'complete':chosen=arg.split(',').map(Number);op='';close();update();break
 case 'extend':chosen.push(i);op='';close();update();break
 case 'random':{
  let pool=shuffle(seqPool()).filter(x=>x!==quiz?.i)
  startQuiz(pool.find(x=>!practiced().includes(x))??pool[0]);break}
 case 'quiz':startQuiz(i);break
 case 'answer':
  if(quiz.solved)break
  // Recorded before `quiz.wrong` could be appended to, and before `practiced`
  // is set, so `firstTry` means what it says on a first-pick correct answer.
  if(i===quiz.x){observe(quiz.wrong.length===0,false);if(!practiced().includes(quiz.i)){meta.practiced=[...practiced(),quiz.i];save()}quiz.solved=true;sfx([392,523,659])}
  else{quiz.wrong.push(i);sfx([220,165])}
  showQuiz();break
 // A revealed answer is an observation too, and recording it is the point: a
 // host that only sees successes cannot tell a learner who knew the answer from
 // one who asked for it. `firstTry` is false by construction here.
 case 'reveal':observe(false,true);quiz.solved=true;quiz.revealed=true;showQuiz();break
 default:return false
 }
 return true
}
