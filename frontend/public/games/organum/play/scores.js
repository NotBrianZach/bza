importScripts('voices.js','model.js')
// Original eight-bar scores. Times in quarter notes, pitches in MIDI units.
function score(id){
 const voices=Array.from({length:NoteModel.knobs.length},()=>[])
 function hit(k,b,n,len,amp,pan=0,color=.35){voices[k].push([b,n,len,amp,pan,color])}
 if(id>=3)return reel(id,voices)
 const chords=[
 [[45,60,64,67,71],[50,60,64,66,69],[43,59,62,66,69],[48,59,62,64,67],[45,60,64,67,71],[47,59,62,66,69],[50,60,64,66,69],[52,59,62,64,69]],
 [[38,57,61,64,66],[45,57,59,61,64],[47,54,57,61,62],[43,55,59,62,66],[42,54,57,61,64],[40,55,59,62,66],[43,55,59,61,62],[45,55,57,62,64]],
 [[42,57,61,64,68],[42,57,61,64,68],[38,57,61,62,66],[40,56,59,62,64],[42,57,61,64,68],[45,57,59,61,64],[47,57,59,62,66],[37,56,59,61,65]]
 ][id]
 const themes=[
 [[0,76,1],[1.5,79,.45],[2,81,.7],[3.25,83,.6],[4,81,1.4],[6,78,.7],[7.5,74,.4],[8,71,1],[9,74,.45],[9.75,78,1.7],[12.5,76,1],[14,74,.5],[14.75,71,.86],[16,76,.85],[17.5,79,.42],[18,81,.72],[19.25,86,.5],[20,83,1.5],[22,78,.6],[23,76,.5],[24,74,1.1],[25.5,69,.7],[26.5,72,.6],[28,71,1.5],[30,69,1.45]],
 [[.5,66,2.2],[3,69,.75],[4,71,1.4],[5.5,73,.5],[6,76,1.6],[8,74,2.7],[11,69,.7],[12,71,3.2],[15.5,69,.4],[16,64,1.4],[17.5,66,1.9],[20,67,1.1],[21.25,71,.6],[22,74,1.6],[24,73,2.2],[26.5,71,1],[28,69,1.2],[29.5,64,.45],[30,62,1.8]],
 [[0,73,.4],[.75,76,.25],[1.5,80,.4],[3,78,.42],[4.5,73,.4],[5.5,69,.3],[6,73,.5],[7.5,68,.3],[8,69,.6],[9.5,73,.43],[10.5,74,.25],[11,78,.6],[12,76,.4],[13.5,71,.6],[15,68,.5],[16,73,.4],[16.75,76,.25],[17.5,80,.4],[19,85,.45],[20,83,.3],[20.5,81,.5],[21.5,76,.35],[23,73,.4],[24,74,.66],[25.5,78,.54],[27,81,.4],[28,77,.45],[29.5,73,.44],[31,68,.29],[31.5,65,.34]]
 ][id]
 for(let bar=0;bar<8;bar++){
  const b=bar*4,[root,...c]=chords[bar],side=bar%2?1:-1
  if(id===0){
   for(let d of [0,1.5,2.75,3.5])hit(3,b+d,root+(d===2.75?12:0),d===0?1.22:.4,.159,0,.4+.2*(bar%3))
   for(let d of [.5,2.25])c.slice(0,3).forEach((n,k)=>hit(1,b+d,n,.54,.048,(k-1)*.46))
   ;[0,2,1,3,2,1].forEach((a,k)=>hit(2,b+[0,.75,1.25,2,2.75,3.5][k],c[(a+bar%2)%4]+12,.91,k%3?.065:.092,k%2?.42:-.48))
   for(let d of [1,3])hit(0,b+d,root+24,.44,.045,-.2,.31)
   if(bar%2)hit(5,b+3.25,c[3]+12,2.3,.061,.72)
   hit(6,b+(bar%2?0:2),c[1],1.86,.052,-.38)
  }else if(id===1){
   hit(3,b,root,3.87,.109,0,.16)
   c.slice(0,3).forEach((n,k)=>hit(1,b+k*.105,n,3.9-k*.12,.039,(k-1)*.68))
   ;[0,1,3,2].forEach((a,k)=>hit(2,b+[0,1.5,2.5,3.5][k],c[a]+(k===2?12:0),2,.054,k%2?.52:-.52))
   if(bar%2===0)hit(0,b,c[2],3.5,.057,-.4,.29)
   if(bar%2)for(let d of [2.5,3])hit(4,b+d,c[d===3?1:2]+12,1.1,.044,.45,.19)
   if(bar!==4)hit(5,b+(bar%2?1.25:3),c[bar%4]+24,3.9,.047,.66*side)
  }else{
   for(let d of [0,.75,1.5,2.5,3,3.75])hit(3,b+d,root+([.75,2.5].includes(d)?12:0),d===0?.58:.23,.154,0,.73)
   for(let d of [0,1.5,3]){hit(0,b+d,root+12,.45,.092,.12,.29);hit(2,b+d,c[1]+12,.56,.072,-.46)}
   for(let d of [.5,2.5])c.slice(0,3).forEach((n,k)=>hit(1,b+d,n,.31,.041,(k-1)*.64))
   for(let d of [.75,1.75,2.75,3.75])hit(5,b+d,c[3]+24,.28,.028,side*.76)
   hit(6,b+(bar<4?2:0),c[0],bar<4?1.7:3.75,.058,.33)
  }
 }
 for(let [b,n,l] of themes)hit(id===1?6:4,b,n,l,id===1?.125:.096,.09,id===2?.72:.32)
 return voices
}
function render(id,rate,bpm,events=score(id),bars=8,only=-1){
 const sec=60/bpm,N=Math.round(rate*60*bars*4/bpm)
 const sine=Float32Array.from({length:16384},(_,i)=>Math.sin(2*Math.PI*i/16384))
 const sn=a=>sine[Math.floor(a*16384)&16383]
 const balance=[[1.55,1,1.18,.69,1.18,1.68,1.1],[1,.78,1.18,.62,1.65,1.16,1],[1.68,1.28,1.6,.77,1.48,1.75,1.25]][id]||[]
 const tables={}
 const tracks=events.map((row,k)=>{
  if(only<0&&!row.length||only>=0&&only!==k)return null
  let left=new Float32Array(N),right=new Float32Array(N)
  for(let [beat,midi,len,gain,pan,col,params] of row){
   const [a,b,c]=params||NoteModel.defaults(k,col)
   const energy=a*a+4*b*b+9*c*c
   if(k===0)pan+=.55*Math.sin(Math.PI*c)
   if(k===5)pan+=.6*a
   pan=Math.max(-1,Math.min(1,pan))
   const freq=440*2**((midi-69)/12),phase=freq/rate,start=Math.round(beat*sec*rate),dur=Math.round(len*sec*rate),L=gain*Math.sqrt(.5-.5*pan),R=gain*Math.sqrt(.5+.5*pan)
   let wave=new Float32Array(dur)
   if(k>=7){
    extensionWave(wave,k,freq,rate,[a,b,c])
   }else if([0,2,5].includes(k)){
    spectrum(k,b).forEach((ratio,j)=>{
     const d=Math.floor(dur/(1+.55*j))
     const beta=k===2?c:k===5?1/Math.sqrt(c*b*b*Math.sqrt(1-a*a)):1
     const decay=Math.exp(-7*beta/d),f=phase*ratio*(k===5&&j?1+.012*(b-1)*j:1)
     if(f>.45)return
     const strength=k===0?(1+j)**(-7/a):k===2?(1+.4*Math.sign(a)*Math.sqrt(Math.abs(a)/c))/(1+j):1/(1+j)
     for(let s=0,amp=strength;s<d;s++,amp*=decay)wave[s]+=amp*sn(s*f)
    })
    if(k===2&&b!==1)for(let h=0;h<dur;h++)wave[h]*=1+.3*(b-1)*sn(b*h/rate)
   }else if(k===4){
    for(let s=0;s<dur;s++){let z=s*phase;wave[s]=sn(z+(c+.45*a+.25*a*b)*(1-s/dur)*sn(z*(1.4+.8*b))*.45)*Math.exp(-2*s/dur)}
   }else{
    const weights=k===3?[0,1,a,b,c]:spectrum(k).map((w,j)=>{
     if(k===1)return w*(1+(a*b-1)*.24*j/9+c*.45*Math.sin(j)+(a-b)*.15)
     return w*(1+b*.6*Math.cos(j)+c*.32*Math.sin(j))
    })
    const name=k+'-'+[a,b,c].join(',')
    if(Object.keys(tables).length>24)for(let old in tables)delete tables[old]
    if(!tables[name])tables[name]=Float32Array.from({length:16384},(_,h)=>{
     let a=0
     for(let j=1;j<weights.length;j++)a+=sine[(h*j)&16383]*weights[j]
     return a*(k===3?.82:k===1?.64:.5)
    })
    const table=tables[name]
    for(let s=0;s<dur;s++){
     let z=phase*s+(k===6?.0075*Math.min(3,Math.sqrt(energy)*2)*freq/33*sn(5.3*s/rate):0)
     wave[s]=table[Math.floor(z*16384)&16383]
    }
   }
   const attack=Math.min(dur*.25,rate*([.006,.065,.006,.009,.012,.006,.18][k]||.004)),release=Math.min(dur*.37,rate*([.04,.12,.052,.075,.18,.15,.24][k]||.05))
   for(let s=0;s<dur;s++){
    const h=(start+s)%N,v=wave[s]*Math.min(1,s/attack,(dur-s)/release)
    left[h]+=v*L*(balance[k]??1);right[h]+=v*R*(balance[k]??1)
   }
  }
  return [left,right]
 })
 return {tracks,events}
}

// Replace the synthesized layer only. Raw overdubs stay sample aligned.
function patch({id,rate,bpm,bars,k,before,after,pcm}){
 const make=row=>render(id,rate,bpm,Array.from({length:NoteModel.knobs.length},(_,j)=>k===j?row:[]),bars,k).tracks[k]
 const old=before.length&&pcm?make(before):null
 const next=make(after)
 let peak=0
 if(pcm)for(let c=0;c<2;c++)for(let h=0;h<next[c].length;h++){
  next[c][h]+=pcm[c][h]-(old?old[c][h]:0)
  peak=Math.max(peak,Math.abs(next[c][h]))
 }
 return !after.length&&peak<.000001?null:next
}
onmessage=({data:d})=>{
 if(d.after){
  const pcm=patch(d)
  postMessage({pcm},pcm?pcm.map(a=>a.buffer):[])
 }else{
  let result=render(d.id,d.rate,d.bpm)
  postMessage(result,result.tracks.flat().filter(Boolean).map(a=>a.buffer))
 }
}

// Three original eight-bar loops. Explicit parameter triples keep each gesture editable.
function reel(id,voices){
 const hit=(k,t,n,l,g,p,...q)=>voices[k].push([t,n,l,g,p,.35,q])
 const roots=[[38,34,41,36,38,43,34,33],[45,41,48,43,45,41,38,40],[40,40,36,38,40,43,36,35]][id-3]
 const answers=[[74,81,77,76,74,72,69,73],[76,72,79,74,81,76,77,80],[71,67,64,66,76,74,72,66]][id-3]
 roots.forEach((r,j)=>{
  const t=j*4,n=answers[j],sign=j%2?1:-1
  if(id===3){
   // Bell calls leave a half-bar for the wooden answer.
   hit(7,t,n,1.9,.14,-.24,2+j%4,.72,sign*.26)
   if(j%2)hit(7,t+.75,n-5,1,.078,.38,2,.32,-.4)
   ;[0,7,12,7,19].forEach((d,h)=>hit(8,t+[1.25,1.75,2,2.75,3.5][h],r+12+d,.57,.21,.32*sign,4+h,.3+h*.09,-.3))
   hit(11,t,r,3.8,.105,0,2,.36,.1)
  }else if(id===4){
   hit(9,t,n,j===7?2.3:3,.14,-.18,2+j%5,.64,sign*.73)
   hit(9,t+2.75,n+(j===7?-4:sign*2),1.16,.092,.37,5,.44,-.6)
   hit(10,t,r+12,4,.174,.21,[3,4,5,6][j%4],.78,sign*.44)
   if(j%2)hit(7,t+3.5,n+7,1.6,.06,-.6,3,.65,.4)
  }else{
   hit(12,t,36,4,.32,0,[90,150,30,110,90,126,54,182][j],.26+.1*(j%3),sign*.5)
   ;[0,.75,1.5,2.75,3.5].forEach((d,h)=>hit(11,t+d,r+[0,12,7,0,j===7?5:10][h],h===0?.68:.36,.17,0,2+h%3,.52,sign*.6))
   if(j>1)hit(10,t+1,n-12,2,.12,.32,4,.67,-.24)
   if(j%2)hit(8,t+3,n,.7,.17,-.48,6,.44,.2)
  }
 })
 return voices
}
