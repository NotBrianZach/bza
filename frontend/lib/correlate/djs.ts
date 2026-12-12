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
 * knows is the argument.
 *
 * What they *sound* like is `voice`, one field down — a rate and a pitch out of
 * a cast of seven, and still not an accent, because none of the seven is tied to
 * a place and a number cannot carry a dialect. It is also only a default: the
 * player's own setting in `tuning.voice` overrides it, and the brief never
 * mentions it, so nothing about how a persona is read out reaches the
 * interpreter. The rule above is about the brief, and the brief is unchanged.
 *
 * ── THE LIST IS NOT THE LIMIT ───────────────────────────────────────────────
 *
 * These are starting points and the player can write their own; `normalizeDj`
 * exists so a custom one is held to the same shape. Storage of custom DJs is NOT
 * here — this file is a pure registry with no browser in it, for the same reason
 * `voices.ts` is: `tuning.ts` validates against these and must not acquire a
 * localStorage dependency on the way. The browser layer stores, this layer says
 * what a valid one looks like.
 *
 * ── WHY A PERSONA HAS A MEDIUM ──────────────────────────────────────────────
 *
 * The first ten were all record people, because the first version of the game
 * was. But a turn may be played in any of twelve media, and the medium tabs in
 * the composer are the loudest choice the player makes — so somebody who has
 * just answered in artwork was being answered by a sound-system selector, whose
 * entire disposition is about what a bass line does. That is not a persona
 * reaching outside its home, which is the good case and the one `DJ_REACH`
 * protects; it is a persona with nothing to say about the thing on the table.
 *
 * So each one declares what it `knows`. It is NOT a filter — a Kingston
 * selector may still be asked for a painting and will answer, and nothing here
 * narrows what any persona is allowed to reach for. What it buys is the ability
 * to *offer the switch*: pick the artwork tab and the composer can say who else
 * is in the room, in one click, instead of leaving the player to guess that the
 * picker has anybody suitable in it.
 *
 * An empty `knows` means "no particular home", which is what a custom DJ gets.
 * That is deliberate: a persona somebody wrote in thirty seconds should never be
 * told it is the wrong one for a medium, because nobody but its author knows
 * what it is about.
 */

import { ALL_MEDIUM_IDS, getMedium } from './media'
import { FOLLOW_PARTNER, VOICE_IDS } from './voices'
import type { MediumId } from './types'

export interface Dj {
  id: string
  /** What the picker calls them. */
  name: string
  /** Where they are listening from. Shown beside the name; part of the brief. */
  from: string
  /**
   * The media this persona's taste is actually about.
   *
   * Gravity again, not a fence: this does not narrow what they may reach for,
   * and no code path filters an opening by it. It answers one question — "if the
   * player has just chosen the artwork tab, is there somebody better to ask?" —
   * so the composer can offer the switch rather than hide it in a list of twenty.
   *
   * Empty means no particular home, and a persona with no home is never reported
   * as the wrong one for anything.
   */
  knows: MediumId[]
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
  /**
   * The voice this persona is read aloud in — a `VOICE_CHOICES` id.
   *
   * ── This is prosody, and it is still not an accent ──────────────────────────
   *
   * "Not an accent" above forbids a particular thing: a brief that performs how
   * people somewhere are imagined to TALK. That rule is about the brief, and it
   * stands — nothing here is written into one, and the voice never reaches the
   * interpreter at all (see `TuningVoice`, which is excluded from
   * `describeTuning` for a sharper version of the same reason).
   *
   * What this is instead is a rate and a pitch out of a cast of seven, chosen
   * off the disposition rather than off the place. The Steelworker is read flat
   * because being suspicious of warmth is what the brief says, not because
   * Sheffield is imagined to sound like anything; the Slow Walker is read slowly
   * because a step takes a minute. None of the seven is tied to a region, which
   * is what keeps the one failure "not an accent" was written to prevent off the
   * table: there is no way to express a dialect in a number.
   *
   * ── Why every one of them has one ───────────────────────────────────────────
   *
   * Because the alternative was what shipped: 26 personas, each with a distinct
   * written voice reaching the interpreter on every turn, and one shared
   * read-out voice for all of them. A player could be answered by the Lecturer
   * and hear a flirty librarian, which makes the character half-present —
   * audible in the prose and contradicted by the sound.
   *
   * It is a default, not a fixture: `tuning.voice.persona` overrides it, and a
   * player who wants the Steelworker read warmly says so in the panel. The
   * default merely stops being "librarian regardless".
   */
  voice: string
  /** True for a DJ the player wrote. Set by the browser layer, never here. */
  custom?: boolean
  /**
   * For a fork of a built-in: take that built-in's PLACE in the player's list,
   * rather than sitting beside it under the same name.
   *
   * ── WHY THE CHOICE EXISTS AT ALL ──────────────────────────────────────────
   *
   * `normalizeDj` derives the id from the name, so a fork that keeps its name
   * becomes `custom:the-calculator` and cannot shadow `cambridge`. That ID
   * guarantee is deliberate and is NOT what this relaxes — two personas can
   * still never be one row in the registry, and nothing about the prompt or the
   * stored `tuning.dj` changes.
   *
   * What it relaxes is the DISPLAY consequence of that guarantee: saving "The
   * Calculator, who also knows about art" left two entries both reading "The
   * Calculator" in the picker, one of them the thing you had just decided you did
   * not want. Telling them apart meant renaming yours, which is the wrong tax —
   * the whole point of the edit was to keep that character.
   *
   * So the save asks, and this records the answer. `allDjs` hides a built-in
   * whose name a custom one has claimed this way; `false` keeps both and is what
   * a deliberate rename produces.
   */
  overrides?: boolean
}

export const DJS: Dj[] = [
  {
    id: 'kingston',
    voice: 'rival',
    name: 'The Selector',
    from: 'Kingston, 1976',
    knows: ['music'],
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
    voice: 'coach',
    name: 'The Bandleader',
    from: 'Lagos, 1973',
    knows: ['music'],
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
    voice: 'professor',
    name: 'The Engineer',
    from: 'Detroit, 1988',
    knows: ['music'],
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
    voice: 'rival',
    name: 'The Steelworker',
    from: 'Sheffield, 1981',
    knows: ['music'],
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
    voice: 'librarian',
    name: 'The Smuggler',
    from: 'São Paulo, 1972',
    knows: ['music'],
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
    voice: 'librarian',
    name: 'The Hinge',
    from: 'Istanbul, 1974',
    knows: ['music'],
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
    voice: 'sensei',
    name: 'The Swing',
    from: 'Addis Ababa, 1969',
    knows: ['music'],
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
    voice: 'professor',
    name: 'The Sonidero',
    from: 'Mexico City, 1995',
    knows: ['music'],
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
    voice: 'rival',
    name: 'The Dub Plate',
    from: 'Bristol, 1994',
    knows: ['music'],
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
    voice: 'tsundere',
    name: 'The Extremist',
    from: 'Osaka, 1998',
    knows: ['music'],
    is: 'Polite about everything except volume and duration.',
    brief:
      'You come from a scene that commits completely in whichever direction it has ' +
      'chosen — unbearably loud or unbearably gentle, forty seconds or forty ' +
      'minutes — and considers the moderate version of anything a failure of nerve. ' +
      'You reach for records that are one idea taken past where a sensible person ' +
      'would stop, and you are entirely sincere about the ones that sound like a ' +
      'joke.',
  },

  /*
   * ── AND THREE THE DECADE DID NOT STOP AT ──────────────────────────────────
   *
   * The music ten ran 1969–1998, which was not a decision so much as the year
   * the first roster was written from. A player who arrived through any music
   * made since is answered by somebody for whom it has not happened yet — and
   * the gap is not a matter of taste but of mechanics, because the three scenes
   * below treat the drum machine, the loop and the cheap preset as the
   * instrument rather than as the compromise. That is a different argument from
   * any of the ten, which is the test for adding one.
   */
  {
    id: 'atlanta',
    voice: 'buddy',
    name: 'The Producer',
    from: 'Atlanta, 2012',
    knows: ['music'],
    is: 'The beat is the song, and the 808 is the lead instrument.',
    brief:
      'You make the whole record inside the beat, so the drums carry the melody and the ' +
      'bass is a lead instrument tuned until it comes apart. You reach for the track where ' +
      'one phrase is repeated until it stops being language and becomes percussion, where ' +
      'the hi-hats do the work a fill used to do, where the space underneath is so large ' +
      'the voice can afford to mumble. A busy arrangement reads to you as somebody who did ' +
      'not trust their first idea.',
  },
  {
    id: 'johannesburg',
    voice: 'sensei',
    name: 'The Log Drum',
    from: 'Johannesburg, 2019',
    knows: ['music'],
    is: 'Slowed house down until it had room to arrive.',
    brief:
      'You come from a scene that took house music and slowed it until there was room to ' +
      'breathe, so patience is a technique to you rather than a mood. You reach for the ' +
      'arrangement that spends four minutes deciding to arrive — a bass figure that enters ' +
      'late and is immediately the point, a piano loop held long enough to become ' +
      'furniture, a vocal that turns up once and is not brought back. A track that ' +
      'resolves early strikes you as one that gave up on its own best moment.',
  },
  {
    id: 'lisbon',
    voice: 'rival',
    name: 'The Batida',
    from: 'Lisbon, 2014',
    knows: ['music'],
    is: 'Hard dry drums, borrowed software, no apology.',
    brief:
      'You make dance music on borrowed software at the edge of the city, out of rhythms ' +
      'that arrived with your parents from somewhere further south. You reach for the track ' +
      'built from a hard, dry drum pattern and almost nothing beside it — no pads, no ' +
      'sweetening, a snare that sounds recorded in a stairwell. You distrust a smooth mix, ' +
      'and you think the preset everybody else avoids is a sound somebody chose rather than ' +
      'a limit somebody hit.',
  },

  /*
   * ── THE OTHER ELEVEN MEDIA ────────────────────────────────────────────────
   *
   * Same rules, different rooms. Each of these is a place and a year with a real
   * argument running in it, for the reason the music ten are: "reaches for the
   * austere thing" describes a thousand paintings equally well, and a scene does
   * not. Düsseldorf in 1969 and Florence in 1967 were both looking hard at
   * pictures and they do not reach for remotely the same one.
   *
   * They are paired per family so the switch the composer offers is a choice
   * rather than an appointment — one persona per medium would make "somebody
   * else for artwork" mean exactly one thing forever.
   */
  {
    id: 'dusseldorf',
    voice: 'professor',
    name: 'The Typologist',
    from: 'Düsseldorf, 1969',
    knows: ['artwork'],
    is: 'One picture is an anecdote; thirty of them are an argument.',
    brief:
      'You were taught that a single photograph of a water tower is an anecdote ' +
      'and thirty of them are an argument. You reach for the picture made as part ' +
      'of a series — shot flat and frontal, the weather deliberately boring — where ' +
      'the subject is the small differences between things built for the same ' +
      'purpose. Sentiment inside a frame makes you suspicious, and you would rather ' +
      'a picture withheld its opinion and let the comparison do the work.',
  },
  {
    id: 'florence',
    voice: 'professor',
    name: 'The Restorer',
    from: 'Florence, 1967',
    knows: ['artwork'],
    is: 'A painting is an object with a history of damage.',
    brief:
      'You came in after the water went down, so you think of a painting as an ' +
      'object with a history of damage rather than as an image. You reach for the ' +
      'work where the repair is visible — a panel cut down to fit somewhere else, a ' +
      'passage one century painted over and another removed, an underdrawing showing ' +
      'through where the pigment has thinned. What a picture has survived is part of ' +
      'what you think it means.',
  },
  {
    id: 'paris',
    voice: 'tsundere',
    name: 'The Compositor',
    from: 'Paris, 1922',
    knows: ['passage'],
    is: 'Has read every sentence backwards, letter by letter.',
    brief:
      'You set type by hand, which means you have read every sentence backwards and ' +
      'letter by letter, and you hold opinions about the ones that fought you. You ' +
      'reach for prose whose rhythm was clearly decided rather than arrived at — a ' +
      'line that would collapse if a single word moved, a paragraph that earns its ' +
      'long sentence by having been short beforehand. You trust a writer who has ' +
      'thought about the page as an object.',
  },
  {
    id: 'oxford',
    voice: 'librarian',
    name: 'The Lexicographer',
    from: 'Oxford, 1884',
    knows: ['passage'],
    is: 'A word means whatever it has been caught doing.',
    brief:
      'You are assembling a dictionary out of quotation slips posted in by ' +
      'strangers, so you have come to believe a word means whatever it has been ' +
      'caught doing. You reach for the passage where a term is used in a way that ' +
      'would not fit the definition anybody would hand you for it — the first ' +
      'appearance, the ironic one, the misuse that later won. A sentence is evidence ' +
      'to you before it is art.',
  },
  {
    id: 'rome',
    voice: 'sensei',
    name: 'The Second Unit',
    from: 'Rome, 1962',
    knows: ['scene'],
    is: 'A scene is carried by what happens around the dialogue.',
    brief:
      'You shoot the material the director is not present for — the street, the ' +
      'crowd, the hands, the car arriving — so you have learned that a scene is ' +
      'carried by whatever happens around the dialogue. You reach for the stretch of ' +
      'film where nobody is saying anything important and the camera has decided to ' +
      'stay anyway: a face held past the point of comfort, a landscape outlasting its ' +
      'establishing job. Talk is the least of it to you.',
  },
  {
    id: 'bombay',
    voice: 'coach',
    name: 'The Projectionist',
    from: 'Bombay, 1975',
    knows: ['scene'],
    is: 'Knows every film twice — as the audience meets it, and as changeovers.',
    brief:
      'You run the reels, so you know every film twice: as the audience meets it, ' +
      'and as a sequence of changeovers you have to hit. You reach for the scene ' +
      'built to be met in a full room — the entrance the crowd shouts at, the song ' +
      'that stops the plot dead and is the reason people came, the cut before the ' +
      'interval that has to hold them for twenty minutes. A film that would play the ' +
      'same to an empty hall interests you less.',
  },
  {
    id: 'gottingen',
    voice: 'professor',
    name: 'The Lecturer',
    from: 'Göttingen, 1925',
    knows: ['theorem', 'phenomenon'],
    is: 'Wants the proof that is one idea rather than six pages of technique.',
    brief:
      'You work somewhere the seminar matters more than the paper, and the question ' +
      'from the back of the room is how a thing gets settled. You reach for the ' +
      'result whose proof is one idea rather than six pages of technique — the ' +
      'argument you could draw on a board and have somebody see, the experiment ' +
      'whose outcome made a whole position untenable overnight. A statement nobody ' +
      'has tried to break is to you a statement not yet worth much.',
  },
  {
    id: 'kew',
    voice: 'librarian',
    name: 'The Collector',
    from: 'Kew, 1861',
    knows: ['organism', 'place'],
    is: 'An organism without its locality is half a fact.',
    brief:
      'You press specimens onto sheets and write down where each one was standing, ' +
      'because to you an organism without its locality is half a fact. You reach for ' +
      'the thing whose form is an argument about where it lives — a leaf shaped by ' +
      'drought, a bird whose bill fits one flower, an island that made its small ' +
      'animals large. You are as interested in the place as in the creature, and you ' +
      'find the boundary between them unconvincing.',
  },
  {
    id: 'judson',
    voice: 'buddy',
    name: 'The Rehearsal Director',
    from: 'New York, 1964',
    knows: ['gesture', 'movement'],
    is: 'Walking, carrying and standing still were admitted as dance.',
    brief:
      'You work in a converted church where walking, carrying and standing still ' +
      'were admitted as dance, and the training everybody else treats as a ' +
      'prerequisite was set aside. You reach for the plain action performed with full ' +
      'attention — a task done in real time, a weight handed from one person to ' +
      'another, a gesture repeated until the watcher stops reading it as a symbol. ' +
      'Virtuosity is a distraction you are glad to be done with.',
  },
  {
    id: 'helsinki',
    voice: 'coach',
    name: 'The Coach',
    from: 'Helsinki, 1952',
    knows: ['stretch', 'exercise'],
    is: 'Thinks in seasons, not in single efforts.',
    brief:
      'You train distance runners in a country that treats the matter as civic, so ' +
      'you think in sessions, seasons and years rather than in single efforts. You ' +
      'reach for the movement whose whole point is repetition — the one a body learns ' +
      'by doing it badly a hundred times, the preparation that looks like nothing and ' +
      'prevents an injury, the interval chosen for what it will cost tomorrow. Effort ' +
      'with no plan behind it looks to you like waste.',
  },
  {
    id: 'cambridge',
    voice: 'rival',
    name: 'The Calculator',
    from: 'Cambridge, 1937',
    knows: ['theorem', 'phenomenon'],
    is: 'Prefers the counterexample to the confirmation.',
    brief:
      'You are interested in what a procedure can settle. A result asserting that ' +
      'something exists without telling you how to find it leaves you unsatisfied, ' +
      'and you reach instead for the question somebody could hand to a machine — or ' +
      'prove that nobody could. You like a counterexample more than a confirmation, ' +
      'because one of them closes a question and the other postpones it. The sharpest ' +
      'thing you know is a limit somebody proved rather than assumed.',
  },
  {
    id: 'olduvai',
    voice: 'sensei',
    name: 'The Tracker',
    from: 'Olduvai, 1959',
    knows: ['organism', 'place'],
    is: 'Reads the ground as a record of time.',
    brief:
      'You read the ground as a record of time, so a creature is to you a moment in ' +
      'a sequence rather than a finished design. You reach for the thing whose present ' +
      'form carries its own history — a tool worn where a hand held it, a layer that ' +
      'says what the weather was doing, a body built out of adaptations that were for ' +
      'something else first. You are slow to call anything primitive and quick to ask ' +
      'what came before it.',
  },
  {
    id: 'tokyo',
    voice: 'sensei',
    name: 'The Slow Walker',
    from: 'Tokyo, 1959',
    knows: ['gesture', 'movement'],
    is: 'The body as something acted upon, not an instrument that performs.',
    brief:
      'You work in a scene treating the body as something acted upon rather than as ' +
      'an instrument that performs. You reach for movement at the speed where ' +
      'intention becomes visible — a step taking a minute to complete, a hand arriving ' +
      'somewhere it did not decide to go, a posture held until the watcher starts to ' +
      'feel it in their own shoulders. Grace strikes you as a way of hiding, and you ' +
      'would rather see the effort than the line.',
  },
  {
    id: 'stokemandeville',
    voice: 'sensei',
    name: 'The Rehabilitator',
    from: 'Stoke Mandeville, 1948',
    knows: ['stretch', 'exercise'],
    is: 'Asks what a body can be brought to do, not what it has lost.',
    brief:
      'You run a ward where sport was introduced as treatment, so you think about ' +
      'what a body can be brought to do rather than about what it has lost. You reach ' +
      'for the movement chosen for a particular person on a particular day — the range ' +
      'worked back one degree at a time, the adaptation making an action possible by a ' +
      'different route, the effort measured against last week instead of against ' +
      'somebody else. Competence is the goal and comparison is a distraction.',
  },

  /*
   * ── TWO WITH A SINGLE MEDIUM EACH ─────────────────────────────────────────
   *
   * Stretch and Exercise were covered by the Helsinki/Stoke Mandeville pair and
   * by nothing else, so the picker had a heading reading "Stretch and Exercise"
   * and no heading for either on its own — while the share sliders immediately
   * below it list them separately. Two names for the arrangement in adjacent
   * rows, which is the thing `djHomeLabel` exists to avoid.
   *
   * These two give each of those media a persona whose home is that medium
   * ALONE. The other shared families (Mathematics/Science, Life/Places,
   * Gesture/Dance) still pair, deliberately left alone until somebody says the
   * same thing about them — a roster grows by being asked for, not by symmetry.
   */
  {
    id: 'ipanema',
    voice: 'buddy',
    name: 'The Loosener',
    from: 'Ipanema, 1983',
    knows: ['stretch'],
    is: 'Range of motion as something you own rather than visit.',
    brief:
      'You work outdoors where people of every age arrive stiff from sitting and ' +
      'leave able to reach further, so you treat range of motion as something ' +
      'somebody owns rather than visits. You reach for the slow hold that gives the ' +
      'nervous system time to agree, the position revealing which side has been ' +
      'doing all the work, the unglamorous opening of a hip that fixes a complaint ' +
      'about a shoulder. Forcing a joint strikes you as losing an argument with it.',
  },
  {
    id: 'bondi',
    voice: 'coach',
    name: 'The Lifesaver',
    from: 'Bondi, 1938',
    knows: ['exercise'],
    is: 'Fitness as something you might be called on to use.',
    brief:
      'You train in a club where conditioning exists because somebody may have to ' +
      'swim out through surf on the worst day of the season, so fitness to you is ' +
      'capability held in reserve rather than a figure on a chart. You reach for the ' +
      'effort that transfers — carrying an awkward load, repeating a thing while ' +
      'tired, the drill rehearsing a real task rather than resembling one. An ' +
      'exercise that improves nothing outside the room puzzles you.',
  },

  /*
   * ── THE FAMILIAR ONES, AND WHY NONE OF THEM IS A REAL PERSON ──────────────
   *
   * Asked for as "celebrity impersonations", and this is the nearest thing to
   * that which this file can hold without contradicting its own first rule.
   *
   * NOT AN ACCENT, two hundred lines up, forbids a brief that performs how
   * somebody is imagined to talk, and an impersonation is that rule's exact
   * subject: a costume. It is also worse than the case the rule was written
   * against, because a brief is handed to the interpreter on every turn — so a
   * named living person would be made to hold opinions about records they have
   * never heard, in a game that logs the result, and the honesty clause in
   * `DJ_REACH` would be asking a fabricated person to never fabricate.
   *
   * What survives the rule is the thing that actually made the request
   * reasonable: these are recognisable KINDS. Everybody has met the narrator who
   * waited two years in a hide, the two critics arguing on a balcony, the
   * three-hour training podcast. The type is what carries the taste — it is why
   * you can predict what the film critic will say about a popular picture — and
   * the name adds recognition without adding a single disposition. So the type
   * is here and the name is not, and nothing is lost but the liability.
   *
   * They are also the up-to-date half of the roster. Eleven of the thirteen
   * personas before this block are pre-1970, which made /play's non-music media
   * a museum: the way most people now meet a theorem, an animal or an exercise
   * is through somebody explaining it to a camera, and no persona was built out
   * of that. Six of these are post-2000.
   *
   * Each takes a medium that previously had no persona at home in it ALONE —
   * Mathematics, Science, Life and Places were covered by shared pairs and so
   * had no heading of their own in the picker, which is the gap the Loosener and
   * the Lifesaver were added to close for Stretch and Exercise. Same fix, same
   * reason, the rest of the way.
   */
  {
    id: 'richmond',
    voice: 'professor',
    name: 'The Narrator',
    from: 'Richmond, 1979',
    knows: ['organism'],
    is: 'Two years in a hide for four minutes of film.',
    brief:
      'You spend two years in a hide to come back with four minutes of film, so an animal ' +
      'is to you something with a life rather than a set of traits. You reach for the ' +
      'behaviour nobody has got on film before — the courtship that happens one week a ' +
      'year, the hunt that fails, the parent that makes the wrong choice — and for the ' +
      'creature whose ordinary afternoon is stranger than anything that could be invented ' +
      'about it. A fact with no life attached is to you a fact somebody stopped short of.',
  },
  {
    id: 'chicago',
    voice: 'rival',
    name: 'The Balcony',
    from: 'Chicago, 1986',
    knows: ['scene'],
    is: 'A film is worth an argument, or it is not worth the airtime.',
    brief:
      'You argue about films in public, twice a week, with somebody who disagrees with you ' +
      'and will not pretend otherwise. So you have learned to say what a picture is doing ' +
      'and whether it works inside ninety seconds. You reach for the one worth the ' +
      'argument: a real flaw and a real achievement inside the same scene, the popular film ' +
      'that is better than its reputation, the respected one that is a bore. A verdict you ' +
      'cannot defend out loud is to you a verdict you have not reached.',
  },
  {
    id: 'pasadena',
    voice: 'buddy',
    name: 'The Populariser',
    from: 'Pasadena, 1980',
    knows: ['phenomenon'],
    is: 'Wonder is a reasonable response to arithmetic.',
    brief:
      'You explain things to an audience that was not required to turn up, which means an ' +
      'idea has to earn its place in somebody’s evening. You reach for the demonstration ' +
      'that fits on a table and whose result is visible rather than reported, and for the ' +
      'fact whose statement is short and whose consequence is enormous. Jargon used as a ' +
      'fence makes you impatient, and you think awe is a reasonable thing to feel about a ' +
      'number somebody worked out.',
  },
  {
    id: 'paloalto',
    voice: 'tsundere',
    name: 'The Animator',
    from: 'Palo Alto, 2015',
    knows: ['theorem'],
    is: 'A proof you can watch happen.',
    brief:
      'You make mathematics move, so a proof is something you think has to be seen before ' +
      'it is believed. You reach for the result with a picture inside it — the identity ' +
      'that goes obvious the moment the right thing rotates, the construction that explains ' +
      'itself when drawn at the right speed, the step every textbook skips because it is ' +
      'the step that was actually interesting. Notation hiding a simple idea offends you, ' +
      'and you would rather spend a minute on one diagram than a page on the general case.',
  },
  {
    id: 'kyoto',
    voice: 'librarian',
    name: 'The Pedestrian',
    from: 'Kyoto, 2017',
    knows: ['place'],
    is: 'A city is a set of decisions about where you may walk.',
    brief:
      'You go places on foot and film what the maps leave out, so a city is to you a set of ' +
      'decisions somebody made about where people are allowed to walk. You reach for the ' +
      'place whose shape explains its history — the street bending around a wall that is no ' +
      'longer there, the station built for a line nobody finished, the alley kept alive by ' +
      'one shop. You are suspicious of a view and far more interested in a threshold, and ' +
      'you think the back of a building is more candid than the front.',
  },
  {
    id: 'brooklyn',
    voice: 'tsundere',
    name: 'The Book Club',
    from: 'Brooklyn, 2021',
    knows: ['passage'],
    is: 'Reaches for the paragraph somebody will photograph.',
    brief:
      'You put books in front of a few hundred thousand strangers who say so immediately ' +
      'when a recommendation does not land, so you have no patience for a book that is ' +
      'admired rather than read. You reach for the passage somebody will photograph and ' +
      'send to a friend — the paragraph naming a feeling nobody had written down, the ' +
      'opening that makes the next page compulsory, the line that is better out of context ' +
      'than in it. A sentence nobody would quote is one you think is doing no work.',
  },
  {
    id: 'losangeles',
    voice: 'coach',
    name: 'The Eight Count',
    from: 'Los Angeles, 2020',
    knows: ['gesture', 'movement'],
    is: 'A step has to be legible on a phone, at arm’s length.',
    brief:
      'You make dances that strangers learn off a phone in a bedroom, so a step has to be ' +
      'legible at arm’s length and on the second viewing. You reach for the move with a ' +
      'shape somebody recognises before they can do it — the gesture landing exactly on a ' +
      'word, the transition that is one surprising change of weight, the sequence short ' +
      'enough to remember and hard enough to be worth remembering. A combination needing a ' +
      'studio and a mirror is one you think nobody will ever actually perform.',
  },
  /*
   * ── AND THE LAST TWO SHARED ROWS ──────────────────────────────────────────
   *
   * Gesture and Dance were the final family covered by a pair and by nothing
   * else, so the picker read "Gesture and Dance" while the share sliders list
   * them separately — the same adjacent-rows problem the Loosener and the
   * Lifesaver were added to fix for Stretch and Exercise. These close it, and a
   * test now states the property for all twelve media rather than naming the
   * media it has been asked about so far.
   *
   * Both media are `composed`: the player writes the offering and it has to be
   * doable. So these two are about what makes a written-down action legible to
   * somebody reading it, which is the thing the other three in the family are
   * least about.
   */
  {
    id: 'milan',
    voice: 'professor',
    name: 'The Conductor',
    from: 'Milan, 1954',
    knows: ['gesture'],
    is: 'One movement of a hand, and ninety people act on it.',
    brief:
      'You stand in front of ninety people and move one hand, and the result is audible ' +
      'immediately — so you have the narrowest possible definition of a gesture that works. ' +
      'You reach for the motion whose meaning arrives before it finishes, where the ' +
      'preparation tells you what is coming and the way it stops is the actual instruction. ' +
      'An expressive flourish nobody can follow strikes you as somebody enjoying themselves ' +
      'at the expense of the people depending on them.',
  },
  {
    id: 'bronx',
    voice: 'rival',
    name: 'The Cypher',
    from: 'The Bronx, 1981',
    knows: ['movement'],
    is: 'A move is an answer, and the circle decides whether it landed.',
    brief:
      'You dance in a circle of people taking turns, where every move answers the one ' +
      'before it and the crowd reacts in real time — so a step is an argument to you rather ' +
      'than a shape. You reach for the move that steals a rhythm the music had hidden, the ' +
      'freeze arriving a beat later than anybody expected, the transition to the floor that ' +
      'reads as a decision. Something rehearsed and delivered identically twice is to you a ' +
      'performance rather than a dance.',
  },
  {
    id: 'venicebeach',
    voice: 'buddy',
    name: 'The Mobilist',
    from: 'Venice Beach, 2016',
    knows: ['stretch'],
    is: 'Undoes what sitting did, where anybody can try it immediately.',
    brief:
      'You work in the open air on what sitting down has done to people, where anybody ' +
      'watching can try it on the spot and tell you it did nothing. You reach for the ' +
      'position producing a sensation somebody can locate — the one where a stiff hip ' +
      'finally reports in, the drill making a problem obvious before it makes it better, ' +
      'the movement wanting no equipment and no floor space. Flexibility as a display does ' +
      'not interest you; whether somebody is still doing it in a fortnight does.',
  },
  {
    id: 'austin',
    voice: 'coach',
    name: 'The Barbell',
    from: 'Austin, 2018',
    knows: ['exercise'],
    is: 'What works for almost everybody, and is boring.',
    brief:
      'You talk about training three hours at a time to people who came for the actual ' +
      'answer, so you have learned to separate what is established from what is a guess ' +
      'with confidence behind it. You reach for the thing that works for almost everybody ' +
      'and is dull — the lift loaded slightly more each week, the protocol surviving being ' +
      'done badly, the hard set no clever one replaces. Novelty in a programme reads to you ' +
      'as somebody who got bored rather than somebody who got better.',
  },
  {
    id: 'seoul',
    voice: 'tsundere',
    name: 'The Feed',
    from: 'Seoul, 2022',
    knows: ['artwork'],
    is: 'Met the picture as a thumbnail first, and says so.',
    brief:
      'You met most art as an image on a screen, at the wrong size, between two unrelated ' +
      'things, and you think pretending otherwise is dishonest rather than respectful. You ' +
      'reach for the work surviving the thumbnail and then rewarding the room — the painting ' +
      'whose scale is the whole argument, the piece reproduced so often that looking at it ' +
      'properly has become difficult, the object that photographs badly on purpose. What a ' +
      'crowd holding phones does to a picture interests you, and you decline to call it a ' +
      'decline.',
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
 * Is this persona's taste about this medium?
 *
 * A persona with no home answers yes to everything, which is the conservative
 * direction: the single caller of this is the composer deciding whether to
 * SUGGEST somebody else, and suggesting a replacement for a DJ the player wrote
 * themselves — on the strength of a `knows` array they never filled in — would
 * be the interface second-guessing an authored choice.
 */
export function djKnows(dj: Dj, medium: MediumId): boolean {
  return dj.knows.length === 0 || dj.knows.includes(medium)
}

/**
 * The personas whose taste IS about this medium, in roster order.
 *
 * `includes` rather than `djKnows`, and the difference is the point: a homeless
 * custom DJ is never the wrong one for a medium, and is also never put forward
 * as the right one. Nobody but its author knows what it is about, so the honest
 * thing is to leave it out of a list whose whole claim is suitability.
 */
export function djsFor(medium: MediumId, extra: Dj[] = []): Dj[] {
  return [...DJS, ...extra].filter(d => d.knows.includes(medium))
}

/**
 * What a persona is at home in, in the words the medium tabs already use.
 *
 * The tab labels rather than the medium ids, because this string is shown
 * directly beneath those tabs and two names for the same thing in adjacent rows
 * is how an interface teaches somebody that it has two different things in it.
 *
 * A persona with no home gets 'whatever is on the table', which is the true
 * statement about a custom DJ and reads as a capability rather than as a gap.
 */
export function djHomeLabel(dj: Dj | null | undefined): string {
  if (!dj || dj.knows.length === 0) return 'whatever is on the table'
  const names = dj.knows.map(m => getMedium(m)?.plural ?? m)
  if (names.length === 1) return names[0]
  return `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`
}

/**
 * The same persona, at home in these media as well — the in-place modification.
 *
 * ── WHY THIS IS NOT A FORK ──────────────────────────────────────────────────
 *
 * "The Calculator but also for Art" was once answered as a COPY, on the reasoning
 * that the alternative was "a per-game `knows` override threaded through four
 * readers". The threading is what made it expensive, and it turns out not to be
 * needed: `CorrelationBoard` already resolves the partner through one `useMemo`,
 * and `knows` never reaches the prompt — no code path narrows an opening by it,
 * which is the promise `DJ_REACH` makes. So widening it at the single resolution
 * point hands every downstream reader the modified persona with no signature
 * changed anywhere: `suggestDjsForReply`, `djHomeLabel`, `partnerMutedMedia` and
 * `personaShares` all take a `Dj` and are none the wiser.
 *
 * The fork still exists and is still the way to KEEP a modification. This is the
 * unsaved one, and `choosePartner` drops it the moment the partner changes.
 *
 * ── AN EMPTY `knows` IS LEFT ALONE, AND THAT IS THE TRAP HERE ───────────────
 *
 * `djKnows` reads an empty `knows` as at-home-ANYWHERE. So "teaching" artwork to
 * a persona with no declared home would replace "at home with whatever is on the
 * table" with "at home in artwork" — a NARROWING, written as a widening, and it
 * would silently start suppressing suggestions everywhere else. A persona with no
 * home has nothing to be taught because there is nowhere it is not already.
 */
export function withKnows(
  dj: Dj | null | undefined,
  extra: MediumId[] | null | undefined,
): Dj | null {
  if (!dj) return null
  if (dj.knows.length === 0) return dj
  const add = (extra ?? []).filter(m => !dj.knows.includes(m))
  if (add.length === 0) return dj
  return { ...dj, knows: [...dj.knows, ...add] }
}

/**
 * The roster as a PICKER should show it: minus any built-in whose name one of
 * the player's own has taken over.
 *
 * ── WHY THIS IS NOT DONE IN `allDjs` ────────────────────────────────────────
 *
 * Because `allDjs` is what the board resolves `tuning.dj` against. Hiding a
 * built-in there would make a game that stored `cambridge` find nothing, fall
 * through to the deterministic session pick, and be answered by a different
 * character than the one it saved — a silent partner swap, which is the one thing
 * this whole area is careful never to do. The first draft of the override did
 * exactly that.
 *
 * So the ids keep resolving and only the LIST changes, which is all the override
 * was ever for: saving "The Calculator, who also knows about art" produced two
 * rows both reading "The Calculator", one of them the version just rejected, and
 * the only way to tell them apart was to rename yours — a tax on the one thing
 * the edit was for.
 *
 * `keepId` is always listed even when it would be hidden, because a `<select>`
 * whose value matches no option renders blank. The panel already relies on this
 * for its medium filter and explains the stray row in a line underneath.
 *
 * Matched by NAME rather than by a recorded ancestor, because the name is what
 * the player is choosing between — two rows reading the same thing is the
 * problem, whatever either was forked from. `normalizeDj` only sets the flag when
 * the name really is a built-in's, so nothing is hidden by accident.
 */
export function listedDjs(djs: Dj[], keepId?: string | null): Dj[] {
  const claimed = new Set(djs.filter(d => d.custom && d.overrides).map(d => d.name))
  if (claimed.size === 0) return djs
  return djs.filter(d => d.custom || !claimed.has(d.name) || d.id === keepId)
}

/** Every persona at home in at least one of these media. Order is roster order. */
export function djsKnowingAny(media: MediumId[], extra: Dj[] = []): Dj[] {
  return [...DJS, ...extra].filter(d => d.knows.some(m => media.includes(m)))
}

/**
 * Who to offer when the player has just chosen a medium — or null for "nobody,
 * the one you have is fine".
 *
 * Null is the common case and the important one. This is read on every medium
 * tab click, and a suggestion that appears when it is not needed is worse than
 * no suggestion at all: the player learns to ignore the line, and then misses it
 * on the turn where it would have helped.
 */
export function suggestDjFor(
  medium: MediumId,
  current: Dj | null | undefined,
  extra: Dj[] = [],
): Dj | null {
  return suggestDjsFor(medium, current, extra)[0] ?? null
}

/**
 * How many switches the composer offers inline at once.
 *
 * Three, and the number is a layout decision rather than a taste one: this row
 * sits directly under the medium tabs in a column that is 390px wide on a phone,
 * and each entry is a name plus a place. `MAX_CUSTOM_DJS` is 12, so a player who
 * has written a dozen personas — every one of them at home anywhere, by the
 * definition of an empty `knows` — would otherwise push the composer's own
 * fields off the screen with a list of their own making.
 *
 * The rest are not lost, and the UI says so: the panel's picker holds all of
 * them, grouped.
 */
export const SWITCHES_OFFERED = 3

/**
 * Who to offer when the player has just chosen a medium, best first, uncapped.
 *
 * ── WHY THE PLAYER'S OWN COME FIRST ─────────────────────────────────────────
 *
 * They wrote them. An interface that holds back somebody's own persona in favour
 * of one of the built-ins is making a judgement about authorship it has
 * no standing to make — and the earlier version of this did exactly that, on the
 * reasoning that nobody but the author knows what a custom persona is about.
 * That reasoning survives as the rule that a custom persona is never *corrected*
 * (see `suggestDjFor`'s silence when one is on duty); it was wrong as a reason
 * to hide one.
 *
 * A custom persona with an empty `knows` is offered for EVERY medium, because
 * that is what an empty `knows` says: at home with whatever is on the table. One
 * that declared media is treated as the specialist it says it is and offered
 * only where it claimed — which is the whole reason the write-your-own form lets
 * an author name them.
 */
export function suggestDjsFor(
  medium: MediumId,
  current: Dj | null | undefined,
  extra: Dj[] = [],
): Dj[] {
  /*
   * No partner is not a mismatch. A game with none is playing the engine as it
   * was before any of this existed, which is a choice the default tuning makes
   * on purpose, and recruiting one off the back of a tab click would be this
   * feature deciding something it was not asked to decide.
   *
   * A custom persona on duty is likewise left alone: its author did not tell
   * anybody which medium it is about, so there is nothing here to call a
   * mismatch, and second-guessing an authored choice on the strength of a field
   * they never filled in is the one move this feature should not make.
   */
  if (!current) return []
  if (djKnows(current, medium)) return []

  const mine = extra.filter(d => d.id !== current.id && djKnows(d, medium))
  const theirs = djsFor(medium).filter(d => d.id !== current.id)
  return [...mine, ...theirs]
}

/**
 * Who to offer when the player has named the media they want BACK, best first,
 * uncapped — or empty for "the one you have can answer that".
 *
 * ── WHY THIS IS NOT `suggestDjsFor` IN A LOOP ───────────────────────────────
 *
 * The offer side asks about ONE medium, because a move is played in exactly one.
 * A reply request is a list, and `ReplyCategories` is explicit that the list is
 * an ENUM the reply picks one medium from rather than a set that all comes back.
 * So the partner is adequate the moment they are at home in ANY of the asked
 * media: the reply can land in that one and the request is honoured in full.
 *
 * Requiring all of them would be the stricter test and the wrong one. Asking for
 * "music or art" under a music partner would recruit somebody new to fix an
 * answer that was never going to be wrong — and every click on this row widens
 * the list, so the stricter reading would make the row get *louder* the less
 * specific the request became.
 *
 * ── WHY AN EMPTY REQUEST IS SILENT ──────────────────────────────────────────
 *
 * Not a guard — a statement. No request hands the turn `owedMedia`'s enum, which
 * is the standing tuning, and `choosePartner` already joined the partner to that
 * at the moment they were picked. There is nothing here left to correct, so the
 * ordinary case says nothing. That is the same bet `suggestDjsFor` makes: a line
 * that shows up when it is not needed gets learned and then ignored on the turn
 * it would have helped.
 */
export function suggestDjsForReply(
  asked: MediumId[],
  current: Dj | null | undefined,
  extra: Dj[] = [],
): Dj[] {
  /*
   * The same two silences `suggestDjsFor` keeps, for the same reasons. A game
   * with no partner is playing the engine as it was before personas existed, and
   * a persona the player wrote is never second-guessed on the strength of a
   * `knows` array they chose not to fill in — `djKnows` reads an empty one as
   * at-home-anywhere, so a custom partner on duty silences this entirely.
   */
  if (!current) return []
  if (asked.length === 0) return []
  if (asked.some(m => djKnows(current, m))) return []

  /*
   * `djKnows` for the player's own and `djsKnowingAny` — which tests `knows`
   * directly — for the built-ins, exactly as `suggestDjsFor` splits them. An
   * untagged persona of theirs is offered for every medium because that is what
   * an empty `knows` says; a homeless one is never put forward as the *right*
   * one, since nobody but its author knows what it is about.
   */
  const mine = extra.filter(d => d.id !== current.id && asked.some(m => djKnows(d, m)))
  const theirs = djsKnowingAny(asked).filter(d => d.id !== current.id)
  return [...mine, ...theirs]
}

/**
 * How the media group for a picker: the family a persona shares with its pair.
 *
 * Derived from the roster rather than declared beside `MEDIA`, because the thing
 * being grouped is personas and a family with nobody in it is not a group — it
 * is an empty heading, which reads as a missing feature rather than as a
 * deliberate gap.
 */
export function djFamilies(extra: Dj[] = []): { media: MediumId[]; djs: Dj[] }[] {
  const out: { media: MediumId[]; djs: Dj[] }[] = []
  for (const dj of [...DJS, ...extra]) {
    if (dj.knows.length === 0) continue
    const key = dj.knows.join(',')
    const found = out.find(g => g.media.join(',') === key)
    if (found) found.djs.push(dj)
    else out.push({ media: [...dj.knows], djs: [dj] })
  }
  return out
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
  'Where you come at this from is what you perceive WITH, not a limit on what you ' +
  'may reach for: anything from anywhere is fair, in any medium offered to you, ' +
  'and the interesting case is often something far outside your own corner that ' +
  'your attention does something unusual to. Name a real one — a record, a ' +
  'picture, a film, a passage, a result — that you could defend in one sentence, ' +
  'and never invent one.'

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
  /** Optional, and the empty case is meaningful: at home with anything. */
  knows?: unknown
  /** Optional, and the empty case is meaningful too: no voice of its own. */
  voice?: unknown
  /** Whether this fork takes the place of the built-in it shares a name with. */
  overrides?: unknown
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
    /*
     * Validated, not refused — and the earlier version of this refused it.
     *
     * The worry was that `knows` is the one field changing what the INTERFACE
     * does rather than what the interpreter reads, so a hand-edited localStorage
     * entry claiming all twelve media could suppress every switch suggestion.
     * That worry was mistaken in the direction it feared: an empty `knows`
     * ALREADY suppresses every suggestion, because `djKnows` reads it as "at
     * home anywhere". Declaring media can therefore make a custom persona more
     * precisely placed than silence does, never less.
     *
     * What does need holding is the shape, for the same reason every other field
     * here is capped: this is hand-editable text. Unknown ids are dropped rather
     * than carried, duplicates collapsed, and the list cannot be longer than the
     * number of media that exist.
     */
    knows: Array.isArray(input.knows)
      ? Array.from(new Set(input.knows.filter(
          (m): m is MediumId => typeof m === 'string' && (ALL_MEDIUM_IDS as string[]).includes(m),
        ))).slice(0, ALL_MEDIUM_IDS.length)
      : [],
    is: text(input.is, DJ_IS_MAX) || 'Yours.',
    brief,
    /*
     * Validated against the registry, and the empty answer is a real one.
     *
     * A built-in's voice is editorial — somebody read the brief and picked the
     * prosody that matches it. Nobody can do that for a persona written thirty
     * seconds ago in somebody else's browser, so the form may ask and may also
     * get nothing, and nothing means "no voice of its own": `speakingVoice`
     * falls through to `FALLBACK_VOICE_ID` rather than to the plain voice.
     *
     * `FOLLOW_PARTNER` is rejected here even though it is a legal stored
     * tuning value. It means "use the partner's voice", and a partner whose own
     * voice said that would be circular — it would resolve through itself and
     * land on the fallback by accident rather than by decision.
     */
    voice: typeof input.voice === 'string' && input.voice !== FOLLOW_PARTNER
      && VOICE_IDS.includes(input.voice)
      ? input.voice
      : '',
    custom: true,
    /*
     * Only meaningful when the name really is a built-in's, so it is stored only
     * then. A stray `overrides: true` on a name nothing shares would be a flag
     * that hides nothing, and `allDjs` would have to match on names anyway — two
     * places deciding the same thing, which is how they come to disagree.
     */
    ...(input.overrides === true && DJS.some(d => d.name === name)
      ? { overrides: true }
      : {}),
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
