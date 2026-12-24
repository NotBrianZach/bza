import {legacy} from './faculty.js'
// Personal advancement is separate from the shared library.
export const schools=[
 ['Compass','Bisector','Voronoi'],
 ['Fulcrum','Balance','Partition'],
 ['Orbit','Determinant','Ricochet'],
 ['Integral','Half-life','Diffusion']
]
export const techniques={
 Compass:['4 in a diameter disk','Choose an ally as the other endpoint of a diameter. Hit the closed disk for 4 and leave an echo.','A point P is inside when (P−A) · (P−B) ≤ 0. At zero, the angle at P is a right angle unless P is an endpoint.'],
 Bisector:['5 equidistant · rest 1 round','Choose an ally. Cannot be used on consecutive rounds. Deal 5 to enemies equally distant from you and that ally. The line echoes next round. Only pairs with a line through at least one board point light up.','Solve |P−A|² = |P−B|². The quadratic terms cancel, leaving a perpendicular line. Some lines miss every lattice point.'],
 Voronoi:['4 in your nearest region','Strike for 4 where you are strictly closer than every other scholar. The echo remembers that territory even if the team moves. Requires another standing scholar.','Each neighbor cuts the plane along a perpendicular bisector. Intersect the nearer half-planes to obtain your Voronoi cell. Ties are excluded.'],
 Fulcrum:['Reflect a foe · hit 2','Pick a movable foe within 3, then an empty pivot one step from it. Reflect through that pivot into a free point and deal 2. A diagonal pivot works too.','Point reflection maps P to 2C−P. The pivot C is the midpoint. Reflecting twice through C returns the original point.'],
 Balance:['Share HP · 2 guard at 3+','Choose a companion within 4. Transfer up to 5 HP from the healthier to the weaker, stopping at the mean or their maximum. This transfer conserves total HP. Moving at least 3 HP grants the recipient 2 guard.','Transfer floor(|a−b|/2) before the caps. Odd totals leave a one-point difference. The sum is invariant.'],
 Partition:['Divide 8 guard · once','Split 8 guard across all standing scholars once per room. Leftover points go to the nearest first, then lower roster ID. Guard still caps at 6.','Euclidean division gives 8 = nq + r. With three scholars each receives two, and the nearest two receive one more.'],
 Orbit:['90° · hit 3–4 · guard 1','Choose a foe within 2. Swing a quarter turn counterclockwise around it and hit for 3, or 4 at exactly radius 2. Gain 1 guard. Your landing must be empty. This leap does not cost your walk.','Relative to the enemy, (x,y) becomes (−y,x). The radius stays fixed and four quarter turns return you to the start.'],
 Determinant:['After moving · 2 to 5','Walk first, then choose a foe within 3. Deal 2 plus the area spanned by your walk and the vector to your foe, up to 5 total.','Area = |uₓvᵧ − uᵧvₓ|. A straight charge adds zero. A sideways step across the attack line can double your hit.'],
 Ricochet:['2 outward · 4 reflected','Choose a lit point on the outer wall. Deal 2 on the way out and 4 after reflection. If both legs cross a foe, only the larger hit lands. Corners and paths that miss all foes are excluded.','At a vertical wall reverse the horizontal component of the direction. At a horizontal wall reverse the vertical one. The angle of reflection equals the angle of incidence.'],
 Integral:['Spend a wound · up to 7','Pick a bleeding scholar within 3, then a foe within 4 of you. Clear the wound and deal the next three ticks as damage, capped at 7.','A discrete integral adds the samples. With rate 1 and growth 1, the next three ticks give 1 + 2 + 3 = 6.'],
 'Half-life':['4, 2, 1 over time · once','Mark one foe within 3 once per room. It takes 4, then 2, then 1 damage at consecutive round ends, after enemy actions. Guard and seals apply each time.','Apply dₙ₊₁ = floor(dₙ / 2). This finite geometric sum deals 7 before defenses. The target gets to act before each dose.'],
 Diffusion:['Spread 6 healing · once','Choose a scholar within 3. Distribute six points of healing among standing allies within 2 of them, one at a time to the largest current HP deficit. Once per room.','This is discrete leveling. Repeatedly reducing the largest deficit tends to equalize missing HP. Ties go to lower roster ID.']
}
export const paths=[
 [['Cartographer','Give each ally on a due echo 2 guard at reveal, including yourself.'],['Architect','Constructions that catch two or more enemies deal 1 extra damage to each.']],
 [['Bastion','At reveal, give other scholars within 1.5 points of you 2 guard.'],['Martyr','Vow absorbs 6 instead of 4.']],
 [['Dervish','Gain 2 guard after Orbit, Passage or Bond.'],['Duelist','Thrust deals 2 extra damage if its target has no other foe within 2.']],
 [['Surgeon','Suture restores 7 instead of 5.'],['Analyst','Integral can deal up to 10 and samples four ticks instead of three.']]
]
export const ranks=['Novice','Adept','Fellow','Master']
export const thresholds=[0,1,3,5]
export const experience=h=>h.xp??(h.marks||0)*2
export const rank=h=>thresholds.filter(n=>experience(h)>=n).length-1
export const slots=h=>[1,2,2,3][rank(h)]
export function prepare(h){
 h.trait??=legacy(h)
 h.xp=experience(h)
 h.loadout=(h.loadout||[]).filter(s=>schools[h.k].includes(s)).slice(0,slots(h))
 for(const s of schools[h.k])if(h.loadout.length<slots(h)&&!h.loadout.includes(s))h.loadout.push(s)
 return h
}
export function migrate(g){
 if(!g)return g
 for(const h of [...g.roster,...(g.team||[])])prepare(h)
 g.level??=1
 g.version=2
 return g
}
export function equip(h,i){
 const s=schools[h.k][i]
 if(rank(h)<1||!s||h.loadout.includes(s))return
 h.loadout=[...h.loadout.slice(1),s]
}
export function specialize(h,i){
 if(rank(h)>=2&&paths[h.k][i])h.path=paths[h.k][i][0]
}
export function advance(g){
 g.gains=[]
 if(g.study)return
 for(let h of g.team){
  if(h.dead||h.out)continue
  const old=rank(h)
  h.xp=experience(h)+1
  prepare(h)
  const level=rank(h)
  g.gains.push({k:h.k,level,promoted:level!==old})
 }
}
