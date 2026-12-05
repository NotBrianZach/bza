/**
 * The voices a partner can be read aloud in.
 *
 * ── Why this is its own leaf and not part of persona.ts ──────────────────
 *
 * The list started in `lib/persona.ts`, beside the rate/pitch table that uses
 * it, and that put the dependency the wrong way round: `tuning.ts` validates a
 * stored voice against this list, so `tuning.ts` had to import `persona.ts` —
 * which imports analytics and reads localStorage. A pure registry acquired a
 * browser dependency, and the standalone test harness noticed immediately by
 * failing to resolve the chain at all.
 *
 * So the data lives here, where both can reach it: the registry validates
 * against it and the speaking layer consumes it. Same shape as media, relations
 * and the tuning axes — declarative data in `lib/correlate`, with the parts that
 * touch the browser importing downward into it and never the reverse.
 *
 * `name` is deliberately the reader's own persona names rather than a second
 * vocabulary invented for voices: it is the same cast of eight, and renaming
 * them here would make them look like different things.
 */

export interface VoiceChoice {
  /** Matches a `PERSONA_VOICES` key in lib/persona.ts and the worker's `persona_id`. */
  id: string
  name: string
  /** One line, so a picker can say what it will sound like before you play it. */
  is: string
  /**
   * The OpenAI TTS voice this is read in when the engine is `'ai'`.
   *
   * ── Why this moved here, and what it replaces ───────────────────────────
   *
   * This map used to live ONLY inside the Cloud Run worker, which took a
   * `persona_id` and chose a voice privately. That made the worker the owner of
   * an editorial decision — which of eight characters sounds like what — and
   * the worker is the one component of this system whose source is not
   * recoverable: the deployed service has eight routes and the only local copies
   * predate three of them, so it cannot be edited at all without first being
   * reconstructed. An editorial table behind an unopenable door is a table
   * nobody can change.
   *
   * It was also already duplicated twice, in prose: a hardcoded list of spans in
   * `settings/VoiceSection.tsx`, and a "test" in `tests/reader.test.mjs` that
   * declared the map as a local literal and asserted the literal against
   * itself — documentation wearing a test's clothes, which could not have caught
   * the worker drifting from it. Both now read from here.
   *
   * ── The duplicate is preserved deliberately ─────────────────────────────
   *
   * `tsundere` and `custom` are both `nova`, which is what the worker does
   * today. Moving the map faithfully and changing how existing games sound are
   * two different changes, and doing them in one commit would make a behaviour
   * change look like a refactor. Now that the table is visible, pointing either
   * one somewhere else is a one-line edit — OpenAI has eleven voices and this
   * uses six.
   */
  openai: string
}

/**
 * The eight, with the voice each is read in.
 *
 * The OpenAI ids are the ones the deployed worker already uses, recovered from
 * `tests/reader.test.mjs` and corroborated acoustically: generating the same
 * sentence in all eight and comparing mean spectral centroid puts `sensei`
 * (onyx) alone at ~1752 Hz, and `buddy`/`custom`/`tsundere` together at
 * 2684–2738 Hz — which is exactly what three personas sharing `nova` should
 * look like. Hashing cannot be used for this: OpenAI TTS is not
 * byte-deterministic, so the same persona twice gives different bytes.
 */
export const VOICE_CHOICES: VoiceChoice[] = [
  { id: 'librarian', name: 'Flirty Librarian', is: 'Warm and a little arch.', openai: 'shimmer' },
  { id: 'sensei', name: 'Sensei', is: 'Slow and deliberate, leaves room after a sentence.', openai: 'onyx' },
  { id: 'professor', name: 'Professor', is: 'Measured and low, as though reading from notes.', openai: 'fable' },
  { id: 'rival', name: 'Rival', is: 'Flat and unimpressed. Good for a Duel.', openai: 'echo' },
  { id: 'buddy', name: 'Study Buddy', is: 'Quick and bright, talks like a friend.', openai: 'nova' },
  { id: 'coach', name: 'Coach', is: 'Fast and emphatic. Hard to ignore.', openai: 'alloy' },
  { id: 'tsundere', name: 'Tsundere', is: 'Brisk and high, reluctantly helpful.', openai: 'nova' },
  { id: 'custom', name: 'Plain', is: 'No character at all — the browser’s own voice.', openai: 'nova' },
]

/** Every OpenAI voice the registry names, deduplicated. */
export const OPENAI_VOICE_IDS: string[] =
  Array.from(new Set(VOICE_CHOICES.map(v => v.openai)))

/**
 * The OpenAI voice to generate in, for a resolved `VOICE_CHOICES` id.
 *
 * Takes what `speakingVoice` returns, so the sentinel is already gone by here.
 * The fallback is the `FALLBACK_VOICE_ID`'s own voice rather than a literal, so
 * there is exactly one place that decides what "no character chosen" sounds
 * like — and null (the plain voice) resolves the same way, because an engine
 * that has to generate something cannot generate nothing.
 */
export function openaiVoiceFor(id: string | null | undefined): string {
  return (getVoice(id) ?? getVoice(FALLBACK_VOICE_ID))!.openai
}

export const VOICE_IDS: string[] = VOICE_CHOICES.map(v => v.id)

export function getVoice(id: string | null | undefined): VoiceChoice | null {
  if (!id) return null
  return VOICE_CHOICES.find(v => v.id === id) ?? null
}

/**
 * "Whoever is on duty" — the stored voice that defers to the partner's own.
 *
 * ── Why a third state, and not just a default ───────────────────────────────
 *
 * Every DJ now declares the voice it is read in (see `Dj.voice`), and the
 * obvious way to use that is to seed `tuning.voice.persona` when a partner is
 * chosen. That does not work here, and the reason is worth keeping: a game can
 * have a partner without `tuning.dj` being set at all. `CorrelationBoard`
 * resolves the DJ on duty from three sources and the last is a deterministic
 * pick off the session id, so the commonest case — a player who never opened
 * the picker — has a character and an empty `tuning.dj`. There is no moment at
 * which seeding could run.
 *
 * So the partner's voice is resolved when something speaks, which also means a
 * player who switches DJ mid-game hears the switch. That needs a stored value
 * meaning "I have not chosen" — and `null` was already taken, by the opposite
 * thing: null is the *plain* voice, which is an explicit choice to have no
 * character at all. Hence a third value rather than a reused one.
 *
 * ── Why it is not simply absence ────────────────────────────────────────────
 *
 * `normalizeTuning` always produces a `voice` object, and `changeTuning` sends
 * the whole canonical tuning on every edit — so any game whose player has ever
 * touched a slider has an explicit `voice.persona` stored, whether or not they
 * ever looked at the voice control. An absent key cannot therefore distinguish
 * "unset" from "chosen", and treating a stored `librarian` as unset would
 * silently overrule players who did choose it. A named sentinel is the only
 * version of this that does not have to guess.
 *
 * NOT a member of `VOICE_CHOICES`, deliberately: it is not a voice, it is a
 * rule about which voice to use, and putting it in the registry would feed it
 * to `PERSONA_VOICES` — whose unknown-key fallback is the plain voice, i.e. the
 * exact silent failure `normalizeTuning` validates against. A test asserts the
 * registry never contains it.
 */
export const FOLLOW_PARTNER = 'partner'

/** True for a stored persona that defers to whoever is on duty. */
export function followsPartner(persona: string | null | undefined): boolean {
  return persona === FOLLOW_PARTNER
}

/** Where `speakingVoice` lands with no partner and nothing chosen. */
export const FALLBACK_VOICE_ID = 'librarian'

/**
 * The voice to actually speak in: a `VOICE_CHOICES` id, or null for plain.
 *
 * The single place the sentinel is turned back into something real, so no
 * caller can index `PERSONA_VOICES` with it by accident. Everything that reads
 * `tuning.voice.persona` for the purpose of making a noise goes through here.
 *
 * `djVoice` is passed as a bare id rather than as a `Dj` so this file stays a
 * leaf — `djs.ts` imports media and types, and a registry that validates
 * voices must not acquire that chain on the way. The fallback when there is no
 * partner is `librarian` rather than null for the reason `DEFAULT_VOICE` used
 * to give directly: whatever speaks has to speak as something, and the plain
 * voice is the sound this setting exists to answer.
 */
export function speakingVoice(
  persona: string | null | undefined,
  djVoice?: string | null,
): string | null {
  if (persona === undefined) return FALLBACK_VOICE_ID
  if (!followsPartner(persona)) return persona
  /*
   * `||` and not `??`, because the empty string is the third way to say "no
   * voice of its own" and the one `normalizeDj` actually produces: `Dj.voice` is
   * required, so that every built-in literal is forced to carry one, and a
   * custom DJ whose author was never asked gets `''` rather than a missing key.
   * Treating that as a voice would index `PERSONA_VOICES` with the empty string
   * and play the plain voice — the silent failure this function exists to stop.
   */
  return djVoice || FALLBACK_VOICE_ID
}
