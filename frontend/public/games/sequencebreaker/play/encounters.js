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
 let info=[6,8,10,16].includes(state.foe)?'Sum '+pretty(sum)+' · ':''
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
 'Plan a different primary spell for every turn before you start. Transforming into a new sequence counts as naming that sequence, which is the cheapest way to find a fresh one late.',
 'Large ranks do the work. Double your highest card, or add one more term to a run, before you reach for a bigger spell.',
 'Look at the whole hand and split it into two casts of equal size before you play either. Two pairs are enough.',
 'Play your longest run last and redraw nothing you can cast. Bonus draws arrive after the cast is judged, so they do no harm.',
 'Check which suit is next before you redraw, and keep two cards of it. The suits come round every three turns.'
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
 let s=state,summit=s.floor===finalFloor()?[s.boss]:s.map?.[finalFloor()]?.map(n=>n.f)||[s.boss]
 const row=i=>{
  let f=foes[i]
  return btn('profile:'+i,portrait(i)+'<section><b>'+f[0]+(summit.includes(i)?' · Your boss':i===s.foe?' · Here':'')+'</b><small class="prize">'+seqs[f[4]][0]+' · '+f[5]+'</small><small>'+f[3]+'</small></section>','line rivalrow')
 }
 popup('Bestiary','<p>Tap a foe for its counter and a tactical tip. '+(summit.length>1?'Two bosses wait at the top of this run, and your route decides which you face.':'Your final boss is chosen when the run begins.')+'</p><h3>Final bosses</h3>'+bosses.map(row).join('')+'<h3>On the climb</h3>'+[1,2,3,4,6,7,8,9].map(row).join(''),'The Last Observatory · '+(foes.length-1)+' foes')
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
// The map, drawn bottom to top like the tower it is: a row of fights, then the
// row of stops that leads out of them, up to the bosses. The same drawing serves
// the camp screen and the map button, so a stop can be picked straight off it.
//
// Rows are spread evenly across the width, and edges never cross in the engine,
// so straight lines between the centers never cross here either.
function routeMap(){
 let s=state,open=reachable(),last=finalFloor(),walked=[0,...(s.taken||[])],trod=s.trod||[]
 let choosing=s.mode==='road'&&s.ways&&s.way==null&&s.event==null&&!skillOptions().length
 let options=choosing?roads().map(([k])=>k):[],levels=[]
 for(let r=1;r<=last;r++){
  levels.push({key:r+':',r,nodes:s.map[r]})
  if(s.ways?.[r])levels.push({key:'w'+r+':',r,nodes:s.ways[r],stop:true})
 }
 const gap=s.ways?58:72,height=levels.length*gap
 const x=(l,i)=>(2*i+1)*50/l.nodes.length,y=l=>height-gap*(levels.indexOf(l)+.5)
 const went=(l,i)=>l.stop?trod[l.r-1]===i:l.r<=s.floor&&walked[l.r-1]===i
 // 'gone' is a column behind you that was never walked, 'shut' one ahead that
 // this route can no longer reach.
 const cls=(l,i)=>{
  let past=l.stop?l.r<s.floor||l.r===s.floor&&s.way!=null:l.r<=s.floor
  return went(l,i)?(!l.stop&&l.r===s.floor&&s.way==null||l.stop&&l.r===s.floor?'current':'done'):past?'gone':open.has(l.key+i)?'open':'shut'
 }
 let wires='',nodes=''
 levels.forEach((l,n)=>{
  let up=levels[n+1]
  l.nodes.forEach((node,i)=>{
   if(up)for(let j of up.stop?node.w:node.e){
    let from=cls(l,i),to=cls(up,j),state=went(l,i)&&went(up,j)?'done':['current','open','done'].includes(from)&&to==='open'?'open':'shut'
    wires+='<path class="'+state+'" d="M'+x(l,i)+' '+y(l)+'L'+x(up,j)+' '+y(up)+'"/>'
   }
   let c=cls(l,i),name=l.stop?stops[node.t][0]:(node.t==='elite'?'Elite ':'')+foes[node.f][0]
   let pick=l.stop&&l.r===s.floor&&options.includes(i)
   let title=(l.stop?'After floor ':'Floor ')+l.r+' · '+name+({current:' · You are here',done:' · Visited',gone:' · Passed by',shut:' · Out of reach'}[c]||'')
   nodes+=btn(pick?'way:'+i:l.stop?'stopinfo:'+node.t:'profile:'+node.f,l.stop?icon(stops[node.t][1]):portrait(node.f)+(node.t==='elite'?'<em>★</em>':''),'mapnode '+c+(l.stop?' stop':'')+(node.t==='boss'?' summit':node.t==='elite'?' elite':'')+(pick?' pick':''),title)
    .replace('<button ','<button style="left:'+x(l,i)+'%;top:'+y(l)+'px" ')
  })
  if(!l.stop)nodes+='<b class="mapfloor" style="top:'+y(l)+'px">'+l.r+'</b>'
 })
 return '<div class="routemap"><div class="mapfield" style="height:'+height+'px"><svg viewBox="0 0 100 '+height+'" preserveAspectRatio="none" aria-hidden="true">'+wires+'</svg>'+nodes+'</div></div>'
}
function mapLegend(){
 return '<div class="maplegend"><span>★ Elite</span>'+(state.ways?Object.values(stops).map(([name,key])=>'<span>'+icon(key)+name+'</span>').join(''):'')+'</div>'
}
function runMap(){
 let s=state,open=reachable(),shut=0
 for(let r=s.floor+1;r<=finalFloor();r++)shut+=(s.map?.[r]||[]).filter((_,i)=>!open.has(r+':'+i)).length
 popup('The Last Observatory',(s.map?routeMap()+mapLegend():'')+
  (shut?'<small class="prize">'+shut+' fight'+(shut===1?'':'s')+' can no longer be reached on this route.</small>':'')+
  '<p>'+(s.ways?'After each fight, choose one of the stops it leads to. The stop you pick decides who you can fight next. Two bosses wait at the top, and you will meet one of them.':'Every victory brings a reward and a market stop.')+'</p><p>★ is an elite. It has more health and a harder goal, and it pays an extra relic and more gold. Tap anything on the map to read about it.</p>'+
  btn('journal','Field journal','basic full')+btn('bestiary','Bestiary · '+(foes.length-1)+' foes','basic full'),'Run map · '+zone(s.floor)+' · Floor '+s.floor)
}
function stopInfo(t){
 popup(stops[t][0],'<div class="line item">'+icon(stops[t][1])+'<section><b>'+stops[t][0]+'</b><small>'+stops[t][2]+'</small></section></div>'+btn('map','Back to the map','basic full'),'Stop between floors')
}
// Choosing where to go after a fight.
const wallet=()=>'<div class="wallet">'+icon('heart')+' '+state.hp+' / '+state.max+' HP '+icon('coin')+' '+state.gold+' gold</div>'
function forkStage(){
 let s=state,next=s.map[s.floor+1]
 popup('Choose your path',wallet()+roads().map(([k,n])=>btn('way:'+k,icon(stops[n.t][1])+'<section><b>'+stops[n.t][0]+'</b><small>'+stops[n.t][2]+'</small><small class="prize">Then '+n.e.map(i=>(next[i].t==='elite'?'★ Elite ':'')+foes[next[i].f][0]).join(' or ')+'</small></section>','line item')).join('')+
  '<h3>The way up</h3>'+routeMap()+mapLegend(),'Floor '+s.floor+' cleared',true)
}
// What the chosen stop offers. The market is drawn by the camp screen itself.
function stopStage(){
 let s=state,here=stopHere()
 const pick=(cmd,title,text,off)=>btn(cmd,'<section><b>'+title+'</b><small>'+text+'</small></section>','line','',off)
 let head=here.t==='mystery'?'<h3 class="stophead">'+icon('eye')+' '+encounters[here.id][0]+'</h3>':''
 if(s.visited!=null)return head+'<div class="spell"><b>'+s.visited+'</b></div>'
 if(here.t==='rest')return head+pick('visit:0','Sleep','Heal up to '+campHeal()+' HP.',s.hp===s.max)+pick('visit:1','Train','Gain 8 max HP and heal 8 HP.')
 if(here.t==='forge')return head+pick('bench:0','Upgrade a card','Add 3 to its suit bonus.')+pick('bench:1','Remove a card','Take it out of your deck.')
 if(here.t==='chest')return head+pick('visit:0','Take the relic','You find out which one when you open the case.')+pick('visit:1','Take the gold','Gain 40 gold.')
 let [,text,choices]=encounters[here.id]
 return head+'<p>'+text+'</p>'+choices.map(([title,effect,,allowed],i)=>pick('visit:'+i,title,effect,!!allowed&&!allowed())).join('')
}
// Try a short consecutive stretch in the enemy's own sequence or a close counter.
// This is a preview only. It never changes the hand or spends a cast.
function suggestCounter(){
 if(!indexAvailable())return ''
 let f=state.foe,i=({2:5,6:0,8:3})[f]??foes[f][4],a=seqs[i][2],hand=state.hand
 for(let n of [3,2]){
  for(let j=0;j<=a.length-n;j++){
   let nums=a.slice(j,j+n)
   if(![9,17,18,19].includes(f)&&!counter(nums,[]))continue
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
