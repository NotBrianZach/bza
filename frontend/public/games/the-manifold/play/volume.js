import * as V from './space.js'
import * as C from './cathedral.js'
const {same,key}=V
// Orthographic camera. The exploded vertical spacing keeps every floor pickable.
export function camera(p,yaw,slice){
 let [x,y,z]=p
 if(slice)return [280+88*(x-3),255+88*(3-y)]
 for(let i=0;i<yaw;i++)[x,y]=[6-y,x]
 return [280+46*(x-y),258+14*(6-x-y)+164*(2-z)]
}
function face(u){
 const i=u.likeness??(u.art==null?u.k:u.art-16),cols=u.art==null?4:3
 return `<svg x="-17" y="-17" width="34" height="34" viewBox="${i%cols*100} ${Math.floor(i/cols)*100} 100 100"><image href="${u.likeness!=null?'recruits':u.art==null?'faces':'choir'}.png" width="${100*cols}" height="200" preserveAspectRatio="none"/></svg>`
}
export function volume(g,opts){
 const {yaw,slice,legal,k,pads,showShape,suggested}=opts
 const project=p=>camera(p,yaw,slice),visible=p=>!slice||p[2]===slice
 const floors=slice?[slice]:[3,2,1],coords=C.cells.filter(visible)
 const hazards=C.foes(g).flatMap(e=>e.intent.tiles)
 const has=(l,p)=>l.some(q=>same(q,p))
 const links=(a,b,cl)=>`<line x1="${project(a)[0]}" y1="${project(a)[1]}" x2="${project(b)[0]}" y2="${project(b)[1]}" class="${cl}"/>`
 const terrain=coords.map(p=>{
  const [x,y]=project(p),u=C.at(g,p),danger=has(hazards,p),go=has(legal,p),hot=has(g.old,p),next=has(g.fresh,p),socket=pads&&has(C.pads,p)
  const guide=suggested&&same(p,suggested)
  const info=[guide?'Suggested step':'',u?.name,C.position(p),C.floors[p[2]],danger?'Incoming attack':'',hot?'Echo for 3':'',next?'Future echo':'',socket?'Corner':'',go?'Available':''].filter(Boolean).join(' · ')
  const d=slice?'M-42 -42h84v84h-84Z':'M-45 0 L0 -13.8 L45 0 L0 13.8Z'
  return `<g role="button" tabindex="${go||u?0:-1}" aria-label="${info}" data-a="v:tile:${key(p)}" transform="translate(${x} ${y})" class="voxel ${danger?'threat':''} ${go?'go':''} ${u?.k===k?'current':''}">
    <title>${info}</title><path class="stone" d="${d}"/>
    ${danger?`<path d="${d}" fill="url(#slash)" pointer-events="none"/>`:''}
    ${hot||next?`<path d="${d}" fill="none" stroke="#ffcf65" stroke-width="${hot?3:2}" stroke-dasharray="${hot?'none':'5 3'}" transform="scale(.85)"/>`:''}
    ${go&&!u?'<circle r="7" stroke="#affff3" fill="#49b9b5" stroke-width="2"/>':''}
    ${guide?'<circle r="11" stroke="white" fill="none" stroke-width="3"/>':''}
    ${socket?`<path d="M-28 0L0 -11L28 0L0 11Z" fill="#f4c15955" stroke="#ffdb7d" stroke-width="2.5"/>`:''}
   </g>`
 }).join('')
 const tokens=C.units(g).filter(u=>visible(u.p)).sort((a,b)=>project(a.p)[1]-project(b.p)[1]).map(u=>{
  const [x,y]=project(u.p),enemy=u.k==null,go=has(legal,u.p),sel=k===u.k
  const color=go?'#7affee':sel?'#fff3b2':enemy?'#f6836d':'#c3cfc5'
  return `<g transform="translate(${x} ${y-8})" class="figurine" data-a="v:tile:${key(u.p)}" opacity="${u.done?.62:1}">
  <title>${u.name} · ${u.hp} HP · ${C.position(u.p)}</title>
  <ellipse cy="8" rx="23" ry="7" fill="#0009"/>
  <circle r="20" fill="#09161b" stroke="${color}" stroke-width="${go||sel?4:2}"/>
  <g clip-path="url(#medal)">${face(u)}</g>
  <rect x="9" y="-4" width="23" height="17" rx="4" fill="#07171e" stroke="${color}"/>
  <text x="20.5" y="9" fill="${color}" text-anchor="middle" font-size="14">${u.hp}</text></g>`
 }).join('')
 let wire=''
 if(!slice&&showShape){
  const team=C.alive(g)
  team.forEach((h,i)=>team.slice(i+1).forEach(t=>wire+=links(h.p,t.p,'wire')))
 }
 let rail=''
 if(!slice)for(const x of [1,5])for(const y of [1,5])rail+=links([x,y,1],[x,y,3],'rail')
 let labels=floors.map(i=>`<text x="13" y="${slice?30:205+(2-i)*164}" font-size="15" letter-spacing="2" fill="#dfbe86">${C.floors[i].toUpperCase()}</text>`).join('')
 if(slice)for(let i=1;i<=5;i++)labels+=`<text x="${project([i,1])[0]}" y="496" fill="#aaa" text-anchor="middle">${i}</text><text x="38" y="${project([1,i])[1]+5}" fill="#aaa">${i}</text>`
 return `<svg class="volume" viewBox="0 0 560 510" aria-label="Cathedral battlefield"><defs>
 <pattern id="slash" width="8" height="8" patternUnits="userSpaceOnUse"><path d="M0 8L8 0" stroke="#ffac9766" stroke-width="2"/></pattern>
 <clipPath id="medal"><circle r="17"/></clipPath></defs>${rail}${labels}${terrain}${wire}${tokens}</svg>`
}
