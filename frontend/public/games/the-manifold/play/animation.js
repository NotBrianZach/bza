import {flourish} from './illuminations.js'
import {visitors} from './encounters.js'
import * as E from './engine.js'
const {x,y,pts}=E
export const point=p=>[100*x(p)-50,750-100*y(p)]
const xy=p=>point(p).join(' ')
function border(a,b){
 const [ax,ay]=point(a),[bx,by]=point(b)
 const X=(ax+bx)/2,Y=(ay+by)/2,dx=by-ay,dy=ax-bx
 let pts=[]
 for(let t of [(0-X)/dx,(900-X)/dx,(0-Y)/dy,(700-Y)/dy]){
  if(!Number.isFinite(t))continue
  let u=X+dx*t,v=Y+dy*t
  if(u>=-.001&&u<=900.001&&v>=-.001&&v<=700.001)pts.push([u,v])
 }
 pts.sort((a,b)=>a[0]-b[0]||a[1]-b[1])
 return [pts[0],pts.at(-1)]
}
function boundary(cells){
 const set=new Set(cells)
 return cells.map(p=>{
  const [X,Y]=point(p)
  return [[1,50,-50,0,100],[-1,-50,-50,0,100],[10,-50,-50,100,0],[-10,-50,50,100,0]]
   .filter(([d])=>!set.has(p+d)).map(([,a,b,u,v])=>'M'+(X+a)+' '+(Y+b)+'l'+u+' '+v).join('')
 }).join('')
}
export function shapePath(shape){
 const [a,b,c]=shape.v
 if(shape.kind==='Voronoi')return boundary(shape.cells)
 if(shape.kind==='Bisector')return 'M'+border(a,b).map(p=>p.join(' ')).join('L')
 if(shape.kind==='Compass'){
  let r=E.dist(a,b)*50
  return 'M'+xy(a)+'A'+r+' '+r+' 0 0 1 '+xy(b)+'A'+r+' '+r+' 0 0 1 '+xy(a)+'Z'
 }
 if(shape.long)return 'M'+xy(shape.cells[0])+'L'+xy(shape.cells.at(-1))
 return 'M'+shape.v.map(xy).join('L')+(c?'Z':'')
}
export function outline(shape,due=false){
 if(!shape)return ''
 let d=shapePath(shape)
 const fill=(shape.v.length===3||shape.kind==='Compass')?'#e7ba5422':'none'
 return `<path d="${d}" fill="${fill}" stroke="#ffda88" stroke-width="${due?9:4}" stroke-dasharray="${due?'none':'12 8'}"/>${due?`<path d="${d}" fill="none" stroke="#19211f" stroke-width="4"/>`:''}`
}
function course(s,a,t){
 const p=t.at(-1)
 if(s==='Orbit'){
  let end=E.orbit(a,p),r=100*E.dist(a,p)
  return 'M'+xy(a)+'A'+r+' '+r+' 0 0 0 '+xy(end)
 }
 if(s==='Fulcrum')return 'M'+xy(t[0])+'L'+xy(E.reflect(t[0],p))
 if(s==='Ricochet'){
  const [X,Y]=E.bank(a,p).end
  return 'M'+xy(a)+'L'+xy(p)+'L'+(X*100-50)+' '+(750-Y*100)
 }
 if(s==='Integral')return 'M'+xy(t[0])+'L'+xy(a)+'L'+xy(p)
 if(s==='Determinant'&&t.length===2)return 'M'+xy(t[0])+'L'+xy(a)+'L'+xy(p)+'Z'
 if(!a||!p)return ''
 if(t.length>1)return 'M'+xy(t[0])+'L'+xy(p)
 return a===p?'':'M'+xy(a)+'L'+xy(p)
}
function ring(p,r=41){return `<circle cx="${point(p)[0]}" cy="${point(p)[1]}" r="${r}"/>`}
export function aim(v,h,s,sel,p){
 const t=[...sel,p]
 if(E.two(s)&&!sel.length)return {html:outline({v:[h.p,p]}),cells:[]}
 if(E.constructs.includes(s)){
  const shape=E.region(v,h,s,t)
  return {html:outline(shape),cells:shape.cells}
 }
 let cells=[p],dest
 if(s==='Orbit')dest=E.orbit(h.p,p)
 if(s==='Fulcrum')dest=E.reflect(sel[0],p)
 if(s==='Ricochet')cells=E.bank(h.p,p).cells
 if(s==='Determinant')t.unshift(h.origin)
 if(s==='Diffusion')cells=pts.filter(q=>E.sq(q,p)<=4)
 const d=course(s,h.p,t)
 return {cells,html:`<g fill="none" stroke="#91eee4" stroke-width="5"><path d="${d}" stroke-dasharray="9 5"/>${dest?ring(dest)+ring(dest,30):''}${s==='Diffusion'?ring(p,200):''}</g>`}
}

// Collect effects only for committed actions. Never attach transient frames to saves.
export function capture(v){
 const frames=[]
 let before=E.copy(E.units(v))
 E.record(v,(s,a,t,shape)=>{
  const after=E.copy(E.units(v)),source=before.find(h=>h.p===a)
  if(s==='Determinant')t=[source.origin,...t]
  frames.push({s,a,t,shape,before,after,enemy:source?.art!=null||['Bleed','Decay'].includes(s)})
  before=after
 })
 return frames
}
function pathEffects(f,changes){
 const {s,a,t,shape,enemy}=f
 const heal=['Clamp','Suture','Balance','Diffusion','Carry'].includes(s)
 const defend=['Brace','Vow','Riposte','Shelter','Partition'].includes(s)
 const c=enemy?'#ff8668':s==='Echo'?'#ffce69':heal?'#77ffb2':defend?'#83d6ff':'#ffebaa'
 const d=shape?shapePath(shape):visitors[s]&&s!=='Axle'?'':course(s,a,t)
 const marks=shape?shape.cells:enemy?t:changes.length?changes.map(h=>h.p):t
 let ends=t.map(point)
 if(s==='Orbit')ends.push(point(E.orbit(a,t[0])))
 if(['Partition','Shelter','Diffusion'].includes(s)&&changes.length)ends=changes.map(h=>point(h.p))
 const light=enemy?'':flourish(s,point(a??shape?.v[0]??t[0]),ends,shape?.cells.map(point))
 const wave=marks.map(p=>ring(p,34)).join('')
 const slashes=changes.filter(h=>h.loss>0).map(h=>{
  let [X,Y]=point(h.p)
  return `<path d="M${X-38} ${Y+35}l76 -70m-52 66l57 -51" class="slash"/>`
 }).join('')
 return `<svg class="cinematic" viewBox="0 0 900 700" style="color:${c}" aria-hidden="true">
 <g fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="6">
 ${d?`<path d="${d}" class="streak" pathLength="100" />`:''}
 <g class="wave">${wave}</g>${slashes}</g>${light}
 </svg>`
}
let playing=false,skip
export const busy=()=>playing
export function cancelFx(){skip?.()}
export async function animate(frames,portrait,tone,prefs){
 if(!frames.length||!prefs.motion||matchMedia('(prefers-reduced-motion: reduce)').matches)return
 const board=document.querySelector('.board'),panel=document.querySelector('.controls')
 if(!board||!panel)return
 playing=true
 const pos=p=>board.querySelector('[data-a="cell:'+p+'"]')
 const field=document.querySelector('.combat')
 field.classList.add('playing')
 const note=document.createElement('button')
 note.className='skipfx';note.dataset.a='skip';field.append(note)
 let stop=false
 try{
  for(const f of frames){
   if(stop)break
   const {s,before,after,enemy}=f
   note.textContent=s+'   ·   Skip'
   const delta=[]
   board.querySelectorAll('.token,.loss,.cinematic,.float').forEach(t=>t.remove())
   for(const h of before){
    const next=after.find(v=>v.id===h.id)
    const loss=h.hp-(next?.hp??(s==='Carry'?h.hp:0))
    const armor=(next?.guard||0)-h.guard
    const tag=loss?((loss>0?'−':'+')+Math.abs(loss)):armor>0?'+'+armor+' guard':next?.b>h.b?'Bite':h.b&&!next?.b?'Stable':next?.strain>h.strain?'+strain':next?.decay>0&&!h.decay?'4 · 2 · 1':''
    const p=next?.p||h.p
    if(tag)delta.push({p,loss,tag})
    const token=document.createElement('span')
    token.className='token '+(h.art!=null?'enemy ':'')+(!next?'vanish':'')
    token.innerHTML=portrait(h)+'<small>'+h.hp+'</small>'
    pos(h.p).append(token)
    if(p!==h.p){
     const bounds=board.getBoundingClientRect(),dx=(x(p)-x(h.p))*bounds.width/9,dy=(y(h.p)-y(p))*bounds.height/7
     const frames=[{translate:'0px 0px'}]
     if(s==='Orbit'){
      const b=f.t[0],X=x(h.p)-x(b),Y=y(h.p)-y(b)
      for(let i=1;i<8;i++){
       const r=i*Math.PI/16
       frames.push({translate:((Math.cos(r)-1)*X-Math.sin(r)*Y)*bounds.width/9+'px '+((1-Math.cos(r))*Y-Math.sin(r)*X)*bounds.height/7+'px'})
      }
     }
     frames.push({translate:dx+'px '+dy+'px'})
     token.animate(frames,{duration:300,fill:'forwards',easing:'ease-in-out'})
    }else if(loss>0)token.animate([{translate:'0px 0px'},{translate:'4px 0px'},{translate:'-3px 0px'},{translate:'0px 0px'}],{delay:140,duration:180})
   }
   board.insertAdjacentHTML('beforeend',pathEffects(f,delta))
   for(const {p,tag,loss} of delta){
    const el=document.createElement('span')
    el.className='float '+(loss>0?'hurt':'')
    el.textContent=tag;pos(p).append(el)
   }
   tone(enemy?130:s==='Echo'?220:s==='Move'?294:440,0,.4,.045)
   if(f.shape)tone(s==='Echo'?330:660,.12,.6,.043)
   await new Promise(done=>{
    const timer=setTimeout(done,s==='Move'?320:delta.length||f.shape?560:370)
    skip=()=>{stop=true;clearTimeout(timer);done()}
   })
  }
 }finally{playing=false;skip=null;note.remove();field.classList.remove('playing')}
}
