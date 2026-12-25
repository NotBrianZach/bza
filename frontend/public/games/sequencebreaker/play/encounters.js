'use strict'
function portrait(i){
 return '<span class="portrait f'+i+'"><span class="sprite"></span></span>'
}
function tell(){
 let s=state,q=threat(),m=match(selected()),f=foes[s.foe],hit=m?.counter
 let line=s.broken?'Countered':hit?'✓ '+q.result:m?.penalty?'Half damage':q.result
 let label=q.goal
 if(s.foe===4&&!q.bonus&&!s.broken)line=hit?'✓ Held at zero':'Hold at zero'
 if(s.foe===10&&hit)line='✓ Index restored'
 let style=s.broken||hit?' met':m&&q.open?' miss':''
 return btn('enemy','<small>Turn '+s.turn+' · '+f[5]+'</small><b>'+label+'</b><span>'+line+' ›</span>','tell'+style,'Enemy pattern · '+label+' · '+line)
}
function counterLine(m){
 if(state.broken||!threat().open)return ''
 let sum=m.nums.reduce((a,b)=>a+b,0)
 let info=[6,8,10].includes(state.foe)?'Sum '+pretty(sum)+' · ':''
 return '<small class="outcome '+(m.counter?'yes':'')+'">'+info+(m.counter?'✓ '+threat().result:m.penalty?'Folded · −'+m.penalty+' damage':'Misses counter')+'</small>'
}
const tactics=[
 '',
 'Switch to Numbers and try 1, 2, 3. Later you can follow the targets with Fibonacci in Index.',
 'The difference between successive squares is odd. Try the Odds sequence to find a border.',
 'Cast the current triangular term with its neighbors, or take the smaller hand and use draw effects to refill.',
 'Select Evens and move the starting index until one card shows the target.',
 'Use a cheap pair to break the armor before spending your high damage cards.',
 'Fibonacci and Primes both contain 3 and 5. These make 8 together. A pair of 1s works too.',
 'Two separate pairs will not stop the heal. Try splitting a four-card play into a triple and a spare card.',
 'Two odd cards make an even total. Two consecutive counting numbers make an odd total.',
 'Suits stay the same when you switch sequences. Look for one of each, then use Shift to fill a gap.',
 'A cast worth 1 and 2 can answer the second jump to 3. A successful Index cast lets you change spells and index again if you still have a cast.',
 'Find adjacent ranks in your hand and dial Fibonacci to align them with the two marked values. Your cast can include other terms too.',
 'Index Primes and cast two or three adjacent terms. Every value has to be prime, so drop any 1 from the selection — 1 has only one divisor and will not pass.',
 'Any transform works, so pick the cheapest. Differences on three rising cards is usually available, and Second differences on four.',
 'Dial Motzkin and read the term for this turn, then match it. The walk rises and falls, so the target does not climb steadily — check it each turn.',
 'Plan a different primary spell for every turn before you start. Transforming into a new sequence counts as naming that sequence, which is the cheapest way to find a fresh one late.'
]
function enemyInfo(){
 let s=state,q=threat(),f=foes[s.foe],i=f[4],m=match(selected()),forecast=retaliation()
 let rows=options().filter(x=>x.counter&&chosen.every(id=>x.ids.includes(id))).slice(0,3)
 let matchHelp=!s.broken&&q.open&&s.casts>0?'<h3>Counter with this hand</h3>'+(rows.length?rows.map(x=>btn('counterpick:'+x.ids.join(','),'<section><b>'+names(x)+'</b><div class="nums">'+x.nums.map(pretty).join(' · ')+'</div></section><aside>'+amounts(x)+'</aside>','line')).join(''):suggestCounter()||'<p>No counter fits the current selection. Try changing ranks, modes or your chosen sequence.</p>'):''
 popup((s.elite?'Elite ':'')+f[0],
 '<div class="rivalintro">'+portrait(s.foe)+'<section><b>'+f[5]+' · '+(s.broken?'Countered':q.goal)+'</b><small>Attack '+intent()+' · Armor '+s.armor+' · You would lose '+forecast.loss+' HP if you ended now.</small></section></div>'+
 '<p>'+q.detail+'</p>'+(q.trail.length?'<div class="trail">'+q.trail.map(pretty).join(s.foe===11?'  ·  ':'  →  ')+'</div>':'')+
 '<div class="spell"><b>'+seqs[i][0]+' · '+ref(i)+'</b><small>'+tactics[s.foe]+'</small></div>'+
 (m?counterLine(m):'')+matchHelp+
 '<p>Base attacks repeat '+f[2].join(' → ')+'. Floor, difficulty, enemy effects and weakening change the displayed attack.</p>'+
 '<div class="choices">'+btn('bestiary','Bestiary','basic')+btn('foelesson:'+i,'Study '+seqs[i][0],'basic')+btn('status','Combat effects','basic')+'</div>',(isBoss(s.foe)?'Final boss':'Enemy pattern')+' · Turn '+s.turn)
}
function bestiary(){
 let s=state
 const row=i=>{
  let f=foes[i]
  return btn('profile:'+i,portrait(i)+'<section><b>'+f[0]+(i===s.boss?' · Your boss':i===s.foe?' · Here':'')+'</b><small class="prize">'+seqs[f[4]][0]+' · '+f[5]+'</small><small>'+f[3]+'</small></section>','line rivalrow')
 }
 popup('Bestiary','<p>Tap a foe for its counter and a tactical tip. Your final boss is chosen when the run begins.</p><h3>Final bosses</h3>'+bosses.map(row).join('')+'<h3>On the climb</h3>'+[1,2,3,4,6,7,8,9].map(row).join(''),'The Last Observatory · 11 foes')
}
function profile(id){
 let f=foes[id],i=f[4]
 popup(f[0],'<div class="rivalintro">'+portrait(id)+'<section><b>'+f[5]+'</b><small>'+f[3]+'</small></section></div><p>'+tactics[id]+'</p><div class="spell"><b>'+seqs[i][0]+' · '+ref(i)+'</b><small>'+seqs[i][5]+'</small><small>'+joinTerms(seqs[i][2].slice(0,8))+'</small></div><div class="choices">'+btn('bestiary','Bestiary','basic')+btn('foelesson:'+i,'Study sequence','basic')+(id===state.foe?btn('enemy','Current turn','primary'):'')+'</div>',isBoss(id)?'Final boss':'Enemy')
}
// The result block, as a short spoiler-free thing somebody can paste.
//
// ── WHAT IT MUST NOT CONTAIN ──────────────────────────────────────────────
//
// A seed replays the whole climb, so a shared result naming the sequences, the
// boss or the route would hand the recipient the answers to the exact run that
// seed sets them. That is the line between a result worth posting and a spoiler:
// counts and shapes, never identities. No sequence names, no foe names, no goal
// names — a floor glyph says cleared, elite or fell, and nothing about what stood
// there.
//
// ── WHY GLYPHS ────────────────────────────────────────────────────────────
//
// The seeded daily already existed; what was missing was the thing that travels.
// A row of glyphs reads at a glance, survives being pasted where markup cannot
// render, and invites comparison without explanation. The floor row is the run's
// SHAPE, which is the part a seed makes comparable: two players on one daily
// walked the same map, so where they diverged and where they stopped is the
// conversation. A table of numbers would not do that.
function resultBlock(){
 let s=state,p=s.journey,won=s.mode==='won'
 let daily=s.seed&&s.seed===dailySeed()
 // One glyph per floor. `s.taken` records the column walked, which is what
 // distinguishes two runs of the same seed; a floor nobody reached is left as a
 // dot rather than marked lost.
 let glyphs=range(finalFloor(),r=>{
  if(r>s.floor)return '·'
  if(r===s.floor&&!won)return '✗'
  if(r===finalFloor())return '♛'
  let node=s.map?.[r]?.[r===1?0:(s.taken||[])[r-1]]
  return node?.t==='elite'?'★':'◆'
 }).join('')
 let tally=[s.seen.length+' sequences',s.castsMade+' casts',s.links.length+' links']
 if(p)tally.push(p.answered+' goals')
 return [
  'Sequencebreaker · '+(daily?'Daily '+dayKey():s.seed?'Seed '+seedCode(s.seed):'Free run'),
  grades[grade()][0]+' · '+levelName()+' · Floor '+s.floor+'/'+finalFloor(),
  glyphs,
  tally.join(' · '),
  'https://aireadalong.com/games/sequencebreaker',
 ].join('\n')
}
// Copy it, with a visible outcome either way.
//
// `navigator.clipboard` needs a secure context and a user gesture, and is absent
// entirely when the game is opened as a local file — which is half of where this
// game runs. So the fallback is not an error: it is the text itself, selectable,
// which is what somebody actually needs in order to share.
function shareResult(){
 let text=resultBlock()
 let show=copied=>popup(copied?'Copied':'Copy this',
  '<pre class="resultblock">'+text.replace(/&/g,'&amp;').replace(/</g,'&lt;')+'</pre>'+
  '<p>'+(copied?'Paste it anywhere.':'Clipboard unavailable here, so select the block and copy it.')+
  ' It names no sequence, no enemy and no route — only how far you got.</p>'+
  btn('close','Back','basic full'),'Your result')
 try{
  if(!navigator.clipboard)return show(false)
  navigator.clipboard.writeText(text).then(()=>show(true),()=>show(false))
 }catch{show(false)}
}
function runMap(){
 let s=state,open=reachable(),taken=[0,...(s.taken||[])]
 let rows=range(finalFloor(),r=>{
  let row=s.map?.[r]||[]
  let cells=row.map((n,i)=>{
   let here=r===s.floor&&i===s.at,walked=r<=s.floor&&taken[r-1]===i
   let mark=n.t==='boss'?icon('crown'):n.t==='elite'?'★':'●'
   // Past floors show only the node actually fought; an unwalked column behind
   // you is history that did not happen and is not worth drawing as a choice.
   let cls=here?'current':walked?'done':r<s.floor?'gone':open.has(r+':'+i)?'open':'shut'
   let label=n.t==='elite'?'Elite':n.t==='boss'?foes[n.f][0]:foes[n.f][0]
   return '<i class="'+cls+'" title="Floor '+r+' · '+label+'">'+mark+'</i>'
  }).join('')
  let zoneHead=s.stages===7&&[1,2,4,6].includes(r)?'<h3>'+zone(r)+'</h3><small>'+terrain[chapter(r)]+'</small>':''
  let f=s.route[r-1]||(r===finalFloor()?s.boss:row[0]?.f)
  return zoneHead+'<div class="line maprow"><b>'+r+'</b><span class="mapcells">'+cells+'</span>'+
   (f?btn('profile:'+f,foes[f][0],'link'):'')+'<aside>'+(r<s.floor?'Cleared':r===s.floor?'Here':'')+'</aside></div>'
 }).join('')
 let shut=[...(s.map||[]).entries()].reduce((a,[r,row])=>a+(row&&r>s.floor?row.filter((_,i)=>!open.has(r+':'+i)).length:0),0)
 popup('The Last Observatory',rows+
  '<p>★ is an elite · one extra relic and more gold, for more health and a harder goal. One enemy stands on each floor; the column decides whether you meet it as an elite, which goal it sets, and what you can still reach after.</p>'+
  (shut?'<small class="prize">'+shut+' node'+(shut===1?'':'s')+' can no longer be reached on this route.</small>':'')+
  '<p>Every victory brings a reward and a market stop.</p>'+btn('journal','Field journal','basic full')+btn('bestiary','Bestiary · 11 foes','basic full'),'Run map')
}
// Try a short consecutive stretch in the enemy's own sequence or a close counter.
// This is a preview only. It never changes the hand or spends a cast.
function suggestCounter(){
 if(!indexAvailable())return ''
 let f=state.foe,i=({2:5,6:0,8:3})[f]??foes[f][4],a=seqs[i][2],hand=state.hand
 for(let n of [3,2]){
  for(let j=0;j<=a.length-n;j++){
   let nums=a.slice(j,j+n)
   if(f!==9&&!counter(nums,[]))continue
   for(let card of hand){
    let page=wrap(j-card.v+1,a.length),cards=hand.map(c=>face(c,i,page))
    let groups=nums.map((_,k)=>cards.filter(c=>c.j===j+k))
    if(groups.some(g=>!g.length))continue
    let run=groups.map(g=>g[0])
    if(!counter(nums,run))continue
    return btn('align:'+i+':'+page+':'+run.map(c=>c.id).join(','),'<section><b>Try '+seqs[i][0]+' · n = '+nAt(i,page)+'</b><small>'+nums.map(pretty).join(' · ')+' · Preview this counter</small></section>','line')
   }
  }
 }
 return ''
}
