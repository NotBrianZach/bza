// A small JSON score followed by stereo Float32 audio for non-score material only.
const Projects=(()=>{
 const empty=()=>Array.from({length:data.length},()=>[])
 const must=ok=>{if(!ok)throw Error('Invalid or unsupported Organum project')}
 function validate(m){
  must(m?.format==='Organum/1'&&typeof m.name==='string'&&m.name.length<=70)
  must([1,2,4,8].includes(m.bars)&&Number.isInteger(m.bpm)&&m.bpm>=55&&m.bpm<=200)
  must([-1,0,1,2,3,4,5].includes(m.id)&&Number.isInteger(m.rate)&&m.rate>=8000&&m.rate<=192000)
  // Expand legacy seven-part projects without changing the audio byte order.
  if([m.levels,m.audio,m.events,m.mutes].every(a=>Array.isArray(a)&&a.length===7)){
   must(m.solo<7)
   while(m.events.length<data.length){
    m.events.push([]);m.levels.push(.85);m.audio.push(false);m.mutes.push(false)
   }
  }
  must([m.levels,m.audio,m.events,m.mutes].every(a=>Array.isArray(a)&&a.length===data.length))
  must(m.levels.every(v=>Number.isFinite(v)&&v>=0&&v<=1.25)&&[...m.audio,...m.mutes].every(v=>typeof v==='boolean'))
  must(Number.isInteger(m.solo)&&m.solo>=-1&&m.solo<data.length)
  m.events.forEach((r,k)=>must(Array.isArray(r)&&r.length<=512&&r.every(e=>NoteModel.valid(e,k,m.bars*4))&&r.reduce((v,e)=>v+e[2],0)<=512))
 }
 function pack(meta,layers){
  validate(meta)
  const bytes=new TextEncoder().encode(JSON.stringify(meta))
  const prefix=new DataView(new ArrayBuffer(4));prefix.setUint32(0,bytes.length,true)
  return new Blob([prefix,bytes,...layers.flat()],{type:'application/octet-stream'})
 }
 async function unpack(file){
  must(file.size>4&&file.size<=420000000)
  const n=new DataView(await file.slice(0,4).arrayBuffer()).getUint32(0,true)
  must(n<1500000&&n+4<=file.size)
  const meta=JSON.parse(await file.slice(4,4+n).text());validate(meta)
  const N=Math.round(meta.rate*240*meta.bars/meta.bpm)
  must(file.size===4+n+N*8*meta.audio.filter(Boolean).length)
  let offset=4+n
  const layers=[]
  for(const present of meta.audio){
   if(!present){layers.push(null);continue}
   let buf=new Float32Array(await file.slice(offset,offset+8*N).arrayBuffer())
   must(buf.every(a=>Number.isFinite(a)&&Math.abs(a)<256))
   layers.push([buf.subarray(0,N),buf.subarray(N)]);offset+=8*N
  }
  return {meta,layers}
 }
 async function describe(){
  const name=$('songName').value.trim()||titleOf(session)
  const meta={format:'Organum/1',name,...roll.synth(),events:events||empty(),levels,solo,mutes:data.map((_,k)=>silenced.has(k)),audio:[],heard:tracks.map(a=>Takes.of(a)||null)}
  const layers=[]
  for(let k=0;k<data.length;k++){
   const row=meta.events[k]
   let pcm=tracks[k]
   if(pcm&&row.length)pcm=(await roll.task({...roll.synth(),k,pcm,before:row,after:[]})).pcm
   meta.audio.push(!!pcm)
   if(pcm)layers.push(pcm)
  }
  return {meta,layers}
 }
 async function encode(){
  const {meta,layers}=await describe()
  return {name:meta.name,file:pack(meta,layers)}
 }
 async function install(meta,layers){
  const {name,events:notes,id,levels:mixLevels,solo:soloIndex,bpm:tempo,bars:count,mutes}=meta
  const pcm=[]
  for(let k=0;k<data.length;k++){
   let base=layers[k]
   if(base&&rate!==meta.rate){
    const n=Math.round(rate*240*count/tempo)
    base=base.map(a=>Float32Array.from({length:n},(_,h)=>{
     const x=h*a.length/n,j=Math.floor(x)
     return a[j]+(a[(j+1)%a.length]-a[j])*(x-j)
    }))
   }
   if(notes[k].length)base=(await roll.task({id,k,bpm:tempo,bars:count,rate,before:[],after:notes[k],pcm:base})).pcm
   Takes.keep(base,meta.heard?.[k]);pcm.push(base)
  }
  await connectMixer()
  if(session<0)home=snapshot();else if(session<PROJECT)partsCache[session]=snapshot()
  tx({op:'stop'});running=false;cycle=0;undoTake=null
  session=PROJECT;projectVoice=id;projectName=name;tracks=pcm;events=notes;levels=mixLevels;solo=soloIndex
  silenced=new Set(mutes.flatMap((v,j)=>v?[j]:[]));bpm=tempo;bars=count;notice='';metro=false
  $('bpm').value=bpm;$('bars').value=bars;$('songName').value=name
  $('channels').querySelectorAll('input').forEach((a,k)=>a.value=levels[k]*100)
  tx({op:'setup',bars,bpm});tracks.forEach((pcm,k)=>tx({op:'load',k,pcm}))
  tx({op:'click',on:false});mix()
  $('saved').textContent='Use Compositions to save a new version.'
  $('demos').textContent='Demos'
  free=true;select(Math.max(0,events.findIndex(a=>a.length)));setView(false)
  roll.choose(i);$('shelf').close()
 }
 function database(){
  return new Promise((yes,no)=>{
   const r=indexedDB.open('organum-compositions',1)
   r.onupgradeneeded=()=>r.result.createObjectStore('songs',{autoIncrement:true})
   r.onsuccess=()=>yes(r.result);r.onerror=()=>no(r.error)
  })
 }
 async function access(mode,fn){
  const db=await database()
  try{return await new Promise((yes,no)=>{
   const tr=db.transaction('songs',mode),request=fn(tr.objectStore('songs'))
   tr.oncomplete=()=>yes(request.result);tr.onabort=()=>no(tr.error)
  })}finally{db.close()}
 }
 const status=msg=>$('shelfStatus').textContent=msg
 async function list(){
  $('versions').replaceChildren()
  try{
   const keys=await access('readonly',s=>s.getAllKeys())
   for(let key of keys.reverse()){
    const b=document.createElement('button')
    b.textContent=key[1]+' · '+new Date(key[0]).toLocaleString()
    b.onclick=()=>openFile(()=>access('readonly',s=>s.get(key)))
    $('versions').append(b)
   }
  }catch{status('Browser storage unavailable. Download a project file instead.')}
 }
 let pending=false
 async function run(fn){
  if(pending)return
  pending=true;status('Working…');$('shelf').querySelectorAll('button').forEach(b=>b.disabled=true)
  try{await fn()}catch(e){status(e.message||'Could not complete that operation. Try downloading a file.')}
  finally{pending=false;$('shelf').querySelectorAll('button').forEach(b=>b.disabled=false)}
 }
 function openFile(get){
  if(session===PROJECT&&!confirm('Open a different project? Save a version first to keep any unsaved edits.'))return
  run(async()=>{const {meta,layers}=await unpack(await get());await install(meta,layers)})
 }
 $('projects').onclick=()=>{
  if(roll.setBusy()||busy)return
  $('songName').value=titleOf(session);$('newSetup').hidden=true
  $('shelf').showModal();status('Saved versions');list()
 }
 $('saveSong').onclick=()=>run(async()=>{
  const {name,file}=await encode()
  await access('readwrite',s=>s.add(file,[Date.now(),name]))
  if(session===PROJECT)projectName=name
  status('Saved in this browser.');await list()
 })
 $('downloadSong').onclick=()=>run(async()=>{
  const {file,name}=await encode(),a=document.createElement('a')
  a.href=URL.createObjectURL(file);a.download=name.replace(/[^a-z0-9_-]/gi,'_')+'.organum';a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),30000);status('Project file ready.')
 })
 $('importSong').onclick=()=>$('songFile').click()
 $('songFile').onchange=e=>{let f=e.target.files[0];if(f)openFile(()=>f);e.target.value=''}
 $('blankSong').onclick=()=>{$('newSetup').hidden=false;$('songName').value='Untitled'}
 $('makeSong').onclick=()=>{
  if(session===PROJECT&&!confirm('Start a new composition? Unsaved changes to this project will be lost.'))return
  run(()=>install({name:$('songName').value.trim()||'Untitled',events:empty(),id:-1,levels:data.map(()=>.85),solo:-1,bpm:clip(round(+$('songTempo').value||110),55,200),bars:+$('songBars').value,mutes:data.map(()=>false)},data.map(()=>null)))
 }
 $('shelf').oncancel=e=>{if(pending)e.preventDefault()}
 $('backRoll').onclick=()=>$('shelf').close()
 return {pack,unpack,validate,describe,install}
})()
