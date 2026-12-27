// Attack patterns are pure so the draft, forecast and real turn share one rule.
export const trials=['mirror','choir']
export const extraRooms={
 tiles:['The Checkered Court',['Harlequin','Scribe'],4,0,'One step changes color. Two steps restore it. Watch the ink between your farthest pair.'],
 pit:['The Bell Pit',['Binder','Bellmouth','Leech'],4,1,'Break the chain before the bell rings. Its first toll strikes the inner disk.'],
 armillary:['The Armillary',['Axle','Binder','Harlequin'],5,1,'Displace the axis, split the chain and find the safe color.'],
 mirror:['The Glass Cloister',['Mirror Prior'],6,2,'A reflection needs a second body. The gilded axis moves every round, so pair across the one that is lit — or stand square to both at once.'],
 choir:['The Null Choir',['Cantatrix'],6,2,'Each scholar sings the value of their tile. Silence the sum to turn her song against her.']
}
export const visitors={Harlequin:[12,10],Axle:[15,11],Bellmouth:[13,12],Binder:[11,13],'Mirror Prior':[47,14],Cantatrix:[52,15]}
export const levels=[
 ['Pilgrim','One extra ration. Scholars gain 2 guard at every reveal. Trial bosses refresh only 3 guard.'],
 ['Scholar','Standard supplies. Foes gain 1 HP in the lower halls and 2 in the archive.'],
 ['Ordeal','One fewer ration. Foes gain 25% HP, rounded up. From round 4, each reveal adds 1 strain and 1 enemy guard. Earn 1 extra silver per fight.']
]
export const depth=key=>({lift:1,ward:1,pit:1,stairs:2,armillary:2})[key]||0
export function health(base,key,level){
 const hp=base+depth(key)
 return level===2?Math.ceil(1.25*hp):hp
}
export const codex={
 Harlequin:'On odd rounds even x + y takes 4. On even rounds odd x + y takes 4. A single orthogonal step switches parity, a diagonal preserves it.',
 Axle:'A line through the Axle turns 45° clockwise each round, starting vertical. All points on it take 6. Use Fulcrum or Shoulder to move the line with its center.',
 Bellmouth:'Odd tolls deal 5 within radius 2, including the boundary. Even tolls deal 5 in the annulus 2 < r ≤ 4. Compare squared distances with 4 and 16. Moving the bell moves both circles.',
 Binder:'The nearest scholar at reveal anchors a chain. Ties favor the lower roster ID. Link scholars at distance ≤ 2, even through intermediaries. Everyone connected to the anchor takes 2 plus the size of that group. Pull a middle link away.',
 'Mirror Prior':'Odd rounds reflect across y = 4. Even rounds use x = 5. At half HP on reveal, the axes shift to y = 3 and x = 4. Matched pairs deal 4 per pair through guard. Each unpaired scholar takes 5. Pairing for one axis usually breaks the pairing for the other, and a round spent re-forming costs the party 20. Four scholars on the corners of a rectangle centred where the two axes cross are paired across both at once, so the same formation answers every round and needs rebuilding only when the shift moves the crossing. A lone survivor can stand on the axis to return 4. The Prior refreshes 5 guard (3 on Pilgrim).',
 Cantatrix:'Each living voice contributes ((x + 2y + round) mod 3) − 1. At half HP on reveal use 2x instead of x. A zero sum deals 7 through her guard. In this second phase, a balanced chord also hits anyone standing on 0 for 4. Otherwise everyone takes 2 + 2|sum|, capped at 8. She refreshes 5 guard (3 on Pilgrim). Try trading a +1 for a −1 when the total is +2.'
}
export const rooted=name=>['Rector','Cantor','Mirror Prior','Cantatrix'].includes(name)
const x=p=>p%10,y=p=>Math.floor(p/10),sq=(p,q)=>(x(p)-x(q))**2+(y(p)-y(q))**2
export function pattern(g,e,live,pts,offset=0){
 const round=g.round+offset,odd=round%2,low=offset?e.hp*2<=e.max:e.intent.low
 let cells=[],text='',links=[],marks={},damage=0,recoil=0,axis=null,circle=null
 switch(e.name){
 case 'Harlequin':
  cells=pts.filter(p=>(x(p)+y(p))%2!==odd)
  damage=4;text=(odd?'Even':'Odd')+' x + y · 4 damage'
  break
 case 'Axle':{
  const k=(round-1)%4
  cells=pts.filter(p=>{const a=x(p)-x(e.p),b=y(p)-y(e.p);return [a,a-b,b,a+b][k]===0})
  damage=6;text=['Vertical','Rising diagonal','Horizontal','Falling diagonal'][k]+' · 6 damage'
  if(cells.length>1)links.push([cells[0],cells.at(-1)])
  break}
 case 'Bellmouth':
  circle=[e.p,odd?[2]:[2,4]]
  cells=pts.filter(p=>odd?sq(p,e.p)<=4:sq(p,e.p)>4&&sq(p,e.p)<=16)
  damage=5;text=(odd?'Disk r ≤ 2':'Ring 2 < r ≤ 4')+' · 5 damage'
  break
 case 'Binder':{
  const root=live.find(h=>h.id===e.intent.target),group=root?[root]:[]
  for(const h of group)for(const t of live)if(!group.includes(t)&&sq(h.p,t.p)<=4){
   group.push(t);links.push([h.p,t.p])
  }
  cells=group.map(t=>t.p);damage=2+cells.length
  if(root)marks[root.p]='◆'
  text=offset?'Nearest scholar anchors the chain':root?root.name+' · chain of '+cells.length+' · '+damage+' each':'Chain broken'
  break}
 case 'Mirror Prior':{
  const a=(odd?4:5)-Number(low)
  axis=[odd?'y':'x',a]
  for(const h of live){
   const p=h.p,dx=odd?x(p):2*a-x(p),dy=odd?2*a-y(p):y(p),q=dy*10+dx
   if(dx>=1&&dx<=9&&dy>=1&&dy<=7&&p!==q&&live.some(t=>t.p===q)){
    if(p<q){links.push([p,q]);recoil+=4}
   }else if(p===q&&live.length===1)recoil=4
   else {
    cells.push(p)
    if(p!==q&&dx>=1&&dx<=9&&dy>=1&&dy<=7&&q!==e.p)marks[q]='◇'
   }
  }
  damage=5;text='Mirror '+axis.join(' = ')+' · 5 per unpaired scholar · '+recoil+' returned'
  break}
 case 'Cantatrix':{
  const value=p=>((low?2:1)*x(p)+2*y(p)+round)%3-1
  for(const p of pts)marks[p]=['−1','0','+1'][value(p)+1]
  const sum=live.reduce((n,t)=>n+value(t.p),0)
  if(sum){cells=live.map(h=>h.p);damage=Math.min(8,2+2*Math.abs(sum))}
  else if(live.length){
   recoil=7
   if(low){cells=live.filter(h=>!value(h.p)).map(h=>h.p);damage=4}
  }
  text=(low?'2x':'x')+' + 2y · sum '+(sum>0?'+':'')+sum+' · '+(sum?damage+' to all':'7 returned')+(low?' · on balance, 0 takes 4':'')
  break}
 }
 return {special:true,cells,text,damage,recoil,links,marks,axis,circle}
}
