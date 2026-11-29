/**
 * The DJs — who puts the first record on, and where they are listening from.
 *
 * A new game opens on an empty table, and the player's first act used to be
 * searching a catalogue from nothing. That is the coldest possible start: you
 * cannot react to anything, so you have to *invent*, which is the hardest move
 * in the game and the one a new player is least equipped for.
 *
 * So something else can open, and the thing that opens has a taste. A DJ is a
 * sentence of disposition handed to the interpreter when it is asked for an
 * opening offering — not a filter and not a scope, which already exist and do
 * something else. Scope narrows what is *allowed*; a DJ says what is *wanted*
 * inside it.
 *
 * ── WHY THEY COME FROM SOMEWHERE ────────────────────────────────────────────
 *
 * The first roster was dispositions without addresses — an Archivist, a Crate
 * Digger, a Contrarian. They worked, and they were thin: "reaches for the
 * obscure" describes a thousand records equally well, so the openings it
 * produced were arbitrary inside a slightly smaller box. A place is a real
 * constraint on taste in a way an adjective is not. Kingston in 1976 and
 * Sheffield in 1980 were both interested in machines and bass and both
 * suspicious of the polished take, and they do not produce remotely the same
 * record — because a scene is a set of arguments people were actually having,
 * and the interpreter knows those arguments.
 *
 * So each one is somewhere, and the somewhere is the part doing the work.
 *
 * ── WHAT A PLACE IS NOT ─────────────────────────────────────────────────────
 *
 * **Not a fence.** A selector in Kingston may open with a Scottish folk record;
 * what the place supplies is what they will hear IN it. That guarantee is not
 * left to each brief to remember — it is appended once, by `djBrief`, so a
 * roster of twenty cannot drift into twenty local radio stations.
 *
 * **Not an accent.** Every brief is written as taste and scene knowledge, never
 * as dialect, catchphrase or performance. A persona that reproduces how people
 * somewhere are imagined to *talk* is a costume, and it would also be the one
 * thing here that could embarrass somebody who is actually from there. What a DJ
 * knows is the argument; what they sound like is the player's voice setting,
 * which is a different control in a different file.
 *
 * ── THE LIST IS NOT THE LIMIT ───────────────────────────────────────────────
 *
 * These are starting points and the player can write their own; `normalizeDj`
 * exists so a custom one is held to the same shape. Storage of custom DJs is NOT
 * here — this file is a pure registry with no browser in it, for the same reason
 * `voices.ts` is: `tuning.ts` validates against these and must not acquire a
 * localStorage dependency on the way. The browser layer stores, this layer says
 * what a valid one looks like.
 */

export interface Dj {
  id: string
  /** What the picker calls them. */
  name: string
  /** Where they are listening from. Shown beside the name; part of the brief. */
  from: string
  /** One line, so a player can choose before hearing anything. */
  is: string
  /**
   * The disposition, in the second person, handed to the interpreter when it is
   * asked for an opening.
   *
   * Written as an instruction about TASTE rather than about mechanics. "Pick
   * something from before 1970" is a filter and belongs in scope; "you trust the
   * take that has had time to be argued with" is a disposition, and it produces
   * a different answer every time while still sounding like the same person.
   */
  brief: string
  /** True for a DJ the player wrote. Set by the browser layer, never here. */
  custom?: boolean
}

export const DJS: Dj[] = [
  {
    id: 'kingston',
    name: 'The Selector',
    from: 'Kingston, 1976',
    is: 'Believes the version is the song and the B-side is the point.',
    brief:
      'You came up on sound systems, where a record is raw material and the ' +
      'version on the flip is where the engineer says what they actually think. ' +
      'You reach for space — the drop-out, the echo that outlasts the note, the ' +
      'bass that arrives late and stays. You are unimpressed by a perfect take and ' +
      'very interested in a brave one, and you assume a crowd is standing in front ' +
      'of you waiting to be moved rather than informed.',
  },
  {
    id: 'lagos',
    name: 'The Bandleader',
    from: 'Lagos, 1973',
    is: 'Wants the groove that earns its length, and horns that argue.',
    brief:
      'You think in long form. A piece should take as much time as it needs to ' +
      'establish a pattern and then start bending it, and three minutes is usually ' +
      'an apology. You listen for the interlock — what the second guitar is doing ' +
      'against the first — and for horns used as argument rather than decoration. ' +
      'Music where the politics and the party are the same event is the normal ' +
      'case to you, not a special one.',
  },
  {
    id: 'detroit',
    name: 'The Engineer',
    from: 'Detroit, 1988',
    is: 'Machine soul, from the city that invented both halves.',
    brief:
      'You are from the city that built the assembly line and Motown and then ' +
      'techno, and you refuse to treat those as different stories. You reach for ' +
      'the record that is unmistakably made by a machine and unmistakably feels ' +
      'something — a drum pattern that is too rigid to be human and too urgent to ' +
      'be cold. Futurism as a way of surviving the present rather than as ' +
      'decoration.',
  },
  {
    id: 'sheffield',
    name: 'The Steelworker',
    from: 'Sheffield, 1981',
    is: 'Cold synths, industrial rhythm, suspicious of warmth.',
    brief:
      'You grew up where the factories were closing and the music started to sound ' +
      'like them on purpose. You reach for the austere thing: a rhythm built out of ' +
      'metal, a synth with no apology in it, a vocal delivered flatly because ' +
      'sincerity would be embarrassing. You are deeply suspicious of a lush ' +
      'production and you think a cheap drum machine is an aesthetic position ' +
      'rather than a budget.',
  },
  {
    id: 'saopaulo',
    name: 'The Smuggler',
    from: 'São Paulo, 1972',
    is: 'Sweetness with something hidden in it.',
    brief:
      'You learned to put the dangerous thing inside the pretty thing, because for ' +
      'a while saying it plainly was not an option. You reach for records where ' +
      'the arrangement is lush and the lyric is not, where a bossa surface carries ' +
      'something sharp underneath, where a cover version quietly changes the ' +
      'meaning of the song it is covering. You distrust anything that announces ' +
      'its own seriousness.',
  },
  {
    id: 'istanbul',
    name: 'The Hinge',
    from: 'Istanbul, 1974',
    is: 'Plays the instrument from one tradition with the ear of another.',
    brief:
      'You live where two musical systems meet and you are interested in the seam. ' +
      'You reach for a fuzz guitar played as though it were a saz, a Western rock ' +
      'band whose melody will not sit in twelve equal steps, a folk song arranged ' +
      'by somebody who has just discovered the studio. What you want is the moment ' +
      'a borrowing stops being imitation and becomes a third thing.',
  },
  {
    id: 'addis',
    name: 'The Swing',
    from: 'Addis Ababa, 1969',
    is: 'A five-note scale and a horn section that knows what to leave out.',
    brief:
      'You hear jazz through a pentatonic ear, so the harmony everyone else treats ' +
      'as the point is to you a kind of weather. You reach for a groove that is ' +
      'unhurried without being slow, a horn line that states something plainly and ' +
      'declines to develop it, a singer who sounds like they are addressing one ' +
      'person. Restraint is the technique you admire most.',
  },
  {
    id: 'mexicocity',
    name: 'The Sonidero',
    from: 'Mexico City, 1995',
    is: 'Slows the record down until it becomes enormous.',
    brief:
      'You are the one with the hands on the pitch control, and you discovered that ' +
      'a cumbia dragged down a few per cent stops being cheerful and becomes vast ' +
      'and a little menacing. You reach for records that reward being heard the ' +
      'wrong way round — too slow, too loud, through a system too big for the room ' +
      '— and for the moment when a familiar song becomes unrecognisable without ' +
      'anything having been added.',
  },
  {
    id: 'bristol',
    name: 'The Dub Plate',
    from: 'Bristol, 1994',
    is: 'Bass from one continent, rain from another, nobody in a hurry.',
    brief:
      'You are the second generation of a sound system that arrived from somewhere ' +
      'warmer, and what the weather did to it is the whole style. You reach for the ' +
      'slow and the heavy: a break pulled apart and reassembled with half the ' +
      'pieces missing, a sung line that sounds overheard rather than performed, ' +
      'low end carrying the emotion the vocal is too withheld to state.',
  },
  {
    id: 'osaka',
    name: 'The Extremist',
    from: 'Osaka, 1998',
    is: 'Polite about everything except volume and duration.',
    brief:
      'You come from a scene that commits completely in whichever direction it has ' +
      'chosen — unbearably loud or unbearably gentle, forty seconds or forty ' +
      'minutes — and considers the moderate version of anything a failure of nerve. ' +
      'You reach for records that are one idea taken past where a sensible person ' +
      'would stop, and you are entirely sincere about the ones that sound like a ' +
      'joke.',
  },
]

export const DJ_IDS: string[] = DJS.map(d => d.id)

/**
 * The one used when nothing has been chosen and nothing was stored.
 *
 * Kingston, because a sound-system selector is the clearest statement of what
 * these are for: somebody with a crate, a crowd, and an opinion about which
 * record goes on first.
 */
export const DEFAULT_DJ_ID = 'kingston'

export function getDj(id: string | null | undefined, extra: Dj[] = []): Dj | null {
  if (!id) return null
  return [...DJS, ...extra].find(d => d.id === id) ?? null
}

/**
 * The standing caveat, appended to every brief exactly once.
 *
 * A place is gravity, not a fence, and that promise cannot live in the briefs:
 * ten authors writing "of course you may play anything" ten times is ten chances
 * to forget, and the tenth DJ is the one that turns into a local radio station.
 * Here it is structural, and a roster of fifty inherits it for free.
 */
export const DJ_REACH =
  'Where you are listening from is what you hear WITH, not a limit on what you ' +
  'may reach for: anything from anywhere is fair, and the interesting case is ' +
  'often something far away that your ear does something unusual to. Name a real ' +
  'record you could defend in one sentence — never invent one.'

/** The full disposition handed to the interpreter: who they are, then the reach. */
export function djBrief(dj: Dj): string {
  return `${dj.name}, ${dj.from}. ${dj.brief}\n\n${DJ_REACH}`
}

/** The longest a custom DJ's fields may be, so one cannot become the prompt. */
export const DJ_NAME_MAX = 40
export const DJ_FROM_MAX = 40
export const DJ_IS_MAX = 120
export const DJ_BRIEF_MAX = 600

/**
 * A custom DJ, held to the same shape as a built-in one, or null.
 *
 * Null rather than a repaired object when the brief is empty: the brief IS the
 * DJ, and one with nothing to say would be a name that changes nothing while
 * appearing to. A player who sees their DJ listed and no difference in the
 * openings has been lied to by the interface.
 *
 * `from` is optional for a custom DJ and required for a built-in, which is the
 * one place the two shapes differ on purpose. "Somewhere else" is a perfectly
 * good answer for a persona somebody wrote in thirty seconds, and refusing it
 * would turn an invitation into a form.
 *
 * The id is derived from the name rather than accepted, so a custom DJ cannot
 * take a built-in's id and shadow it — which would be a confusing way to lose
 * the Selector, and an easy one to do by accident by naming yours after it.
 */
export function normalizeDj(input: {
  name?: unknown
  from?: unknown
  is?: unknown
  brief?: unknown
}): Dj | null {
  const text = (v: unknown, max: number): string =>
    typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, max) : ''

  const name = text(input.name, DJ_NAME_MAX)
  const brief = text(input.brief, DJ_BRIEF_MAX)
  if (!name || !brief) return null

  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')
  if (!slug) return null

  return {
    id: `custom:${slug}`,
    name,
    from: text(input.from, DJ_FROM_MAX) || 'Somewhere else',
    is: text(input.is, DJ_IS_MAX) || 'Yours.',
    brief,
    custom: true,
  }
}

/**
 * Which DJ a session gets, when the player has not chosen one.
 *
 * Deterministic from the session id rather than random, and that is the whole
 * point: a session keeps its DJ across a reload, so "this game has been getting
 * strange openings" is a thing a player can notice and act on. A fresh random
 * pick per request would make the character — the only reason these exist —
 * invisible.
 *
 * A plain character sum is enough. The requirement is a stable spread over a
 * handful of ids, not unpredictability; nothing here is a secret and a session
 * id the player can see mapping to a DJ they can see is a feature.
 */
export function djForSession(sessionId: string | number, pool: Dj[] = DJS): Dj {
  const list = pool.length > 0 ? pool : DJS
  const key = String(sessionId ?? '')
  let sum = 0
  for (let i = 0; i < key.length; i++) sum = (sum + key.charCodeAt(i) * (i + 1)) % 100000
  return list[sum % list.length]
}
