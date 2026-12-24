// Points are one-based integer vectors. Only the active renderer needs to
// enumerate a board. Movement and containment work on sparse high-D maps too.
const eps=1e-8
function pair(a,b,f){
 if(a.length!==b.length)throw RangeError('Dimensions differ')
 return a.map((v,i)=>f(v,b[i]))
}
export const sub=(a,b)=>pair(a,b,(u,v)=>u-v)
export const add=(a,b)=>pair(a,b,(u,v)=>u+v)
export const scale=(a,k)=>a.map(v=>v*k)
export const dot=(a,b)=>pair(a,b,(u,v)=>u*v).reduce((s,v)=>s+v,0)
export const key=p=>p.join(',')
export const same=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i])
export function sq(a,b){const d=sub(a,b);return dot(d,d)}
export const reflect=(p,c)=>sub(scale(c,2),p)
export function turn(p,center,i=0,j=1){
 const d=sub(p,center)
 if(i===j||d[i]==null||d[j]==null)throw RangeError('Invalid rotation plane')
 ;[d[i],d[j]]=[-d[j],d[i]]
 return add(center,d)
}
export function lattice(extents){
 const size=[...extents]
 if(!size.length||size.some(n=>!Number.isSafeInteger(n)||n<1))throw RangeError('Invalid lattice')
 const inside=p=>p.length===size.length&&p.every((v,i)=>Number.isSafeInteger(v)&&v>0&&v<=size[i])
 function* points(){
  const p=size.map(()=>1)
  for(;;){
   yield [...p]
   let i=0
   while(i<size.length&&p[i]===size[i])p[i++]=1
   if(i===size.length)return
   p[i]++
  }
 }
 function neighbors(p){
  if(!inside(p))throw RangeError('Point outside lattice')
  const out=[]
  for(let i=0;i<size.length;i++)for(const step of [1,-1]){
   const v=[...p];v[i]+=step
   if(inside(v))out.push(v)
  }
  return out
 }
 function reach(p,budget,blocked=()=>false){
  if(!inside(p)||!Number.isInteger(budget)||budget<0)throw RangeError('Invalid walk')
  const seen=new Set([key(p)]),out=[]
  let wave=[p]
  while(budget--&&wave.length){
   const next=[]
   for(const a of wave)for(const b of neighbors(a)){
    if(seen.has(key(b))||blocked(b))continue
    seen.add(key(b));next.push(b);out.push(b)
   }
   wave=next
  }
  return out
 }
 return {size:Object.freeze(size),inside,points,neighbors,reach}
}
// Reduce a rectangular system with partial pivoting. A nonzero residual
// means the target lies off the affine span, even when its projection fits.
export function reduce(columns,target){
 let n=columns.length
 if(columns.some(c=>c.length!==target.length))throw RangeError('Dimensions differ')
 const a=target.map((v,i)=>[...columns.map(c=>c[i]),v])
 let rank=0
 for(let j=0;j<n&&rank<a.length;j++){
  let best=rank
  for(let i=rank+1;i<a.length;i++)if(Math.abs(a[i][j])>Math.abs(a[best][j]))best=i
  if(Math.abs(a[best][j])<eps)continue
  ;[a[rank],a[best]]=[a[best],a[rank]]
  const pivot=a[rank][j]
  for(let k=j;k<=n;k++)a[rank][k]/=pivot
  for(let i=0;i<a.length;i++)if(i!==rank){
   const m=a[i][j]
   for(let k=j;k<=n;k++)a[i][k]-=m*a[rank][k]
  }
  rank++
 }
 const spans=a.slice(rank).every(r=>Math.abs(r[n])<eps)
 return {rank,spans,solution:rank===n&&spans?a.slice(0,n).map(r=>r[n]):null}
}
export function simplex(vertices){
 if(!vertices.length)throw RangeError('Missing vertex')
 const [o,...rest]=vertices,cols=rest.map(v=>sub(v,o))
 const rank=reduce(cols,scale(o,0)).rank
 function weights(p){
  const w=reduce(cols,sub(p,o)).solution
  return w&&[1-w.reduce((a,b)=>a+b,0),...w]
 }
 function contains(p,open=false){
  const w=weights(p)
  return !!w&&w.every(v=>open?v>eps:v>=-eps)
 }
 return {rank,weights,contains,spans:p=>reduce(cols,sub(p,o)).spans}
}
export const inBall=(a,b,p)=>dot(sub(p,a),sub(p,b))<=0
export const bisects=(a,b,p)=>sq(a,p)===sq(b,p)
export function hyperplane(normal,through){
 if(dot(normal,normal)===0)throw RangeError('Zero normal')
 const d=dot(normal,through)
 return p=>Math.abs(dot(normal,p)-d)<eps
}
// Compatibility boundary for the original chapter's numeric save IDs.
export const flat={space:lattice([9,7]),read:p=>[p%10,Math.floor(p/10)],write:([x,y])=>x+10*y}
