// The margins of the roster: what a particular scholar has become, as opposed
// to what their discipline can do.
//
// Every condition reads a fact the engine was already keeping, or a tally it now
// keeps alongside one. A scholar who never falls never earns `carried`, and one
// who always breaks alone never closes a rank; those absences are as much a
// portrait as the lines that are there.
//
// Three sets, because the three chapters remember differently. The Academy keeps
// a roster across weeks, so a margin lives on the scholar. The Cathedral keeps
// one party for one descent, so it lives on the team. The Library rebuilds its
// party for every encounter and has no roster at all, so there the margin is
// kept by DISCIPLINE in the chapter's own save — the chair persists even when
// the body does not, which is the Library's whole subject.
//
// Ids are prefixed per chapter so one lookup can serve all three.
export const academy=[
 {id:'first',title:'The first week',test:h=>(h.served||0)>=1},
 {id:'saviour',title:'A weight carried',test:h=>(h.saved||0)>=1},
 {id:'carried',title:'Carried',test:h=>(h.carried||0)>=1},
 {id:'blooded',title:'Blooded',test:h=>(h.scarred||0)>=1},
 {id:'held',title:'A rank closed',test:h=>(h.virtues||0)>=1},
 {id:'mastery',title:'A line chosen',test:h=>!!h.path},
 {id:'cured',title:'Discharged',test:h=>(h.cured||0)>=1},
 {id:'mourned',title:'A friend buried',test:h=>(h.mourned||0)>=1},
 {id:'doctor',title:'The full case',test:h=>(h.xp||0)>=5},
 {id:'tenured',title:'Five weeks',test:h=>(h.served||0)>=5}
]
export const cathedral=[
 {id:'c.bell',title:'The first bell',test:h=>(h.chambers||0)>=1},
 {id:'c.held',title:'A rank closed under the bell',test:h=>(h.virtues||0)>=1},
 {id:'c.corner',title:'The fourth corner',test:h=>(h.corners||0)>=1},
 {id:'c.whole',title:'Down on her own feet',test:h=>(h.chambers||0)>=4&&!h.fell}
]
export const library=[
 {id:'l.cross',title:'The first crossing',test:h=>(h.crossings||0)>=1},
 {id:'l.deep',title:'Five leaves',test:h=>(h.leaves||0)>=5},
 {id:'l.author',title:'The Author bound',test:h=>!!h.bound}
]
const sets=[academy,cathedral,library]
// Four voices, one per discipline, in the order the roster uses them:
// Surveyor, Penitent, Fencer, Physician.
export const passages={
 first:[
  'I drew the east stair twice and got two different answers. I have filed both. One of them is a lie and I intend to find out which.',
  'I said the whole office on the way down and forgot every word of it at the bottom. The forgetting is the part I will confess.',
  'They told me to keep two steps between me and anything with a mouth. I kept one. It worked, which is worse.',
  'Four went down and four came up. I have written the number in the ledger. I do not yet know how rare that line will look.'
 ],
 saviour:[
  'I put the chart down and picked a colleague up instead. The corridor was the same length in both directions, which I had always known and never once felt.',
  'This is the only part of the office I have ever performed correctly.',
  'Dropped my guard, got a shoulder under them, walked. Slowest I have ever moved. Would do it again tomorrow.',
  'I have carried bodies before. Carrying one that still argues with you is an entirely different weight.'
 ],
 carried:[
  'Someone carried me out through a corridor I had charted myself. I could not have told you which way was up. The chart was right. I was not.',
  'I have knelt for others all my life. Being lifted is a different sacrament, and I was not ready for it.',
  'Woke on somebody’s shoulder with my own blood in my ear. First time I have been the thing that needed moving.',
  'I am the one who kneels. Lying down and looking up at a colleague’s face, I understood for the first time what that expression costs.'
 ],
 blooded:[
  'There is now a direction I will not walk first. I have not marked it on anything. I know exactly where it is.',
  'I asked to be given a burden and I have been given one. I find that I would like to return it.',
  'Hands will not do what I tell them on the first beat any more. The second beat is fine. There is not always a second beat.',
  'I have written my own name in the column I keep for the afflicted. The handwriting is not as steady as the rest of the page.'
 ],
 held:[
  'Six. The room went very narrow. Then I counted the people standing inside two paces of me, and the number was enough, and the narrowness stopped.',
  'I expected the dark and got hands instead. Two of them, close enough to touch. I am told this is what the rule meant all along.',
  'I was one breath from coming apart, and somebody was standing exactly where I would have fallen. So I did not.',
  'I have watched this break in others and written the word for it. It did not break. I shall have to find another word.'
 ],
 mastery:[
  'I have stopped drawing everything. A chart that shows all of it shows none of it. This is either discipline or cowardice, and I have chosen to call it the first.',
  'The vow has a shape now. I know exactly whose weight I am asking for, and I have stopped pretending it is everyone’s.',
  'Picked a line and stopped trying the others. Half my repertoire gone, and I have never been faster.',
  'I have specialised, which is to say I have decided in advance whom I will reach first. I would rather not have had to decide.'
 ],
 cured:[
  'Three silver and an afternoon, and the direction is a direction again. I have been back and walked it twice, to be certain.',
  'The chaplain took it off me without comment, as though it were a coat. I had been wearing it for weeks.',
  'Mended. The first beat is mine again. I had not noticed how much I was apologising for it.',
  'I have been the patient and I have been discharged. I intend to be considerably kinder about the paperwork.'
 ],
 mourned:[
  'I have their last position to the square. I keep the page. I do not look at the page.',
  'I vowed to take the blow, and the blow went elsewhere. There is no office for this. I have begun writing one.',
  'We swapped places all season. The last time, I was the one who got the better square.',
  'I had the bandage already out. The arithmetic was simply against me that round. I have checked it since, several times, hoping to find an error.'
 ],
 doctor:[
  'They have given me the full instrument case. I use three of them. The rest I carry so that I know that I could.',
  'I know every form of the office now. The one I say most often is still the shortest.',
  'Full kit. Every line available to me, and I have started choosing the dull one, which they tell me is what mastery looks like.',
  'I can now do everything the faculty teaches. It is not, as it turns out, everything.'
 ],
 tenured:[
  'Five weeks of surveys. The building does not agree with itself between Mondays, and I have stopped filing that as an error.',
  'I no longer pray on the stair. I say the names of the ones still walking, and that appears to serve.',
  'Five weeks. I have started flinching before things happen, which they tell me is experience.',
  'Five weeks. I know all their resting pulses. I know which of them lies about pain, and in which direction.'
 ],
 'c.bell':[
  'The floor became a ceiling and my instruments did not object. I have stopped trusting my instruments.',
  'We rang back. Something rang again, in a key I do not have a name for.',
  'Climbing costs one step. Nobody mentioned that the step was straight up.',
  'Four went down, four are standing, in a building that is upside down. I have started a second ledger.'
 ],
 'c.held':[
  'Six, under the bell. I measured the distance to the nearest two, and the measurement held me up.',
  'No one asked me to choose this time. The bell rang, the others were close, and that was the whole of it.',
  'Broke, and did not. Two of them inside two paces. I have never been so glad to be crowded.',
  'The break came and the rank caught it. I have no bandage that does that.'
 ],
 'c.corner':[
  'Four points, one of them off the plane. I have drawn this a hundred times. I had never stood inside one.',
  'I was the fourth corner. For once the geometry wanted all of me, and not merely my shoulder.',
  'Held a square and did nothing else for three rounds. Hardest fight of my life.',
  'I stood still on a marked stone while a man’s shell came apart. There was nothing to treat. I found that difficult.'
 ],
 'c.whole':[
  'Down the whole cathedral without once being carried. I have the route to the square.',
  'I came to the last vault on my own feet. I had assumed I would be owed to someone by then.',
  'Clean run, top to bottom. Not a scratch worth the name. Ask me again about the next one.',
  'I reached the vault having needed nothing from anybody. It is a strange thing to be faintly disappointed by.'
 ],
 'l.cross':[
  'I stepped sideways into a direction that is on none of my charts, and arrived somewhere I had already been.',
  'There is a version of this room in which I did not come. I have stood in both. I prefer this one, barely.',
  'Walked through a wall that was not there and came out in the same room, which was a different room.',
  'My patient and I were one step apart and in separate worlds. The bandage still worked. I am relieved and unsettled.'
 ],
 'l.deep':[
  'The rule for crossing changed and nobody announced it. Columns reversed. I have rewritten the key twice.',
  'Five leaves in. I have stopped asking which of the rooms is the real one.',
  'Five leaves. The veil has started lying about distance, and I have started expecting it to.',
  'Range is read from the room you are standing in. I have reached for someone and missed by an entire world.'
 ],
 'l.author':[
  'Five corners in four directions. I drew it. It closed. I am still not certain I understand what I drew.',
  'We shut him inside a shape. There was no violence in it, only geometry, which is somehow worse.',
  'Boxed him in four dimensions. Could not tell you how. Could do it again.',
  'The Author is bound and everyone walked out. I have written the line. It is the shortest line in the ledger.'
 ]
}
export const passage=(id,k)=>passages[id]?.[k]||''
export const find=id=>sets.flat().find(b=>b.id===id)
// Earned beats, kept in the order the set declares rather than the order they
// happened to fire, so a margin reads as an arc instead of a log.
export function inscribe(h,set=academy){
 if(!h)return []
 const had=new Set(h.annals||[])
 const fresh=set.filter(b=>!had.has(b.id)&&b.test(h)).map(b=>b.id)
 if(fresh.length){
  const order=id=>{const i=set.findIndex(b=>b.id===id);return i<0?-1:i}
  h.annals=[...(h.annals||[]),...fresh].sort((a,b)=>order(a)-order(b))
 }
 return fresh
}
export const written=h=>(h?.annals||[]).map(id=>({id,title:find(id)?.title||id,text:passage(id,h.k)}))
export const latest=h=>written(h).at(-1)||null
// The one thing a margin changes: a composed scholar recovers one extra point
// of strain wherever strain is recovered. ONE threshold, not one per beat — a
// bonus that grew with the margin would outrun every trait in the game by the
// fifth week.
//
// It is strain and not guard on purpose, and the purpose was measured. A flat
// +1 guard at reveal reads as the smallest unit in the game, and in most rooms
// it is: a point or two of damage saved. In the two long ones it is not. It
// took the Glass Cloister from 34 HP lost to 15.75 and turned its 3-in-4 into
// 4-in-4, and the Rector from 28.25 to 20 — quietly settling a room that was
// deliberately left alone. Strain touches the break clock instead, which is
// what a margin is thematically about, and changes no damage arithmetic inside
// a room at all: the balance tables are identical with it on and off.
export const composure=3
export const composed=h=>(h?.annals||[]).length>=composure
export const relief=h=>composed(h)?2:1
