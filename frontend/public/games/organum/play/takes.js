// A take is recorded as audio, which is too large for a link. So what was played
// is also written down as notes for the piano roll's voices, and a link has those.
// They are kept beside the audio they belong to, so undoing one undoes the other.
const Takes=(()=>{
 const kept=new WeakMap,STEADY=[1,3,4,6]
 // Measured, so that a note is as loud as the take it stands for.
 const LOUD=[.08,.33,.097,.24,.45,.075,.35,...extensions.map(()=>.145)]
 let row=[],held=null,start=null
 const loop=()=>bars*240000/bpm
 const midi=hz=>clip(round(69+12*Math.log2(hz/440)),24,96)
 // The live controls, as the three knobs a note has.
 function knobs(){
  const [m,n]=metrics(),d=NoteModel.knobs[i]
  if(i>=7)return [m,n,p]
  return [[m,n/100,p],[hypot(x,y),hypot(u,v),x*u+y*v],[2*x-1,n,1+.75*p],[m,n,p],[3*x-1.5,3*y-1.5,p],[m,n,1+.75*p],[2*y-1,1.4*(x-.5),p]][i]
   .map((v,j)=>clip(d[j][3]?round(v):v,d[j][1],d[j][2]))
 }
 const add=(ms,hz,sec,pan,gain,q)=>row.push([ms,midi(hz),sec*1000,gain,clip(pan,-1,1),.35,q])
 function let_go(){
  if(!held)return
  const {ms,hz,q}=held,sec=(performance.now()-ms)/1000;held=null
  if(sec>.03)add(ms,hz,sec,0,LOUD[i],q)
 }
 /** One struck sound. */
 function strike(hz,sec,pan=0){if(armed===i)add(performance.now(),hz,sec,pan,LOUD[i],knobs())}
 /** Every frame: is a steady sound on, and at what pitch? */
 function sing(on,hz){
  if(armed!==i||!STEADY.includes(i)||!on)return let_go()
  if(held&&midi(held.hz)!==midi(hz))let_go()
  held??={ms:performance.now(),hz,q:knobs()}
 }
 function arm(){row=[];held=null;start=null}
 /** The engine says how far a take has got, which gives when it began to the sample. */
 function clock(d){if(armed>=0&&d.wait===0&&!start&&d.count>0)start=[performance.now()-d.count*loop(),((d.phase-d.count)%1+1)%1]}
 function finish(d,before){
  let_go()
  if(d.type==='take'&&start){
   const beats=bars*4,beat=ms=>ms/loop()*beats
   const notes=row.filter(e=>e[0]+e[2]>start[0]&&e[0]>start[0]-60&&e[0]<start[0]+loop()).map(([ms,n,len,...rest])=>
    [(start[1]*beats+Math.max(0,beat(ms-start[0])))%beats,n,clip(beat(len),.05,beats),...rest])
   kept.set(d.pcm,[...(before?of(before)||[]:[]),...notes])
  }
  arm()
 }
 const of=pcm=>pcm&&kept.get(pcm)
 const keep=(pcm,notes)=>{if(pcm&&notes?.length)kept.set(pcm,notes)}
 return {strike,sing,arm,clock,finish,of,keep}
})()
