import * as E from './engine.js'
// Replay real legal actions from the lesson checkpoint. No saves or XP.
export const drills=[
 ['Walk out of danger','A Scribe draws a red line through three scholars. It will deal 5 damage at the end of this round.','The line stays put. Move Elian one step right to the shining ring.','cell:23'],
 ['Try a technique','Elian is clear. He can still attack. His walk and his technique belong to the same turn.','Choose Plumb to start aiming.','skill:Plumb'],
 ['Choose the target','The red diamond is the Scribe. Its number is its remaining health.','Select the Scribe at (4, 4).','cell:44'],
 ['Read the result','The Scribe has 6 HP left. This is a preview. In a normal fight, Undo lets you try a different plan.','Commit Elian’s turn. The enemy waits until everyone acts.','commit'],
 ['Change the order','Any unspent scholar can go next. Ysra is already close enough to hit.','Select Ysra, the Fencer, in the roster.','pick:2'],
 ['Strike from here','A walk is optional. Keep Ysra in reach.','Choose Thrust for 3 damage.','skill:Thrust'],
 ['Find the diamond','The lit outline means you can reach the enemy.','Select the Scribe.','cell:44'],
 ['Leave a finishing blow','The Scribe will have 3 HP. Maud can finish it before that red line fires.','Commit Ysra’s turn.','commit'],
 ['Pick the Physician','Maud can fight as well as heal.','Select Maud in the roster.','pick:3'],
 ['Aim from a distance','Lancet reaches four spaces. The Scribe is in range.','Choose Lancet.','skill:Lancet'],
 ['Stop the attack','If an enemy dies, its attack disappears. You can save a friend without moving them.','Select the Scribe.','cell:44'],
 ['Check the floor','The red line is gone. Nobody has lost a single hit point.','Commit to clear the room.','commit']
]
export const echo=[
 ['One line, two bells','A wooden target has 9 HP. A line deals 6 now and will ring again next round.','Choose Sightline. You will aim it with a friend.','skill:Sightline'],
 ['Aim with a friend','Elian is on the left. Ivo is on the right. The target lies between them.','Select Ivo on the board to draw the line through the target.','cell:46'],
 ['Remember the gold line','The first strike hurt only the target. The dashed mark waits here until the end of the next round.','Commit the line. Your companions will wait in this exercise.','commit'],
 ['Leave the echo','The gold line is now due. It deals 3 to everyone on it, including both endpoints.','Move Elian one square down.','cell:32'],
 ['A walk is enough','The shape stays where it was drawn, even after you move.','Commit the walk without attacking.','commit'],
 ['Save the other end','Ivo is still standing on the line. Check his red loss number.','Move Ivo one square up.','cell:56'],
 ['Let the floor finish','The target is the only thing left on the line. The echo will hit before any enemy can act.','Commit and watch the echo clear the room.','commit']
]
export function model(part,index){
 const g=E.spar('drill'),list=part?echo:drills
 if(part){
  g.team[0].p=42;g.team[1].p=46;g.team.slice(2).forEach(h=>h.out=true)
  Object.assign(g.enemies[0],{hp:9,max:9})
 }
 E.reveal(g)
 if(part)g.enemies[0].intent={cells:[],text:'Practice target'}
 let k=0,mode=''
 for(const [, , ,action] of list.slice(0,index)){
  const [s,b]=action.split(':')
  if(s==='skill')mode=b
  if(s==='pick')k=Number(b)
  if(s==='cell'){
   const ability=mode||'Move'
   if(!E.legal(g,g.team[k],ability).includes(+b))throw Error('Invalid lesson action '+action)
   E.act(g,k,ability,[+b]);mode=''
  }
  if(s==='commit'){
   if(part&&g.round===1)g.team[1].done=true
   if(part)g.enemies[0].intent.cells=[]
   E.commit(g,k)
   if(part&&g.round===2)k=E.free(g)[0]?.k??k
  }
 }
 if(part&&!g.result)g.enemies[0].intent={cells:[],text:'Practice target'}
 return {g,k,mode,list}
}
