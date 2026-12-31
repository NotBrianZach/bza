// Shared transport, independent note editing. Roll coordinates are beats and MIDI pitches.
const roll = (() => {
 const row=22,beat=84,key=64,high=96,low=24
 let k=0,idx=-1,drag=null,working=false,history=[],future=[],monitor,previewId=0
 const el=$, grid=el('grid'),scroll=el('viewport'),blocks=el('blocks')
 const rows=()=>events[k],selected=()=>rows()[idx],snap=()=>+el('snap').value
 const tell=s=>el('seqStatus').textContent=s
 function task(payload){
  return new Promise((resolve,reject)=>{
   const w=new Worker('scores.js')
   w.onmessage=e=>{w.terminate();resolve(e.data)}
   w.onerror=()=>{w.terminate();reject(Error('Audio rendering failed'))}
   w.postMessage(payload)
  })
 }
 const synth=()=>({id:session===PROJECT?projectVoice:session,rate,bpm,bars})
 function renderGrid(){
  grid.style.width=(key+beat*4*bars)+'px'
  grid.style.setProperty('--snap',beat*snap()+'px')
  el('rule').innerHTML=Array.from({length:bars*4},(_,h)=>'<span>'+((h>>2)+1)+'.'+(h%4+1)+'</span>').join('')
  blocks.replaceChildren()
  rows().forEach((e,j)=>{
   const b=document.createElement('div');b.className='note'+(j===idx?' focus':'')
   b.dataset.index=j;b.textContent=noteLabel(e[1]);b.title=noteLabel(e[1])+' · '+e[2].toFixed(2)+' beats'
   b.append(document.createElement('i'));place(b,e);blocks.append(b)
  })
  inspect()
 }
 function place(b,e){b.style.left=e[0]*beat+'px';b.style.top=(high-e[1])*row+1+'px';b.style.width=Math.max(5,Math.min(e[2],4*bars-e[0])*beat)+'px'}
 function inspect(){
  const e=selected()
  el('selected').textContent=e?noteLabel(e[1])+' · '+data[k][0]:'Choose or add a note'
  el('noteValues').replaceChildren();el('knobs').replaceChildren()
  el('formula').textContent=e?NoteModel.formulas[k]:'The grid starts at beat 0. Live recordings stay as audio underneath the notes.'
  for(const n of ['remove','duplicate','audition'])el(n).disabled=!e
  if(!e)return
  function field(name,val,min,max,step,update,range=false){
   const label=document.createElement('label'),a=document.createElement('input'),read=document.createElement('output')
   label.textContent=name
   a.type=range?'range':'number';a.min=min;a.max=max;a.step=step;a.value=+val.toFixed(5)
   if(range){label.append(read);a.oninput=()=>read.value=a.value;a.oninput()}
   a.onchange=()=>{if(!a.value||working)return inspect();const v=clip(+a.value,min,max);let clone=structuredClone(rows());update(clone[idx],v);commit(clone,idx)}
   label.append(a);el(range?'knobs':'noteValues').append(label)
  }
  ;[['MIDI',24,96,1],['Start · beats',0,4*bars-.001,.01],['Length',.02,bars*4,.01],['Gain',0,.45,.005],['Pan',-1,1,.01]].forEach(([name,l,h,step],j)=>{
   let pos=[1,0,2,3,4][j];field(name,e[pos],l,h,step,(a,v)=>a[pos]=j===0?round(v):v)
  })
  const q=e[6]||NoteModel.defaults(k,e[5])
  NoteModel.knobs[k].forEach(([name,l,h,step],j)=>field(name,q[j],l,h,step||.01,(a,v)=>{a[6]=q.slice();a[6][j]=v},true))
 }
 function state(){return {row:rows(),idx}}
 async function commit(next,pick,action='edit'){
  if(working)return
  if(next.length>512||next.reduce((v,e)=>v+e[2],0)>512){tell('Track limit reached');renderGrid();return}
  const prior=state();working=true;tell('Rendering…')
  try{
   const {pcm}=await task({...synth(),k,before:rows(),after:next,pcm:tracks[k]})
   if(action==='undo'){future.push(prior);history.pop()}
   else {history.push(prior);if(history.length>60)history.shift();if(action==='redo')future.pop();else future=[]}
   Takes.keep(pcm,Takes.of(tracks[k]))
   events[k]=next;idx=pick;undoTake=null;replace(k,pcm);renderGrid();summary()
   if(!running&&selected())hear(selected())
  }catch(e){tell(e.message);renderGrid()}
  finally{working=false}
 }
 function summary(){tell(rows().length+' notes · '+bpm+' BPM · '+bars+' bars');el('seqUndo').disabled=!history.length;el('seqRedo').disabled=!future.length}
 async function hear(note){
  let id=++previewId
  try{
   ac.resume()
   let e=note.slice();e[0]=0;e[2]=Math.min(2,e[2])
   let {pcm}=await task({...synth(),bars:1,k,before:[],after:[e]})
   if(id!==previewId||!pcm)return
   if(monitor)monitor.stop()
   let buf=ac.createBuffer(2,pcm[0].length,rate)
   pcm.forEach((ch,j)=>buf.copyToChannel(ch,j))
   monitor=ac.createBufferSource();monitor.buffer=buf;monitor.connect(master);monitor.start()
  }catch{tell('Preview unavailable')}
 }
 function choose(n){
  k=n;idx=-1;history=[];future=[];el('seqTrack').value=n;renderGrid();summary()
  const first=rows()[0]
  scroll.scrollTop=Math.max(0,(high-(first?.[1]||60))*row-scroll.clientHeight/2)
  scroll.scrollLeft=0
 }
 function setBusy(){return working||!!drag}
 function open(){
  if(busy||changing||armed>=0)return
  clearKeys();active.clear();until=0;el('desk').hidden=true
  initAudio();ac.resume()
  restored.then(()=>{
   if(armed>=0||changing)return
   if(!events)events=data.map(()=>[])
   if(!el('studio').open)el('studio').showModal()
   choose(i)
  })
 }
 function position(e){
  let box=blocks.getBoundingClientRect()
  return [clip(round((e.clientX-box.left)/beat/snap())*snap(),0,bars*4-snap()),clip(high-Math.floor((e.clientY-box.top)/row),low,high)]
 }
 blocks.onpointerdown=e=>{
  if(working||drag||e.button!==0)return
  const b=e.target.closest('.note')
  if(!b){
   const [at,pitch]=position(e)
   commit([...rows(),[at,pitch,Math.min(4*bars-at,Math.max(.5,snap())),.09,0,.35]],rows().length)
   return
  }
  e.preventDefault();idx=+b.dataset.index
  blocks.querySelector('.focus')?.classList.remove('focus');b.classList.add('focus')
  inspect();blocks.setPointerCapture(e.pointerId)
  drag={b,id:e.pointerId,start:e.clientX,top:e.clientY,edge:e.target.tagName==='I',next:structuredClone(rows())}
 }
 blocks.onpointermove=e=>{
  if(!drag||e.pointerId!==drag.id)return
  let n=drag.next[idx],orig=selected(),dx=(e.clientX-drag.start)/beat
  const quant=v=>round(v/snap())*snap()
  if(drag.edge)n[2]=clip(quant(orig[2]+dx),snap(),4*bars-n[0])
  else{
   n[0]=Math.abs(dx)<.025?orig[0]:clip(quant(orig[0]+dx),0,4*bars-snap())
   n[1]=clip(orig[1]+round((drag.top-e.clientY)/row),low,high)
  }
  place(drag.b,n)
 }
 blocks.onpointerup=e=>{
  if(!drag||drag.id!==e.pointerId)return
  let n=drag.next;drag=null
  if(JSON.stringify(n[idx])!==JSON.stringify(selected()))commit(n,idx)
  else if(!running)hear(selected())
 }
 blocks.onpointercancel=()=>{drag=null;renderGrid()}
 el('remove').onclick=()=>{if(selected())commit(rows().filter((_,j)=>j!==idx),-1)}
 el('duplicate').onclick=()=>{
  if(!selected())return
  let a=structuredClone(selected());a[0]=(a[0]+a[2])%(4*bars);commit([...rows(),a],rows().length)
 }
 el('audition').onclick=()=>hear(selected())
 el('seqUndo').onclick=()=>{let a=history.at(-1);if(a)commit(a.row,a.idx,'undo')}
 el('seqRedo').onclick=()=>{let a=future.at(-1);if(a)commit(a.row,a.idx,'redo')}
 el('seqTrack').onchange=e=>{if(setBusy())e.target.value=k;else choose(+e.target.value)}
 el('snap').onchange=()=>{if(!setBusy())renderGrid()}
 el('seqPlay').onclick=()=>{if(!setBusy())transport(false)}
 el('seqClose').onclick=()=>{if(!setBusy())el('studio').close()}
 el('studio').oncancel=e=>{if(setBusy())e.preventDefault()}
 el('studio').onclose=()=>{previewId++;if(monitor)monitor.stop()}
 el('studio').onkeydown=e=>{
  if(/INPUT|SELECT/.test(e.target.tagName)||setBusy())return
  let cmd=e.metaKey||e.ctrlKey
  if(e.key===' '){e.preventDefault();if(!e.repeat)transport(false)}
  if(cmd&&e.key.toLowerCase()==='z'){e.preventDefault();el(e.shiftKey?'seqRedo':'seqUndo').click()}
  if(e.key==='Delete'||e.key==='Backspace'){e.preventDefault();el('remove').click()}
 }
 data.forEach(([label],j)=>el('seqTrack').add(new Option(label,j)))
 for(let n=high;n>=low;n--){
  const b=document.createElement('button');b.textContent=noteLabel(n)
  if(b.textContent.includes('♯'))b.className='black'
  b.onclick=()=>hear([0,n,.7,.1,0,.35]);el('keyboard').append(b)
 }
 el('rollBtn').onclick=open
 function follow(){
  if(!el('studio').open)return
  el('seqPlay').textContent=running?'Stop':'Play'
  el('cursor').style.left=(key+beat*bars*4*clip(cycle))+'px'
 }
 return {open,follow,choose,setBusy,task,synth}
})()
