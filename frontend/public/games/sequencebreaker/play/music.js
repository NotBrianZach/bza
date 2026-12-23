'use strict'
// One context shared with card sounds. Only the current cue and two recent
// decoded tracks stay in memory. A late fetch cannot replace a newer cue.
const score=(()=>{
 const tracks={
  garden:['The Rabbit Garden','Counting Gardens','The piano starts on Fibonacci scale degrees 1, 1, 2, 3, 5, 8, 13 in D minor. The last note drops an octave.'],
  forest:['Primeval','Primeval Forest','Count sixteenths from zero. The harp plucks on the primes 2, 3, 5, 7, 11 and 13.'],
  city:['Mirror Engine','Clockwork City','The Thue–Morse sequence moves a pluck left or right. Count the ones in the beat index in binary. Even goes left and low, odd goes right and high.'],
  rest:['A Room Between Numbers','Camp and rewards','At the end of each four-bar phrase the bells pick chord tones numbered 0, 1, 1, 2, 3 and 5, counting from the bottom.'],
  stars:['A Staircase of Stars','The Observatory','The high chimes land on steps 0, 1, 3, 6, 10 and 15. Listen for gaps growing by one sixteenth at a time.'],
  king:['Crown of Primes','The Last King','The crown marks the prime steps of each bar. Listen for the low drum on 3, 7 and 13 and a shorter knock on 2, 5 and 11.'],
  meridian:['The Stolen Hour','Lady Meridian','Each jump of Recamán’s sequence picks one of seven chord tones by remainder. A backward jump triggers a wooden click.'],
  serpent:['Tail into Teeth','Jade Ouroboros','A bar of 16 runs in groups of 3, 5 and 8. Listen for the low drums marking the start of each Fibonacci group.'],
  won:['Q.E.D.','Victory','The garden melody returns. Its last chord raises F to F-sharp, changing D minor into D major.'],
  lost:['Loose Ends','Defeat','The last four notes descend and turn back toward D. The piano leaves room for its echoes to die away.']
 }
 const cache=new Map(),positions=new Map()
 let unlocked=false,preview='',playing=null,request=0,wanted='',bus,local,failed='',ended=''
 const ending=k=>k==='won'||k==='lost'
 const level=()=>meta.musicVolume??35
 function cue(s){
  if(ending(s.mode))return s.mode
  if(s.mode!=='battle')return 'rest'
  return ({5:'king',10:'meridian',11:'serpent'})[s.foe]||['garden','forest','city','stars'][chapter(s.floor)]
 }
 const target=()=>preview||cue(state)
 const enabled=()=>meta.sound&&meta.music!==false&&level()>0&&!document.hidden
 const volume=()=>Math.pow(level()/100,1.36)*.82*(target()==='rest'?.8:1)
 function adjust(){
  if(bus)bus.gain.setTargetAtTime(volume(),audio.currentTime,.04)
  if(local)local.volume=volume()
 }
 function fade(){
  castMusic.silence()
  if(!playing)return
  let {key,source,gain,start}=playing,now=audio.currentTime
  if(!ending(key)&&!playing.preview)positions.set(key,(now-start)%source.buffer.duration)
  gain.gain.cancelScheduledValues(now)
  gain.gain.setTargetAtTime(0,now,.16)
  source.stop(now+.97)
  playing=null
 }
 function stop(){
  request++
  wanted=''
  fade()
  if(local){local.pause();local.removeAttribute('src');local.load()}
 }
 function status(){
  let key=target()
  if(!meta.sound)return 'Sound muted'
  if(meta.music===false||!level())return 'Music off'
  if(failed===key)return 'Audio unavailable · tap to retry'
  if(ended===key)return 'Finished'
  if(!local&&playing?.key!==key)return 'Loading · '+tracks[key][0]
  return (preview?'Preview':'In game')+' · '+tracks[key][0]
 }
 function report(){
  let el=document.getElementById('scoreStatus')
  if(el)el.textContent=status()
 }
 function finish(key,token){
  if(token!==request)return
  playing=null
  if(preview){preview='';sync();if(document.getElementById('tracklist'))player()}
  else {ended=key;report()}
 }
 async function start(key,token){
  let url='music/'+key+'.mp3'
  try{
   // Local file checkouts cannot fetch MP3 data through the HTTP API.
   if(location.protocol==='file:'){
    local??=new Audio()
    local.loop=!ending(key)
    local.src=url
    local.onended=()=>finish(key,token)
    adjust()
    await local.play()
    return
   }
   audio??=new AudioContext()
   if(audio.state!=='running')await audio.resume()
   if(token!==request)return
   if(!bus){bus=audio.createGain();bus.gain.value=volume();bus.connect(audio.destination)}
   let buffer=cache.get(key)
   if(!buffer){
    let res=await fetch(url)
    if(!res.ok)throw Error('Missing music')
    if(token!==request)return
    buffer=await audio.decodeAudioData(await res.arrayBuffer())
    if(token!==request)return
   }
   cache.delete(key);cache.set(key,buffer)
   if(cache.size>3)cache.delete(cache.keys().next().value)
   let source=audio.createBufferSource(),gain=audio.createGain(),now=audio.currentTime
   source.buffer=buffer;source.loop=!ending(key)
   source.connect(gain);gain.connect(bus)
   let offset=preview||ending(key)?0:positions.get(key)||0
   if(ending(key))source.onended=()=>finish(key,token)
   fade()
   gain.gain.value=0;gain.gain.setTargetAtTime(1,now,.13)
   source.start(now,offset)
   playing={source,gain,key,start:now-offset,preview:!!preview}
   report()
  }catch{
   if(token!==request)return
   fade();failed=key;wanted='';report()
  }
 }
 function sync(){
  if(!unlocked)return
  let key=target()
  if(ended&&ended!==key)ended=''
  if(!enabled()){if(wanted||playing)stop();report();return}
  adjust()
  if(wanted===key||ended===key||failed===key)return
  wanted=key;failed=''
  start(key,++request);report()
 }
 function unlock(e){
  if(!unlocked){unlocked=true;if(e.target?.closest?.('[data-cmd=sound]')&&meta.sound)return;sync()}
  else if(enabled()&&audio?.state==='suspended')audio.resume().catch(()=>{})
 }
 function leave(){
  if(preview){preview='';ended='';wanted='';sync()}
 }
 function fresh(){
  ended='';failed=''
  if(wanted||playing)stop()
  positions.clear()
 }
 function controls(){
  return '<div class="mixer">'+btn('music',meta.music===false?'Music off':'Music on','basic')+
   '<label>Volume <input id="scoreVolume" type="range" min="0" max="100" value="'+level()+'"></label><output id="scoreValue">'+level()+'%</output>'+
   btn('effects',meta.effects===false?'Effects off':'Effects on','basic')+'</div>'+
   '<div class="tuning">'+btn('castMusic',meta.castMusic===false?'Cast melodies off':'Cast melodies on','basic')+
   '<small>Sequence terms play in time with the music. The last three notes return one bar later.</small></div>'
 }
 function player(){
  let scroll=document.getElementById('tracklist')?modal.scrollTop:0
  let list=Object.entries(tracks).map(([key,[title,where,rule]])=>{
   let on=key===target()&&enabled()&&ended!==key&&failed!==key
   return btn('track:'+key,'<section><b>'+title+'</b><small>'+where+'</small></section><span>'+(on?(preview?'Return':'Playing'):'Play')+'</span>','line tune '+(on?'active':''))+
    (key===target()?'<p class="pattern">'+rule+'</p>':'')
  }).join('')
  popup('Music box',controls()+'<p id="scoreStatus" aria-live="polite">'+status()+'</p><small>Play a theme to see its pattern. Closing the music box returns you to the game score.</small><div id="tracklist">'+list+'</div>'+btn('returnSettings','Settings','basic full'),'The Observatory Suite')
  modal.scrollTop=scroll
 }
 function action(k,id){
  if(k==='jukebox'){player();return true}
  if(k==='returnSettings'){leave();settings();return true}
  if(!['music','effects','track','castMusic'].includes(k))return false
  if(k==='castMusic'){meta.castMusic=meta.castMusic===false;castMusic.silence()}
  if(k==='effects'){meta.effects=meta.effects===false}
  if(k==='music'){
   meta.music=meta.music===false
   if(meta.music){if(!level())meta.musicVolume=35}
   else {preview='';ended=''}
  }
  if(k==='track'){
   if(!Object.hasOwn(tracks,id))return true
   if(preview===id&&enabled()&&!failed){leave();player();return true}
   else {
    meta.sound=meta.music=true
    if(!level())meta.musicVolume=35
    preview=id;wanted='';ended=''
   }
  }
  failed='';sync();save()
  game.querySelector('header').outerHTML=head()
  if(document.getElementById('tracklist'))player()
  else settings()
  return true
 }
 document.addEventListener('input',e=>{
  if(e.target.id!=='scoreVolume')return
  meta.musicVolume=Number(e.target.value)
  document.getElementById('scoreValue').textContent=level()+'%'
  sync();report();save()
 })
 document.addEventListener('change',e=>{
  if(e.target.id==='scoreVolume'&&document.getElementById('tracklist')){
   player();document.getElementById('scoreVolume').focus({preventScroll:true})
  }
 })
 document.addEventListener('visibilitychange',sync)
 window.addEventListener('pagehide',stop)
 window.addEventListener('pageshow',sync)
 document.addEventListener('click',unlock,true)
 document.addEventListener('keydown',unlock,true)
 function spell(m){
  return enabled()&&playing?.key===cue({...state,mode:'battle'})&&castMusic.play(audio,bus,playing,m)
 }
 return {sync,action,leave,fresh,controls,cue,tracks,spell}
})()
