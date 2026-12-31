// Links that open a demo (#demo=copper-current) or a whole song (#song=…).
// The song is IN the link: nothing is uploaded, so there is nothing to expire.
const Links=(()=>{
 const LONGEST=32000,LARGEST=400000
 const slug=t=>t.toLowerCase().replace(/[^a-z0-9]+/g,'-')
 const cut=(v,d)=>Math.floor(v*10**d+1e-6)/10**d
 // Rounded down, so nothing passes the end of the loop or the most a track can hold.
 const note=([b,n,l,g,p,c,q])=>[cut(b,4),n,Math.max(.02,cut(l,4)),cut(g,3),+p.toFixed(2),+c.toFixed(3),...(q?[q.map(v=>+v.toFixed(3))]:[])]
 const through=(bytes,stream)=>new Blob([bytes]).stream().pipeThrough(stream).getReader()
 async function gather(reader,most){
  const parts=[];let size=0
  for(;;){
   const {done,value}=await reader.read();if(done)break
   size+=value.length
   // A few letters can unpack to gigabytes.
   if(size>most){reader.cancel();throw Error('too large')}
   parts.push(value)
  }
  return new Uint8Array(await new Blob(parts).arrayBuffer())
 }
 async function pack(m){
  const text=JSON.stringify([1,m.name,m.id,m.bpm,m.bars,m.solo,m.mutes.map(Number),m.levels.map(v=>+v.toFixed(2)),m.events.map(r=>r.map(note))])
  const bytes=await gather(through(new TextEncoder().encode(text),new CompressionStream('deflate-raw')),Infinity)
  let s='';for(const b of bytes)s+=String.fromCharCode(b)
  return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')
 }
 async function unpack(s){
  if(s.length>LONGEST)throw Error('too large')
  const bytes=Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0))
  const [v,name,id,bpm,bars,solo,mutes,levels,events]=JSON.parse(new TextDecoder().decode(await gather(through(bytes,new DecompressionStream('deflate-raw')),LARGEST)))
  if(v!==1)throw Error('newer')
  const meta={format:'Organum/1',name,id,rate:48000,bpm,bars,solo,levels,events,mutes:mutes.map(Boolean),audio:Array(events.length).fill(false)}
  Projects.validate(meta)
  return meta
 }
 return {LONGEST,slug,pack,unpack}
})()
const Sharing=(()=>{
 // The page around the game, when there is one: that is the address people see.
 function address(hash){
  let at=location
  try{if(top!==self&&top.location.href)at=top.location}catch{}
  return at.origin+at.pathname+at.search+hash
 }
 const demoLink=id=>address('#demo='+Links.slug(catalog[id][0]))
 function show(title,url,text){
  $('shareTitle').textContent=title;$('shareNote').textContent=text
  $('shareUrl').value=url;$('shareUrl').hidden=$('copyLink').hidden=!url;$('copyLink').textContent='Copy link'
  if(!$('sharing').open)$('sharing').showModal()
  if(url){$('shareUrl').focus();$('shareUrl').select()}
 }
 $('copyLink').onclick=async()=>{
  $('shareUrl').select()
  try{await navigator.clipboard.writeText($('shareUrl').value);$('copyLink').textContent='Copied'}
  catch{$('copyLink').textContent=document.execCommand('copy')?'Copied':'Press Ctrl or ⌘ + C'}
 }
 let making=false
 async function song(){
  if(making||changing||busy||armed>=0||roll.setBusy())return
  making=true;clearKeys();show('Making the link…','','')
  try{
   const {meta}=await Projects.describe()
   // What was played live goes in as notes. What came from elsewhere cannot.
   const lost=[];let heard=false
   meta.audio.forEach((on,k)=>{
    if(!on)return
    const row=[...meta.events[k],...(meta.heard[k]||[])]
    if(!meta.heard[k]||row.length>512||row.reduce((v,e)=>v+e[2],0)>512)return lost.push(data[k][0])
    meta.events[k]=row;heard=true
   })
   if(!meta.events.some(r=>r.length))return show('Nothing to link yet','',lost.length
    ?'This recording is audio with no notes kept beside it, and audio is too large for a link. Use Download .organum in Compositions to send it.'
    :'Record a loop with R, or add notes in the piano roll, then share it.')
   const left=lost.length?' It leaves out the audio on '+lost.join(', ')+'. Download .organum in Compositions to send that too.':''
   if(session>=0&&session<PROJECT&&!heard&&unchanged(session))return show('Share '+titleOf(session),demoLink(session),'Opens this demo, ready to play.'+left)
   const packed=await Links.pack(meta)
   if(packed.length>Links.LONGEST)return show('Too long for a link','','This song has too many notes. Use Download .organum in Compositions to send it.')
   show('Share '+meta.name,address('#song='+packed),'The whole song is inside this link. Later edits need a new one.'+(heard?' What you played live goes in as notes, so it can sound a little different.':'')+left)
  }catch(e){console.error(e);show('Could not make a link','','Try again, or use Download .organum in Compositions.')}
  finally{making=false}
 }
 const demo=id=>show('Share '+catalog[id][0],demoLink(id),'Opens this demo, ready to play.')
 $('share').onclick=$('shareSong').onclick=song
 $('closeShare').onclick=()=>$('sharing').close()

 // ── Arriving. Sound needs a tap, so a link offers the song rather than starting it.
 let start=null
 async function arrive(){
  const [,kind,value]=location.hash.match(/^#(demo|song)=(.+)$/)||[]
  if(!kind)return
  start=null;$('arriveStatus').textContent=''
  try{
   if(kind==='demo'){
    const id=catalog.findIndex(c=>Links.slug(c[0])===value.toLowerCase())
    if(id<0)throw Error('unknown demo')
    const [title,tempo,key,text]=catalog[id]
    $('arriveTitle').textContent=title;$('arriveText').textContent=tempo+' BPM · '+key+' · '+text
    start=async()=>{await loadPiece(id);return session===id}
   }else{
    const meta=await Links.unpack(value)
    $('arriveTitle').textContent=meta.name||'Untitled'
    $('arriveText').textContent='A song made in Organum. '+meta.bpm+' BPM, '+meta.bars+(meta.bars>1?' bars, ':' bar, ')+meta.events.reduce((n,r)=>n+r.length,0)+' notes. Play it, then change anything: your copy is your own.'
    start=async()=>{
     if(session===PROJECT&&!confirm('Open the shared song? Save a version first to keep unsaved edits.'))return null
     initAudio();ac.resume();await restored;await connectMixer()
     await Projects.install(meta,data.map(()=>null))
     mute=false;$('sound').textContent='♪ Sound on';setView(true)
     if(total()){tx({op:'play'});running=true}
     controls();return true
    }
   }
  }catch(e){
   $('arriveTitle').textContent='This link does not open'
   $('arriveText').textContent=e.message==='newer'?'It was made with a newer Organum. Reload the page and try again.':'Part of it may be missing. Ask for it again, or play the demos.'
  }
  $('arrivePlay').hidden=!start
  if(!$('arrival').open)$('arrival').showModal()
 }
 $('arrivePlay').onclick=async()=>{
  if(!start||changing||busy)return
  $('arrivePlay').disabled=true;$('arriveStatus').textContent='Preparing…'
  let went=false
  try{went=await start()}catch(e){console.error(e)}
  $('arrivePlay').disabled=false
  $('arriveStatus').textContent=went===false?'Could not load it. Try again.':''
  if(went)$('arrival').close()
 }
 $('closeArrival').onclick=()=>$('arrival').close()
 addEventListener('hashchange',arrive);arrive()
 return {demo,song}
})()
