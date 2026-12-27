// The journal is shared by the three campaigns. Its keys are story events,
// independent of combat saves, party composition, retries and practice.
import * as S from './slots.js'
const entries={
 supper:[0,'The fifth place','The kitchen ledger','Four scholars came down to supper on the night the eastern stair fell. Cook laid five places. When I went to clear the spare bowl, someone had eaten the broth and picked out every onion.','By morning the faculty of medicine had vanished. In the west window, a finger had traced a little stair in the frost. Beneath it, two words. “Count again.”'],
 chalk:[0,'The answer','On the back of a slate','We drew a line. A heartbeat later, a hand we could not see drew it again. I tapped the slate twice. Two taps came back, then three more.','I knew that knock once.'],
 ward:[0,'A page cut short','Infirmary register','A narrow strip has been cut from the roll of patients. I laid the page against the lamp. The pen had scored the sheet beneath. “Discharged into the care of the Rector. Still answering from below.”'],
 ledger:[0,'The cost of a name','A note in the Rector’s hand','The book sets down the death of every person entered in it. I took my apprentice’s name out. I had thought it would suffice to scrape away the ink.','Today I walked past her in the corridor. I did not know her face.'],
 plate:[0,'The west window','On the rim of the first plate','The reverse bears five thumbprints. Four are dark with soot. The fifth is clean and small. When we press it, a bell sounds under the floor. Two strokes. Then three.'],
 bell:[1,'Call and response','Ivo’s account','We hung the Rector’s plate by a thread. It swung toward the ceiling. The bell there sounded twice. I gave it the other three strokes and someone on the far side laughed.'],
 porch:[1,'An old habit','A page from Maud’s casebook','The keeper dropped a spoon. I put it in my bag before I knew why. There are teeth marks halfway up the handle. Someone used to bite it when I stitched her hands.'],
 pipes:[1,'A song for two','The organist’s margin','One set of keys lies on the floor and another on the ceiling. The music divides between them. Halfway through the hymn a second pair of hands took up the upper part.'],
 pendulum:[1,'The short swing','Ysra’s account','I ducked too late. Something caught the back of my collar. “Feet first, idiot,” said a voice I have missed for ten years.'],
 graves:[1,'An empty grave','Burial register','The fifth grave holds a school satchel full of onion skins. In its lining we found a library ticket. The borrower’s name is gone. The book is eleven years overdue.'],
 rose:[1,'The glassworker','A scrap of tracing paper','From the Crown, the window shows four mourners carrying a coffin. Viewed from the Crypt, a girl inside the coffin has her shoulder under the lid. She is helping them carry it.'],
 vault:[1,'The other side','The Architect’s deposition','“The Rector paid me to build a room the book could never find. I did. Then his apprentice asked me to put a door in it.”','He points to the space between two identical drawings. “She has held it open all these years.”'],
 leaf0:[2,'A reader’s mark','Elian','I crossed the aisle. My lamp went with me. Its shadow stayed behind, bent over a book.'],
 leaf1:[2,'The open cell','Ysra','Someone scratched a tally into the bars. Eleven winters. The last mark trails off into the air.'],
 leaf2:[2,'A correction','Maud','I wrote “Who are you?” on a slip and pushed it through. It came back in my own handwriting, corrected in red. “Who were we?”'],
 leaf3:[2,'The lending desk','Ivo','The worm chewed through the catalogue. In the hole it left, we could see our kitchen. Cook was laying out the bowls.'],
 leaf4:[2,'In triplicate','The borrower','In one room I grew old. In another I never left the Academy. In this one I learned to reach you by tracing your lines a second time.'],
 leaf5:[2,'The missing street','Elian','The Cartographer rubbed out one street on his map. For a moment I could see the house where we grew up. There were five hooks for coats.'],
 leaf6:[2,'A turn of the wrist','Ysra','I turned the staircase on its side. A girl tumbled out laughing. I said “Feet first, idiot,” without thinking. She threw her arms around me.'],
 leaf7:[2,'The Author’s bargain','The borrower','“He offered to put me back in the roll. All I had to do was tell him which of you would take my place.”','She holds up a pen, snapped neatly in two.'],
 leaf8:[2,'The fifth chair','Maud','She bit down on the spoon while I bound her hand. I remembered the first time, and all the years between. “Nell,” I said. She let go of the spoon.','Somewhere in the stacks a pen began to scratch.'],
 leaf9:[2,'An unsigned page','Nell','The Author’s last page has a line for my name and a line for the day I die. My hand is steady now. I tear the page across the middle and give you the top half.','“What shall we do with this?”']
}
export const endings={
 ink:['Enter Nell in the roll','The registrar hesitates over the missing date. Nell takes the pen from him and writes “Present.” At supper Cook sets five places without being asked.'],
 fire:['Feed the page to the fire','The ink curls into smoke. No one at the Academy can tell us who the stranger is. At supper Cook sets down a fifth bowl. “I remember what she likes,” he says, fishing out the onions.']
}
const storageKey='manifold.chronicle.1'
const chapters=['The Ruined Academy','The Inverted Cathedral','The Unwritten Library']
export function journal(store){
 let seen=new Set(['supper']),ending=''
 try{
  const data=JSON.parse(store?.getItem(storageKey))
  for(const id of data?.seen||[])if(Object.hasOwn(entries,id))seen.add(id)
  if(Object.hasOwn(endings,data?.ending))ending=data.ending
 }catch{}
 function write(){
  try{store?.setItem(storageKey,JSON.stringify({seen:[...seen],ending}))}catch{}
 }
 function discover(id){
  if(!Object.hasOwn(entries,id)||seen.has(id))return
  seen.add(id);write()
 }
 // Recover only milestones the old save format actually records.
 function recover(academy,cathedral,library){
  if(academy&&!academy.study){
   if(academy.stats?.wins||academy.won)discover('chalk')
   if(academy.bound||academy.stage>1||academy.won)discover('ward')
   if(academy.won){discover('ledger');discover('plate')}
  }
  if(cathedral?.team){
   discover('bell')
   for(const id of ['porch','pipes','pendulum','graves','rose','vault'])
    if(cathedral.clears?.includes(id))discover(id)
  }
  for(let i=0;i<9&&i<library?.highest;i++)discover('leaf'+i)
  if(library?.g?.i===9&&library.g.state==='clear')discover('leaf9')
 }
 function decide(choice){
  if(!seen.has('leaf9')||!Object.hasOwn(endings,choice))return
  ending=choice;write()
 }
 function scene(id,full=false){
  if(!Object.hasOwn(entries,id))return ''
  const [ch,title,voice,body,tail]=entries[id]
  return `<article class="fragment ink${ch}">${full?`<div class="kicker">${chapters[ch]}</div><h2>${title}</h2>`:''}
   <div class="scribe">${voice}</div><p>${body}</p>${tail?'<p>'+tail+'</p>':''}
   ${id==='leaf9'&&ending?`<div class="scribe">Afterword</div><p>${endings[ending][1]}</p>`:''}</article>`
 }
 function read(btn,index=0){
  const pages=Object.keys(entries).filter(id=>seen.has(id))
  const i=Math.min(Math.max(index,0),pages.length-1)
  return `<div class="memoir"><div class="folioArt ink${entries[pages[i]][0]}"></div>
   ${pages.length>2?`<div class="bookmarks">${chapters.map((title,ch)=>{
    const page=pages.findIndex(id=>entries[id][0]===ch)
    return page<0?'':btn('story:'+page,['Academy','Cathedral','Library'][ch],'mini '+(entries[pages[i]][0]===ch?'active':''))
   }).join('')}${btn('story:'+(pages.length-1),'Last page','mini')}</div>`:''}
   ${scene(pages[i],true)}
   <nav>${btn('story:'+(i-1),'‹ Previous','mini',i===0)}<small>${i+1} / ${pages.length}</small>${btn('story:'+(i+1),'Next ›','mini',i===pages.length-1)}</nav>
   <small>Pages collected across all campaigns. Clear rooms to find more.</small></div>`
 }
 return {recover,discover,decide,scene,read,get ending(){return ending},get count(){return seen.size}}
}
let local
try{local=globalThis.localStorage}catch{}
export const tale=journal(local)
function loadChapter(key){
 try{return JSON.parse(local?.getItem(key))}catch{return null}
}
// Every ledger, not just the open one. The Chronicle is the reader's, not the
// party's, so a page found in the third ledger stays found while the first is
// open — and erasing one ledger does not take its pages with it.
for(let slot=0;slot<S.count;slot++)
 tale.recover(...S.parts.map(which=>loadChapter(S.keyFor(slot,which))))
export function chapterMark(i){
 const drawing=[
  'M30 9 9 46H51ZM30 9V46M9 46 40.5 27.5M51 46 19.5 27.5',
  'M30 7 50 19V41L30 53 10 41V19ZM10 19 30 31 50 19M30 31V53M10 41 30 29 50 41M30 7V29',
  'M10 10H50V50H10ZM20 20H40V40H20ZM10 10 20 20M50 10 40 20M50 50 40 40M10 50 20 40'
 ][i]
 return `<svg class="chapterMark" aria-hidden="true" viewBox="-4 -4 68 68" fill="none" stroke="currentColor"><circle cx="30" cy="30" r="30" opacity=".48"/><path d="M30 -3V4M30 56V63M-3 30H4M56 30H63" stroke-width="2"/><path d="${drawing}" stroke-width="1.55"/></svg>`
}
