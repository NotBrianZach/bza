// The command engraving is also the seal left at impact. All points are
// already projected by the active board, so effects never infer game rules.
const seals={
 Compass:'M2 12H22M12 2V22M5 19L19 5M12 4a8 8 0 1 0 .1 0',
 Bisector:'M2 12H22M12 1V23M6 3Q22 12 6 21M18 3Q2 12 18 21',
 Voronoi:'M2 7L10 9L16 3M10 9L9 16L3 20M9 16L19 20L22 11L16 3M15 12h1M5 12h1',
 Triangulate:'M2 20L10 3L22 17ZM2 20L16 10M10 3L12 19',
 Sightline:'M1 12Q12 0 23 12Q12 24 1 12M12 8a4 4 0 1 0 .1 0',
 Plumb:'M4 3H20M12 3V12L8 16L12 22L16 16L12 12',
 Section:'M2 12L12 7L22 12L12 17ZM2 7L12 2L22 7M2 17L12 22L22 17',
 Tetrahedron:'M2 17L12 2L22 17L12 22ZM2 17H22M12 2V22',
 Reflection:'M2 12H22M7 9L12 2L17 9ZM7 15L12 22L17 15Z',
 Orbit:'M12 3A9 9 0 1 0 21 12L17 16M21 12L23 18M12 10a2 2 0 1 0 .1 0',
 Determinant:'M2 19L7 5H22L17 19ZM2 19L22 5M11 12V19',
 Fulcrum:'M7 20L12 11L17 20ZM2 8L22 14M4 4V9M20 13V18',
 Partition:'M12 2a10 10 0 1 0 .1 0M12 2V12L4 18M12 12L20 18',
 Balance:'M12 2V21M4 6H20M4 6L1 15Q4 19 7 15ZM20 6L17 15Q20 19 23 15Z',
 Ricochet:'M2 21L8 3L16 18L22 5M3 3H14M11 18H21',
 Integral:'M4 19C15 31 9 -8 20 5M6 12H18',
 'Half-life':'M2 3Q4 20 22 21M3 12H10V21M11 17H16V21',
 Diffusion:'M12 9a3 3 0 1 0 .1 0M12 5a7 7 0 1 0 .1 0M12 1a11 11 0 1 0 .1 0',
 Suture:'M2 12H22M7 7L4 17M13 7L10 17M19 7L16 17',
 Clamp:'M4 3L12 12L20 3M4 21L12 12L20 21M3 6V18M21 6V18',
 Passage:'M2 8H22L17 3M22 16H2L7 21',
 Bond:'M12 8C23 -1 27 25 12 16C-3 25 1 -1 12 8ZM12 8V16',
 Vow:'M12 2L4 10L12 22L20 10ZM12 2V22M4 10H20',
 Brace:'M4 4L12 2L20 4V12Q20 17 12 22Q4 17 4 12ZM8 11L12 15L17 8',
 Shelter:'M2 17V11A10 10 0 0 1 22 11V17M7 20V12A5 5 0 0 1 17 12V20',
 Riposte:'M4 4L20 20M20 4L4 20M5 15L9 19M15 19L19 15',
 Shoulder:'M3 3L12 12L3 21M12 3L21 12L12 21',
 Ray:'M1 22L22 1M13 4L20 11M21 8V2H15',
 Thrust:'M2 22L20 4M8 9L20 4L15 16M3 13L11 21',
 Dive:'M12 1V21L4 13M12 21L20 13M4 5L12 13L20 5',
 Hammer:'M3 7L9 1L21 13L15 19ZM9 13L2 21',
 Lancet:'M3 21L11 8L22 2L16 13ZM3 21L22 2',
 Flux:'M2 7Q7 -2 12 7T22 7M2 17Q7 8 12 17T22 17M12 2V22',
 Extrude:'M3 17H13V7H3ZM3 7L10 2H21V12L13 17M13 7L21 2',
 Transversal:'M2 6H22M2 12H22M2 18H22M5 22L19 2',
 'Quarter turn':'M3 3V21H21M3 6A15 15 0 0 1 18 21L13 16M18 21L22 15',
 'Shadow wall':'M3 4V20M9 4V20M15 4V20M21 4V20M1 12H23',
 Confluence:'M2 2Q2 12 12 12T22 22M2 22Q2 12 12 12T22 2M12 2V22',
 Mend:'M9 3H15V9H21V15H15V21H9V15H3V9H9Z',
 Carry:'M3 12Q12 30 21 12M12 2V14M6 8H18'
}
const ink=s=>/Diffusion|Confluence|Suture|Mend|Balance|Clamp|Carry/.test(s)?'#8ef5c4':
 /Shelter|Brace|Vow|Partition|Shadow|Reflection|Bond/.test(s)?'#8de5fc':
 /Orbit|Extrude|Transversal|Quarter|Flux|Passage|Cross|Half-life/.test(s)?'#d5b5ff':
 /Lancet|Thrust|Hammer|Dive|Shoulder|Riposte|Ricochet/.test(s)?'#ffac88':'#ffda85'
export function sigil(name){
 const s=name.split(' · ')[0]
 return seals[s]?`<svg class="sigil" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="${ink(s)}" stroke-width="1.5" stroke-linejoin="round"><path d="${seals[s]}"/></svg>`:''
}
export function flourish(name,a,targets=[],cells=[]){
 const s=name.split(' · ')[0],b=targets[0]||a,c=targets.at(-1)||a
 if(!a)return ''
 const mid=[(a[0]+b[0])/2,(a[1]+b[1])/2],r=Math.hypot(a[0]-b[0],a[1]-b[1])/2
 const line=(d,i=0,fill=0)=>`<path class="trace" pathLength="1" d="${d}" style="animation-delay:${i*36}ms" fill="currentColor" fill-opacity="${fill}"/>`
 const ray=(u,v,i=0)=>line('M'+u+'L'+v,i)
 const bow=(u,v,n)=>line(`M${u} Q${(u[0]+v[0])/2+n} ${(u[1]+v[1])/2-n} ${v}`)
 const ring=(p,r,i=0)=>`<circle class="bloom" cx="${p[0]}" cy="${p[1]}" r="${r}" style="animation-delay:${i*55}ms"/>`
 let d=''
 switch(s){
 case 'Compass':d=ray(a,b)+ring(mid,r)+ring(mid,8);break
 case 'Bisector':d=ring(a,r*1.3)+ring(b,r*1.3)+ray(a,b);break
 case 'Voronoi':case 'Echo':d=cells.map(p=>line(`M${p}m-42 -42h84v84h-84Z`,Math.min(5,Math.hypot(p[0]-a[0],p[1]-a[1])/100),.2)).join('');break
 case 'Triangulate':case 'Determinant':case 'Section':d=line('M'+[a,...targets].join('L')+'Z',0,.18);break
 case 'Tetrahedron':case 'Seal':d=targets.map((p,i)=>targets.slice(i+1).map(q=>ray(p,q,i)).join('')).join('');break
 case 'Half-life':d=[60,30,15,7.5].map((n,i)=>ring(b,n,i)).join('');break
 case 'Fulcrum':d=ray(b,c)+ray(c,c.map((x,i)=>2*x-b[i]),3)+ring(c,24);break
 case 'Orbit':d=ray(a,b)+bow(a,c,66)+ray(b,c,3);break
 case 'Integral':d=bow(b,c,-80)+[1,2,3,4,5].map(i=>line(`M${b.map((n,j)=>n+(c[j]-n)*i/6)}v-${12*i}`,i)).join('');break
 case 'Suture':d=ray(a,b)+[1,2,3,4,5].map(i=>line(`M${a.map((n,j)=>n+(b[j]-n)*i/6)}m-11 -13l22 26`,i)).join('');break
 case 'Passage':case 'Bond':case 'Cross':case 'Balance':d=bow(a,b,58)+bow(b,a,-58);break
 case 'Diffusion':case 'Confluence':case 'Shelter':case 'Partition':case 'Shadow wall':case 'Extrude':
  d=targets.map((p,i)=>ray(a,p,i%4)+ring(p,25,i%4)).join('')+ring(a,80);break
 case 'Flux':case 'Reflection':case 'Ricochet':case 'Transversal':d=line('M'+[a,...targets].join('L'))+targets.map((p,i)=>ring(p,18,i)).join('');break
 case 'Quarter turn':d=bow(a,b,55)+ring(b,26);break
 case 'Dive':case 'Hammer':d=ray(a,b)+[16,32,48].map((n,i)=>ring(b,n,i)).join('');break
 default:d=ray(a,b)+ring(b,34)
 }
 return `<g class="inkCast" stroke="currentColor" fill="none" stroke-width="2.6" stroke-linejoin="round" style="color:${ink(s)}">${d}${seals[s]?`<g transform="translate(${c})"><path class="stamp" transform="translate(-24 -24) scale(2)" stroke-width="1.2" d="${seals[s]}"/></g>`:''}</g>`
}

function stage(selector){
 if(typeof document==='undefined'||globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches)return
 try{if(JSON.parse(localStorage.getItem('manifold.options'))?.motion===false)return}catch{}
 return document.querySelector(selector)
}
function mount(node,markup){
 node.insertAdjacentHTML('beforeend',markup)
 const layer=node.lastElementChild
 setTimeout(()=>layer.remove(),800)
}
export function illuminateVolume(before,after,k,[s,p],project){
 const svg=stage('svg.volume')
 if(!svg)return
 const start=before.team[k].p
 let points=[p],a=start
 if(s==='Section'){
  a=[1,1,start[2]]
  points=[[1,5],[5,5],[5,1]].map(q=>[...q,start[2]])
 }
 if(s==='Tetrahedron')points=before.team.map(t=>t.p)
 if(s==='Reflection')points.push([p[0],p[1],4-p[2]])
 if(s==='Orbit')points.push(after.team[k].p)
 if(s==='Diffusion'||s==='Shelter')points=after.team.filter((t,i)=>t.hp>before.team[i].hp||t.guard>before.team[i].guard).map(t=>t.p)
 mount(svg,'<g pointer-events="none" aria-hidden="true">'+flourish(s,project(a),points.map(project))+'</g>')
}
export function illuminateRooms(v,after,k,step,indices){
 const field=stage('.atlasBoards')
 if(!field)return
 const bounds=field.getBoundingClientRect()
 const center=p=>{
  const box=field.querySelector('[data-a="folio:tile:'+p.join(',')+'"]')?.getBoundingClientRect()
  return box&&[box.left-bounds.left+box.width/2,box.top-bounds.top+box.height/2]
 }
 // The Library addresses scholars by id, so resolve rather than index.
 const actor=t=>t.team.find(h=>h.id===k)
 const start=actor(v).p,walk=Array.isArray(step)
 const s=walk?(step[3]!==start[3]?'Cross':'Walk'):step
 let points=walk?[step]:indices.map(j=>v.parts[j])
 if(!points.length)points=after.team.filter((t,i)=>t.hp>v.team[i].hp||t.guard>v.team[i].guard).map(t=>t.p)
 const visible=points.map(center).filter(Boolean)
 let effect=flourish(s,center(start)||visible[0],visible)
 if(s==='Quarter turn')effect=v.parts.map((p,i)=>flourish(s,center(p),[center(after.parts[i])].filter(Boolean))).join('')
 if(v.seal&&!after.seal)effect+=flourish('Seal',center(actor(after).p),after.team.map(t=>center(t.p)).filter(Boolean))
 mount(field,`<svg aria-hidden="true" class="roomCast" viewBox="0 0 ${bounds.width} ${bounds.height}">${effect}</svg>`)
}
