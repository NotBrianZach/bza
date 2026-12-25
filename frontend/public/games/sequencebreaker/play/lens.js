'use strict'
const pretty=v=>v.toLocaleString('en-US')
const nAt=(i,page)=>lessons[i][1]+page
function fxText(f){
 const words={echo:'next damage',guard:'next block',bank:'block next turn',draw:'draw',weak:'weaken',burn:'burn',reflect:'reflect',heal:'heal',shift:'Shift',double:'Double',redraw:'Redraw',gold:'gold',returnCard:'Recover a card',shatter:'Shatter armor',pierce:'Pierce armor'}
 return Object.entries(f).filter(([,v])=>v).map(([k,v])=>['returnCard','pierce','shatter'].includes(k)?words[k]:k==='draw'?'Draw '+v:v+' '+words[k]).join(' · ')
}
function abilityNote(i){
 let [name,desc]=abilities[i]
 return '<div class="spell"><b>'+name+' · 3+ cards</b><small>'+desc+'</small></div>'
}
function effectStatus(){
 let s=state,items=[]
 if(s.burn)items.push(icon('fire')+' '+s.burn+' burn')
 if(s.reflect)items.push('Reflect '+s.reflect)
 if(s.weak)items.push('−'+s.weak+' attack')
 if(s.echo||s.guard)items.push('Next cast '+amounts({dmg:s.echo||0,block:s.guard||0}))
 if(s.bank)items.push('Banked '+s.bank)
 if(s.extra)items.push('Draw +'+s.extra)
 return items.length?btn('status',items.join(' · '),'conditions','Current combat effects'):''
}
function lensBar(){
 // Index is a College feature. Keep the element so the page grid still has its
 // row, but collapse it, rather than restating every responsive grid rule.
 if(!canIndex())return '<section class="lensbar collapsed"></section>'
 let s=state,i=s.lens,on=indexed(),m=match(selected()),list=m?.hits??(on?[i]:[])
 let f=m?.fx||{},fx=fxText(f)
 let description=fx||(!list.length?'Match consecutive terms':abilities[list[0]][1])
 let title=list.length?(fx?list.map(k=>abilities[k][0]).join(' + '):'3+ cards · '+abilities[list[0]][0]):'Number spells'
 if(m?.link>=0){title='✦ '+linkTitle(m.link);description=linkPay(m.link)+' · Why?'}
 else if(m?.notes.length){title=m.notes[0];description=fx||description}
 if(m?.fatigue||m?.tiredBlock){title='Repeat · −'+m.fatigue+' damage, −'+m.tiredBlock+' block';description='Switch primary spell to avoid this.'}
 return `<section class="lensbar">
 <div class="toggle">${btn('plain','Numbers',on?'':'on')}${btn('index',s.indexSpent?'Index used':'Index',on?'on':'','',!indexAvailable())}</div>
 <div class="dial">${btn('lenses',icon('book')+'<strong>'+(on?seqs[i][0]:s.indexSpent?'Spellbook':'Choose sequence')+'</strong><span>⌄</span>','picklens','Choose sequence')}
 ${on?'<div class="advance">'+btn('page:-1','−','','Previous index')+btn('pages','n = '+nAt(i,s.page),'position','Select starting index')+btn('page:1','+','','Next index')+'</div>':''}</div>
 ${btn(m?'why':'indexhelp','<section><b>'+title+'</b><span>'+description+'</span></section><i>?</i>','rider',title+' · '+description)}
 </section>`
}
function indexGuide(){
 popup('Two ways to cast',`<p><b>Numbers</b> uses the ranks printed in the corners. Equipped sequences and one trial spell per battle can score together.</p>
 <p><b>Index</b> turns each rank into a position in any of the ${seqs.filter((_,i)=>jobAllows(i)).length} sequences your scholar can reach. Choose a starting index for rank 1. Rank 2 takes the next term, rank 3 the one after, and so on.</p>
 <div class="exampleline">Factorials · start at n = 3<br>Rank 1 gives 3! = 6<br>Rank 2 gives 4! = 24<br>Rank 3 gives 5! = 120</div>
 <p>Use + and − to move the starting index, or tap n to jump. The deck rank wraps to the beginning after the last included term. A cast must still match actual consecutive values without wrapping. Shift and Double change the rank.</p>
 <p>You normally have <b>one indexed cast per turn</b>. Countering Lady Meridian refreshes it once. It uses a regular cast, then the hand switches back to Numbers. Change modes and sequences freely before casting. Equipped sequences add 2 damage and 2 block when indexed. A run of 3+ with a term of 100 or more adds 3 damage.</p>
 <p>Every matching spell triggers its own special effect at 3+ cards. Index casts must match the chosen sequence and can also trigger equipped spells.</p>
 ${abilityNote(state.lens)}<div class="choices">${btn('lenses','Choose sequence','primary')}${btn('rules','Combat rules','basic')}</div>`,'How to play')
}
function statuses(){
 let s=state,f=retaliation()
 popup('Combat effects',`<p>Burn deals ${Math.min(f.burn,s.life)} before the enemy attacks, then fades by 1. If the enemy survives, it attacks for ${intent()}, including any weakening.</p>
 <p>Your ${s.block} block prevents up to ${Math.min(intent(),s.block)} damage. Reflection returns ${f.reflect}. You would lose <b>${f.loss} HP</b> if you ended your turn now.</p>
 <p>Next cast adds ${s.echo||0} damage and ${s.guard||0} block. These bonuses last until used or the fight ends.</p>
 <p>Next turn begins with ${s.bank||0} banked block and ${s.extra||0} queued bonus draws. They fill open slots in your eight-card hand as space becomes available.</p>`,'Turn '+s.turn)
}
function defaultPage(i){
 let a=seqs[i][2]
 if(i===state.lens)return state.page
 if(i===18)return 3
 let j=a.findIndex(x=>x>=100)
 return j<0?0:Math.max(0,Math.min(a.length-5,j-2))
}
function sequencePicker(){
 let available=indexAvailable()
 // `jobAllows`, not `inPool`. The spellbook has always reached past the tier —
 // Index is a College feature and seeing a Doctorate sequence through it is the
 // point — but it must not offer another scholar's reserved sequences, because
 // `useLens` would refuse them and the row would be a button that does nothing.
 let open=seqs.map((_,i)=>i).filter(i=>jobAllows(i))
 popup(available?'Choose a sequence':'Spellbook',`<p class="guide">${available?'Project your ranks onto any sequence. Change freely before casting.':'Index refreshes next turn. Read the effects or plan a future cast.'}</p>
 <div class="lessonnav">${btn('indexhelp','How indexing works','link')}${btn('codex','Full codex','link')}</div>
 <label class="searchbox"><input type="search" id="lookup" placeholder="Name, effect, family or OEIS number" aria-label="Find a spell"></label><div id="spells"></div>`,(available?'One index cast this turn':'Index unavailable')+' · '+open.length+' spells')
 let field=$('lookup')
 function paint(){
  let fold=str=>str.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
  let q=fold(field.value.trim())
  let ids=open.filter(i=>fold([seqs[i][0],'A'+seqs[i][1],...abilities[i].slice(0,2),lessons[i][0]].join(' ')).includes(q))
  ids.sort((a,b)=>Number(b===state.lens)-Number(a===state.lens)||Number(state.patterns.includes(b))-Number(state.patterns.includes(a)))
  $('spells').innerHTML=ids.map(i=>{
   let [name,,a]=seqs[i],j=defaultPage(i),v=indexEffect(i,3)
   return btn(available?'equip:'+i:'related:'+i,'<section><b>'+name+(state.patterns.includes(i)?' ★':'')+'</b><div class="nums">'+a.slice(j,j+4).map(pretty).join(' · ')+'</div><small><strong>'+abilities[i][0]+'</strong> · '+abilities[i][1]+'</small></section><aside>'+amounts(v)+'</aside>','line lessonrow '+(i===state.lens?'active':''))
  }).join('')||'<p>No matches. Try “burn” or “digits”.</p>'
 }
 field.oninput=paint;paint()
}
function indexPages(){
 let s=state,i=s.lens
 popup(seqs[i][0],'<p>Choose the term for rank 1. Higher ranks move forward one term per step. The gold cell is the current start.</p><div class="pagegrid">'+seqs[i][2].map((x,j)=>btn('jump:'+j,'<small>n = '+nAt(i,j)+'</small><b>'+pretty(x)+'</b>',j===s.page?'on':'')).join('')+'</div><p>'+seqs[i][5]+'</p>'+btn('related:'+i,'Worked example','link'),'Starting index · A'+seqs[i][1])
}
function lensAction(cmd){
 let [k,arg,t]=cmd.split(':'),i=+arg,s=state
 switch(k){
 case 'indexhelp':indexGuide();return true
 case 'status':statuses();return true
 case 'lenses':origin='codex';sequencePicker();return true
 case 'pages':origin='codex';indexPages();return true
 case 'plain':s.indexMode=false;s.preferIndex=false;break
 case 'index':if(!indexAvailable())return true;s.indexMode=true;s.preferIndex=true;break
 case 'equip':if(!useLens(i,t==null?defaultPage(i):+t))return true;s.preferIndex=true;break
 case 'jump':if(!useLens(s.lens,i))return true;break
 case 'page':if(!useLens(s.lens,s.page+i))return true;break
 default:return false
 }
 op='';close();update();sfx([k==='plain'?392:523]);return true
}
