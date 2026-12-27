// What a scholar becomes from what a scholar did.
//
// Traits are given at the coach and never change. Afflictions arrive from a
// single bad moment and are cured for silver. Quirks are the third thing: a
// record that accumulates, one line at a time, across every expedition a
// scholar walks home from.
//
// ── Earned, never rolled ──────────────────────────────────────────────────
//
// faculty.js opens with the rule this file lives under — nothing in the game
// rolls. So a quirk is not a draw from a bag; it is a PREDICATE over a tally the
// expedition actually recorded. `Chalk-handed` is not luck, it is what being the
// scholar who felled twenty foes looks like written down. Two scholars with
// identical tallies get identical quirks, forever, and a player who reads this
// file can aim at one deliberately. That is the intent: the library is a list of
// things worth doing, not a slot machine.
//
// ── The tally ─────────────────────────────────────────────────────────────
//
// engine.js maintains `h.tally` at four seams (hit, stricken, act, returnHome)
// and nowhere else. Adding a counter means adding it there; do not grow a fifth
// write site, because the whole reason these predicates are
// trustworthy is that the numbers behind them come from one place.
//
// ── One per return, and a ceiling ─────────────────────────────────────────
//
// At most one gift and one burden per homecoming, first match in library order,
// so the list grows at the pace of a campaign rather than all at once on the
// first good week. ROOM caps each side: a scholar full of gifts stops earning
// them, which is deliberate — it makes the early weeks the ones that define a
// scholar, and it keeps the roster readable. Order in `library` is therefore
// load-bearing twice: it is match priority AND it is which quirk a nearly-full
// scholar gets. Specific and hard-won conditions go first.
export const ROOM=3

// Effects are declared, not coded. Each optional field is read by exactly one
// seam, listed here so a new quirk never needs an engine change:
//
//   guard(round,fallen,hurt) extra guard at reveal        faculty.spirit
//   brace                    added to a Brace             faculty.brace
//   steps                    added to the step allowance  engine.steps
//   ward                     damage subtracted, after seals and before guard
//                                                         engine.hit
//   strain                   added to strain taken        engine.stricken
//   mend                     added to healing received    engine.mend
//   purse                    silver on returning          engine.returnHome
//   study                    folios on returning          engine.returnHome
//   rest                     HP regained on returning     engine.returnHome
//
// A field absent means no effect at that seam. Numbers stay small on purpose:
// a scholar can hold three of these at once and they stack with a trait, a
// virtue and an affliction, so 1 and 2 are the vocabulary and 3 is a boss.
export const library=[
 // ── Gifts ────────────────────────────────────────────────────────────────
 // Hard-won first: these need a whole campaign behind them.
 {name:'Chalk-handed',kind:'gift',note:'1 extra guard at reveal. Brace gives 1 more.',
  earn:t=>t.slain>=20,guard:()=>1,brace:1},
 // First round only. Every round, the guard kept a scholar unhurt and so kept
 // itself: it alone took a base party's Glass Cloister from 34 HP lost to 10.
 {name:'Unbroken',kind:'gift',note:'2 extra guard on the first round while unhurt.',
  earn:t=>t.trips>=4&&t.wounds>=10&&!t.broke&&!t.fell,guard:(round,fallen,hurt)=>round===1&&!hurt?2:0},
 {name:'Rector-felling',kind:'gift',note:'2 extra guard on the first round.',
  earn:t=>t.bosses>=1,guard:round=>round===1?2:0},
 {name:'Tempered',kind:'gift',note:'1 less strain from every source.',
  earn:t=>t.held>=2,strain:-1},
 {name:'Stretcher-bearer',kind:'gift',note:'1 extra step. Healing from others arrives whole.',
  earn:t=>t.saved>=3,steps:1,mend:1},
 {name:'Twice-carried',kind:'gift',note:'2 extra guard once a companion has fallen.',
  earn:t=>t.carried>=2,guard:(round,fallen)=>fallen?2:0},
 {name:'Scar-read',kind:'gift',note:'1 damage turned aside.',
  earn:t=>t.wounds>=30,ward:1},
 // One for each discipline's own work: blows taken under a Vow, foes caught in
 // constructions, ripostes landed, HP given to others. These are what make a
 // Penitent and a Physician come home different from the same descent.
 {name:'Late-waking',kind:'gift',note:'1 extra guard from round three onward.',
  earn:t=>t.shielded>=4,guard:round=>round>=3?1:0},
 {name:'Marginalian',kind:'gift',note:'1 extra folio banked.',
  earn:t=>t.drawn>=24,study:1},
 {name:'Quick-footed',kind:'gift',note:'1 extra step.',
  earn:t=>t.answered>=4,steps:1},
 {name:'Lamp-tending',kind:'gift',note:'1 extra guard on even rounds.',
  earn:t=>t.mended>=20,guard:round=>round%2===0?1:0},
 {name:'Steady-handed',kind:'gift',note:'Brace gives 1 more.',
  earn:t=>t.slain>=8,brace:1},
 {name:'Steeled',kind:'gift',note:'1 extra guard while at half health or below.',
  earn:t=>t.wounds>=10,guard:(round,fallen,hurt)=>hurt?1:0},
 // Whole-party facts last. Everyone shares them, so when they came first they
 // filled every scholar's three places with the same names.
 {name:'Thrift',kind:'gift',note:'1 extra silver banked.',
  earn:t=>t.trips>=5,purse:1},
 {name:'Well-slept',kind:'gift',note:'2 more HP regained at home.',
  earn:t=>t.trips>=3&&!t.fell,rest:2},
 // No flat +1 guard for simply having come home. Everyone would hold it by
 // week two, and annals.js measured what that does to the long rooms.

 // ── Burdens ──────────────────────────────────────────────────────────────
 // Earned the same way and just as deterministic. A scholar who keeps being
 // carried off the board keeps paying for it.
 {name:'Grave-shy',kind:'burden',note:'No guard at reveal once a companion has fallen.',
  earn:t=>t.fell>=3,guard:(round,fallen)=>fallen?-6:0},
 {name:'Flinching',kind:'burden',note:'1 more strain from every source.',
  earn:t=>t.broke>=3,strain:1},
 {name:'Gun-shy',kind:'burden',note:'1 less guard on the first round.',
  earn:t=>t.echoes>=4,guard:round=>round===1?-1:0},
 {name:'Dead-weight',kind:'burden',note:'1 less step.',
  earn:t=>t.carried>=3,steps:-1},
 {name:'Open-handed',kind:'burden',note:'1 less silver banked.',
  earn:t=>t.retreats>=3,purse:-1},
 {name:'Slow-rising',kind:'burden',note:'2 less HP regained at home.',
  earn:t=>t.fell>=2,rest:-2},
 {name:'Thin-skinned',kind:'burden',note:'Brace gives 1 less.',
  earn:t=>t.wounds>=20&&t.broke>=1,brace:-1},
 {name:'Ink-stained',kind:'burden',note:'1 less folio banked.',
  earn:t=>t.retreats>=2,study:-1},
 {name:'Sleepless',kind:'burden',note:'1 less guard on even rounds.',
  earn:t=>t.strained>=24,guard:round=>round%2===0?-1:0},
 {name:'Overcareful',kind:'burden',note:'1 less guard while unhurt.',
  earn:t=>t.retreats>=1&&t.rooms<3,guard:(round,fallen,hurt)=>hurt?0:-1},
 {name:'Brittle',kind:'burden',note:'1 less guard while at half health or below.',
  earn:t=>t.fell>=1&&t.wounds>=10,guard:(round,fallen,hurt)=>hurt?-1:0},
 {name:'Hollowed',kind:'burden',note:'1 less guard at reveal.',
  earn:t=>t.broke>=1&&t.trips>=2,guard:()=>-1},
 {name:'Short-winded',kind:'burden',note:'1 less guard from round three onward.',
  earn:t=>t.strained>=12,guard:round=>round>=3?-1:0},
 {name:'Unlettered',kind:'burden',note:'1 less folio banked.',
  earn:t=>t.trips>=3&&t.rooms<6,study:-1}
]

export const find=name=>library.find(q=>q.name===name)
export const blank=()=>({trips:0,rooms:0,slain:0,wounds:0,strained:0,held:0,broke:0,fell:0,saved:0,carried:0,bosses:0,retreats:0,echoes:0,drawn:0,shielded:0,answered:0,mended:0})
// A record begun before a counter existed starts that counter at nothing.
export const tally=h=>({...blank(),...h.tally})
export const held=h=>(h.quirks||[]).map(find).filter(Boolean)
const room=(h,kind)=>held(h).filter(q=>q.kind===kind).length<ROOM

// Sum one declared number across everything a scholar carries. The guard field
// is a function because it asks about the round; the rest are plain numbers.
export function sum(h,field,...args){
 let n=0
 for(const q of held(h)){
  const v=q[field]
  if(v==null)continue
  n+=typeof v==='function'?v(...args):v
 }
 return n
}

// What this homecoming adds: at most one of each kind, first match wins.
//
// Returns the names rather than mutating, because returnHome wants to put them
// in the week's summary and a function that both decides and announces is one
// that cannot be tested without a whole game around it.
export function earned(h){
 const t=h.tally
 if(!t)return []
 const out=[]
 for(const kind of ['gift','burden']){
  if(!room(h,kind))continue
  const q=library.find(q=>q.kind===kind&&!(h.quirks||[]).includes(q.name)&&q.earn(t))
  if(q)out.push(q.name)
 }
 return out
}
export function record(h){
 const gained=earned(h)
 if(gained.length)h.quirks=[...(h.quirks||[]),...gained]
 return gained
}
// Shown wherever a scholar is listed. Gifts read as marks, burdens as chains.
export function ledger(h){
 const list=held(h)
 if(!list.length)return ''
 return `<span class="quirks">${list.map(q=>`<span class="${q.kind}" title="${q.note}">${q.kind==='gift'?'✚':'⛓'} ${q.name}</span>`).join('')}</span>`
}
