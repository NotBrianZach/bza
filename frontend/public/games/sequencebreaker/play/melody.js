'use strict'
// Read the same progressions and upper chord tones as compose.py. The actual
// decoded loop duration determines the beat, even with sample-rate conversion.
const castMusic=(()=>{
 const chords={d:[53,57,60,64],D:[50,57,62,65],b:[53,57,62,65],g:[50,53,58,62],
  a:[52,57,60,64],A:[52,55,61,64],s:[52,57,62,64],f:[53,57,60,67],
  c:[52,55,60,62],e:[52,55,58,62],p:[51,55,58,65]}
 const bars={garden:'DbfcdbgsbcdagbsA',forest:'gdbcgdfcbgdabcgA',city:'dabgDcbAgbfcdabs',
  rest:'bfcdgbsabcfdgbcs',stars:'dcbfgdbsfcdabgeA',king:'DpDAbgeAdbpAgbsA',
  meridian:'adgbadpAbcdgbpsA',serpent:'DcgbDcbAgbdabgsA'}
 const slot=n=>((n-1)%8+8)%8
 function terms(m){
  if(m.trans)return m.trans.out
  let i=m.hits[0],j=matches(m.nums).get(i)
  return j==null?m.nums:seqs[i][2].slice(j,j+m.nums.length)
 }
 function plan(key,values,position,duration){
  const line=bars[key],step=duration/(line.length*16)
  let first=Math.ceil((position+.025)/step)
  function note(n,index,answer){
   let cell=first+index+(answer?16:0),bar=Math.floor(cell/16)%line.length
   let k=slot(n),pitch=chords[line[bar]][k%4]+12+(k>=4?12:0)
   return {offset:cell*step-position,pitch,answer}
  }
  return values.map((n,i)=>note(n,i,false)).concat(values.slice(-3).map((n,i)=>note(n,i,true)))
 }
 let layer
 function silence(){
  if(!layer)return
  let {gain,nodes,ctx}=layer,now=ctx.currentTime
  gain.gain.setTargetAtTime(0,now,.023)
  for(let o of nodes)o.stop(now+.13)
  layer=null
 }
 function play(ctx,bus,track,m){
  if(!track||!bars[track.key]||track.preview||meta.castMusic===false)return false
  try{
   silence()
   let now=ctx.currentTime,events=plan(track.key,terms(m),now-track.start,track.source.buffer.duration)
   let gain=ctx.createGain(),nodes=[]
   layer={gain,nodes,ctx}
   gain.connect(bus)
   // A wooden pluck on direct spells, a bell partial on transformed spells.
   for(let {offset,pitch,answer} of events){
    let when=now+offset,hz=440*2**((pitch-69)/12)
    for(let [ratio,amp,release] of [[1,.205,.43],[m.trans?3.01:2,m.trans?.06:.038,.21]]){
     let o=ctx.createOscillator(),env=ctx.createGain()
     o.frequency.value=hz*ratio
     env.gain.setValueAtTime(.0001,when)
     env.gain.exponentialRampToValueAtTime(amp*(answer?.43:1)*(pitch>80?.76:1),when+.009)
     env.gain.exponentialRampToValueAtTime(.0001,when+release)
     o.connect(env);env.connect(gain);o.start(when);o.stop(when+release+.02)
     nodes.push(o)
    }
   }
   return true
  }catch{silence();return false}
 }
 function explain(m){
  if(meta.castMusic===false)return ''
  return '<div class="spell"><b>Cast melody · '+terms(m).map(n=>slot(n)+1).join(' · ')+'</b><small>Each term picks a position from 1 to 8, wrapping after 8. The last three notes answer a bar later if the battle continues.</small></div>'
 }
 return {plan,terms,play,silence,explain,bars,chords}
})()
