// The keyboard and score renderer share the same spectra.
function spectrum(k,y=0){
 switch(k){
 case 0:return [1,1.49,2.71+y,4.14,5.42]
 case 1:return [0,1,.08,.62,.06,.32,.025,.15,.01,.07]
 case 2:return [1,2,3,4,5,6,7]
 case 5:return [1,2.003,3.98]
 case 6:return [0,1,.73,.45,.28,.32,.19,.16,.12,.11,.08,.1,.07,.06,.05,.04,.03]
 }
}

// Ring boundaries wrap. The seed stays audible even for a rule that dies out.
function drumCells(rule,density){
 let row=Array.from({length:8},(_,j)=>Number(j===0||((5*j)%8)/8<density))
 const cells=[...row]
 for(let i=1;i<4;i++){
  row=row.map((v,j)=>rule>>(4*row[(j+7)%8]+2*v+row[(j+1)%8])&1)
  cells.push(...row)
 }
 return cells
}

// Shared offline and live synthesis. No random state, so subtracting a score
// from a recorded overdub reproduces exactly the samples originally mixed.
function extensionWave(out,k,hz,rate,[a,b,c]){
 const tau=2*Math.PI,N=out.length
 function mode(ratio,gain,decay,phase=0){
  if(hz*ratio>=rate*.48)return
  const step=tau*hz*ratio/rate,loss=Math.exp(-decay/N)
  for(let s=0;s<N;s++,gain*=loss)out[s]+=gain*Math.sin(step*s+phase)
 }
 if(k===7){
  ;[2,3,5,7,11,13].slice(0,a).forEach((p,j)=>
   mode(p/2**Math.floor(Math.log2(p))*(1+j*c*.008),1/(1+j), (2+j)*(2-1.7*b)))
 }else if(k===8){
  const f=Math.PI/(2*a)
  for(let j=1;j<a;j++)mode(Math.sin(j*f)/Math.sin(f),Math.sin(Math.PI*j*(.08+.84*b))/j,(5+j)*(1+.65*c))
 }else if(k===9){
  mode(1,.75,1)
  for(const sign of [-1,1])mode(1+sign*a/hz,b*(1+sign*c)*.42,1,sign*Math.PI/2)
 }else if(k===10){
  const count=2*a
  for(let s=0;s<N;s++){
   const u=s/N*count,j=Math.floor(u),x=u-j,z=tau*hz*s/rate
   const left=j%a===0,right=j%3===0
   const v=(left?.65*Math.sin(z):0)+(right?.42*Math.sin(1.5*z):0)+(left&&right?.5*(1+c)*Math.sin(2*z):0)
   out[s]=v*Math.sin(Math.PI*Math.min(1,x/(.15+.85*b)))**2
  }
 }else if(k===11){
  mode(1,.82,2)
  for(let j=1;j<=a;j++)for(let l=1;l<=a;l++)
   mode(j*(1+.4142*l),b*(1+c*(j-l)/a)/(j*l),3+j+l)
 }else{
  const cells=drumCells(a,b)
  let seed=17
  for(let s=0;s<N;s++){
   const u=s/N*32,j=Math.floor(u),x=u-j
   if(!cells[j])continue
   seed=(Math.imul(1664525,seed)+1013904223)>>>0
   const thump=Math.sin(tau*hz*N/(32*rate)*(x+.24*(1-Math.exp(-9*x))))
   const noise=seed/2147483648-1
   out[s]=Math.min(1,x*60)*Math.exp(-6*x)*(j%4?noise*(.63+.32*c):thump+.25*c*noise)
  }
 }
}
