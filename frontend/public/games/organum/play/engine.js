// A single sample counter for all tracks. The input contains only the live synth.
class LoopEngine{
 constructor(rate,send){
  this.rate=rate;this.send=send;this.tracks=Array(13).fill(null)
  this.levels=Array(13).fill(.85);this.gain=this.levels.slice()
  this.pos=0;this.run=false;this.job=null;this.click=false;this.clock=0
 }
 command(d){
  const k=d.k
  if(d.op==='setup'){
   this.beats=d.bars*4;this.size=Math.round(this.rate*60*this.beats/d.bpm)
   this.pos=0;this.run=false
  }
  if(d.op==='mix')this.levels=d.levels
  if(d.op==='click')this.click=d.on
  if(d.op==='load')this.tracks[k]=d.pcm
  if(d.op==='arm'){
   if(this.job)return
   if(!this.run){this.run=true;this.pos=-Math.round(4*this.size/this.beats)}
   const at=this.pos<0?0:Math.ceil(this.pos*this.beats/this.size/4)*4
   this.job={k,mode:d.mode,wait:this.pos<0?-this.pos:Math.round(at*this.size/this.beats)-this.pos,
    count:0,peak:0,pcm:[new Float32Array(this.size),new Float32Array(this.size)]}
  }
  if(d.op==='finish'||d.op==='stop')this.finish()
  if(d.op==='stop'){this.run=false;this.pos=0}
  if(d.op==='play'){this.run=true;this.pos=0}
  this.report()
 }
 report(){
  this.send({type:'time',phase:this.pos/this.size,run:this.run,wait:this.job?Math.ceil(this.job.wait*this.beats/this.size):null,count:this.job?this.job.count/this.size:0})
 }
 finish(){
  let j=this.job;if(!j)return
  this.job=null
  if(j.count<.04*this.rate||j.peak<.00005){this.send({type:'empty',k:j.k});return}
  let previous=this.tracks[j.k]
  for(let c=0;c<2;c++){
   let a=j.pcm[c]
   for(let h=0;h<Math.min(160,j.count);h++)a[(this.pos-1-h+this.size)%this.size]*=h/160
   if(previous&&j.mode==='add')for(let h=0;h<this.size;h++)a[h]+=previous[c][h]
  }
  this.tracks[j.k]=j.pcm
  this.send({type:'take',k:j.k,pcm:j.pcm})
 }
 process(input,left,right){
  if(!this.run)return
  const N=this.size,beat=N/this.beats
  for(let h=0;h<left.length;h++){
   let s=this.pos,j=this.job,L=0,R=0
   if(s>=0){
    for(let k=0;k<this.tracks.length;k++){
     let tr=this.tracks[k];if(!tr)continue
     let dest=j&&j.wait===0&&j.mode==='replace'&&j.k===k?0:this.levels[k]
     let gain=this.gain[k]+=(dest-this.gain[k])*.012
     L+=tr[0][s]*gain;R+=tr[1][s]*gain
    }
   }
   if(this.click||s<0||(j&&j.wait>0)){
    let b=Math.floor((s+.5)/beat),z=(s-Math.round(b*beat))/this.rate
    if(z>=0&&z<.05){let c=.14*Math.sin(6.2831853*(b%4?980:1550)*z)*Math.exp(-105*z);L+=c;R+=c}
   }
   left[h]=L;right[h]=R
   if(j){
    if(j.wait>0)j.wait--
    else{
     let a=input[0]?.[h]||0,b=input[1]?.[h]??a,w=Math.min(1,j.count/160)
     j.pcm[0][s]=a*w;j.pcm[1][s]=b*w;j.count++;j.peak=Math.max(j.peak,Math.abs(a),Math.abs(b))
    }
   }
   if(++this.pos>=N)this.pos=0
   if(j&&j.count===N)this.finish()
  }
  this.clock+=left.length
  if(this.clock>=this.rate/30){this.clock=0;this.report()}
 }
}
if(typeof registerProcessor==='function')registerProcessor('organum-loop',class extends AudioWorkletProcessor{
 constructor(){super();this.engine=new LoopEngine(sampleRate,d=>this.port.postMessage(d));this.port.onmessage=e=>this.engine.command(e.data)}
 process(inputs,outputs){this.engine.process(inputs[0],outputs[0][0],outputs[0][1]);return true}
})
