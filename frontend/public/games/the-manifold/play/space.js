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
// An affine map with integer entries, written y = Bx + t. The game only ever
// composes and inverts these, so they are kept exact rather than numeric.
export const affine=(B,t=B.map(()=>0))=>({B,t})
export const applied=(m,x)=>m.B.map((row,i)=>dot(row,x)+m.t[i])
export const compose=(m,n)=>affine(m.B.map(row=>n.B[0].map((_,j)=>row.reduce((s,v,k)=>s+v*n.B[k][j],0))),applied(m,n.t))
// A transition map must be a bijection of the lattice, so its determinant is
// ±1 and the inverse is integral. Anything else would let a crossing land
// between squares, or collapse two squares onto one.
export function invert(m){
 const n=m.B.length,minor=(r,c)=>m.B.filter((_,i)=>i!==r).map(row=>row.filter((_,j)=>j!==c))
 const det=M=>M.length===1?M[0][0]:M[0].reduce((s,v,j)=>s+(j%2?-v:v)*det(M.slice(1).map(row=>row.filter((_,c)=>c!==j))),0)
 const d=det(m.B)
 if(Math.abs(d)!==1)throw RangeError('Transition map is not a lattice bijection')
 const B=m.B.map((_,i)=>m.B.map((__,j)=>((i+j)%2?-1:1)*det(minor(j,i))/d))
 return affine(B,applied(affine(B,B.map(()=>0)),m.t).map(v=>-v))
}
const eye=n=>[...Array(n)].map((_,i)=>[...Array(n)].map((_,j)=>+(i===j)))
export const identity=n=>affine(eye(n))
// The four generators the Library needs. Each is its own kind of confusion:
// swap two axes, run one backwards, or let one axis bleed into another.
export const swap=(n,i,j)=>{const B=eye(n);[B[i],B[j]]=[B[j],B[i]];return affine(B)}
export const mirror=(n,i,extent)=>{const B=eye(n);B[i][i]=-1;const t=B.map(()=>0);t[i]=extent+1;return affine(B,t)}
export const shear=(n,i,j,c=1,about=0)=>{const B=eye(n);B[i][j]=c;const t=B.map(()=>0);t[i]=-c*about;return affine(B,t)}
// A lattice whose last axis labels charts rather than measuring a direction.
// `veils[i]` carries chart i+1 to chart i+2, so the charts form a path and any
// composite is the product of the maps between its ends — there is no cocycle
// condition to satisfy. Closing the path is what would create holonomy, and is
// deliberately not expressible here.
export function manifold(extents,veils){
 const space=lattice(extents),n=extents.length-1,sheets=extents[n]
 if(veils.length!==sheets-1)throw RangeError('One transition map per veil')
 if(veils.some(m=>m.B.length!==n))throw RangeError('Transition map has the wrong rank')
 const back=veils.map(invert)
 // Rewrite p's local coordinates as chart `w` would write them. The chart
 // index is left alone, so a separation in charts still costs distance.
 function pull(w,p){
  let q=[...p]
  while(q[n]>w){const m=back[q[n]-2];q=[...applied(m,q.slice(0,n)),q[n]-1]}
  while(q[n]<w){const m=veils[q[n]-1];q=[...applied(m,q.slice(0,n)),q[n]+1]}
  return [...q.slice(0,n),p[n]]
 }
 // Where p actually is when read in chart w. Null where the charts fail to
 // overlap: a veil only exists where the image is on the board.
 function image(p,w){
  const q=pull(w,p);q[n]=w
  return space.inside(q)?q:null
 }
 const cross=(p,dir)=>p[n]+dir<1||p[n]+dir>sheets?null:image(p,p[n]+dir)
 function neighbors(p){
  if(!space.inside(p))throw RangeError('Point outside lattice')
  const out=[]
  for(let i=0;i<n;i++)for(const step of [1,-1]){
   const q=[...p];q[i]+=step
   if(space.inside(q))out.push(q)
  }
  for(const dir of [1,-1]){const q=cross(p,dir);if(q)out.push(q)}
  return out
 }
 function reach(p,budget,blocked=()=>false){
  if(!space.inside(p)||!Number.isInteger(budget)||budget<0)throw RangeError('Invalid walk')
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
 // Range read from the attacker's chart. A shear makes the same two squares
 // near from one side of the veil and far from the other, which is correct:
 // the charts agree about the lattice and disagree about the metric.
 const apart=(from,to)=>sq(from,pull(from[n],to))
 return {size:space.size,inside:space.inside,points:space.points,neighbors,reach,cross,image,pull,apart}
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
