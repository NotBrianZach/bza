import { track } from '@/lib/analytics'

export { VOICE_CHOICES, VOICE_IDS } from './connection/voices'

// Per-persona voice settings for Web Speech API
const PERSONA_VOICES: Record<string, { rate: number; pitch: number }> = {
  sensei:    { rate: 0.85, pitch: 0.9 },
  buddy:     { rate: 1.1,  pitch: 1.1 },
  rival:     { rate: 1.0,  pitch: 0.85 },
  professor: { rate: 0.8,  pitch: 0.8 },
  coach:     { rate: 1.15, pitch: 1.05 },
  librarian: { rate: 0.95, pitch: 1.15 },
  tsundere:  { rate: 1.05, pitch: 1.2 },
  custom:    { rate: 1.0,  pitch: 1.0 },
}

/** Check if auto-read is enabled */
export function isAutoReadEnabled(): boolean {
  try { return localStorage.getItem('bza-persona-autoread') === 'true' } catch { return false }
}

export function setAutoRead(v: boolean) {
  try { localStorage.setItem('bza-persona-autoread', v ? 'true' : 'false') } catch {}
}

/** Get the user's TTS engine preference */
export function getTtsEngine(): 'browser' | 'elevenlabs' {
  try { return (localStorage.getItem('bza-tts-engine') as any) || 'browser' } catch { return 'browser' }
}

export function setTtsEngine(v: 'browser' | 'elevenlabs') {
  try { localStorage.setItem('bza-tts-engine', v) } catch {}
}

/**
 * What voice to speak in, when the caller has one of its own.
 *
 * Added for /play, where the voice belongs to the *partner in this game* rather
 * than to the browser. Before this, every caller got whatever two localStorage
 * keys happened to say — which is right for the reader, where the persona is a
 * property of the reader, and wrong for a connection game, where two games
 * open side by side can reasonably have different partners.
 *
 * Both fields are optional and both fall back to the stored preference, so the
 * reader's call sites are unchanged and keep reading the keys they always did.
 */
export interface SpeakVoice {
  /** A `VOICE_CHOICES` id. */
  personaId?: string | null
  /** 'elevenlabs' is the Cloud Run voice; 'browser' is Web Speech. */
  engine?: 'browser' | 'elevenlabs'
}

/** Speak text using the configured TTS engine.
 *  Routes to AI voice (via Cloud Run) or browser voice based on settings. */
export function personaSpeak(
  text: string,
  onStart?: () => void,
  onEnd?: () => void,
  voice?: SpeakVoice,
): () => void {
  if (typeof window === 'undefined') return () => {}

  const engine = voice?.engine ?? getTtsEngine()
  // `?? undefined` and not `|| undefined`: an explicit null from a caller means
  // "no persona", and collapsing it to the stored one would ignore the choice.
  const persona = voice?.personaId !== undefined
    ? (voice.personaId ? { id: voice.personaId } : null)
    : getPersonaInfo()

  track('tts_played', { engine, persona_id: persona?.id, len: text.length })

  if (engine === 'elevenlabs') {
    return speakElevenLabs(text, persona?.id, onStart, onEnd)
  }
  return speakBrowser(text, persona?.id, onStart, onEnd)
}

function speakBrowser(text: string, personaId: string | undefined, onStart?: () => void, onEnd?: () => void): () => void {
  if (!window.speechSynthesis) return () => {}

  const clean = stripMarkdown(text)
  if (!clean) return () => {}

  window.speechSynthesis.cancel()

  const utterance = new SpeechSynthesisUtterance(clean)
  const voiceConfig = personaId ? (PERSONA_VOICES[personaId] ?? PERSONA_VOICES.custom) : PERSONA_VOICES.custom

  utterance.rate = voiceConfig.rate
  utterance.pitch = voiceConfig.pitch
  utterance.onstart = () => onStart?.()
  utterance.onend = () => onEnd?.()
  utterance.onerror = () => onEnd?.()

  const voices = window.speechSynthesis.getVoices()
  const english = voices.filter(v => v.lang.startsWith('en'))
  if (english.length > 0) utterance.voice = english[0]

  window.speechSynthesis.speak(utterance)

  return () => { window.speechSynthesis.cancel() }
}

// Simple audio cache — pre-generated audio for upcoming pages
const audioCache = new Map<string, Blob>()

/** Pre-fetch TTS audio for a text (call for next page while current plays) */
export function prefetchTts(text: string, personaId?: string) {
  const key = text.slice(0, 80)
  if (audioCache.has(key)) return
  getAuthHeaders().then(authHeaders =>
  fetch('/api/tts', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...authHeaders },
    body: JSON.stringify({ text, personaId }),
  }))
    .then(r => r.ok ? r.blob() : null)
    .then(blob => { if (blob) audioCache.set(key, blob) })
    .catch(() => {})
}

function speakElevenLabs(text: string, personaId: string | undefined, onStart?: () => void, onEnd?: () => void): () => void {
  let cancelled = false
  let audio: HTMLAudioElement | null = null

  onStart?.() // immediate UI feedback

  const cacheKey = text.slice(0, 80)
  const cached = audioCache.get(cacheKey)

  const playBlob = (blob: Blob) => {
    if (cancelled) return
    audio = new Audio(URL.createObjectURL(blob))
    audio.onended = () => onEnd?.()
    audio.onerror = () => onEnd?.()
    audio.play().catch(() => { if (!cancelled) onEnd?.() })
  }

  if (cached) {
    audioCache.delete(cacheKey)
    playBlob(cached)
  } else {
    ;(async () => {
      try {
        const authHeaders = await getAuthHeaders()
        const res = await fetch('/api/tts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', ...authHeaders },
          body: JSON.stringify({ text, persona_id: personaId }),
        })
        if (!res.ok || cancelled) { if (!cancelled) onEnd?.(); return }
        const blob = await res.blob()
        playBlob(blob)
      } catch {
        if (!cancelled) onEnd?.()
      }
    })()
  }

  return () => { cancelled = true; audio?.pause() }
}

function stripMarkdown(text: string): string {
  return text
    .replace(/\$\$[\s\S]*?\$\$/g, ' math expression ')
    .replace(/\$[^$]+\$/g, ' math ')
    .replace(/```[\s\S]*?```/g, ' code block ')
    .replace(/[#*_~`>|]/g, '')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/\n{2,}/g, '. ')
    .replace(/\n/g, ' ')
    .trim()
}

import { getAuthHeaders } from './authedFetch'
import { FOLLOW_LATEST, cleanChoices } from './latestModel'

/**
 * The features that remember a model, and the key they share.
 *
 * `chatBook` is the "Chat" tab of the upload modal — a fresh conversation that
 * gets saved into the library. It is NOT the same preference as `chat`, which
 * is the tutor in the reader's sidebar, and the distinction is worth stating
 * because the two surfaces call the same route:
 *
 *   - `chat` is one of Settings → AI Models' curated seven, rendered as a grid
 *     of buttons. An id outside that seven shows as nothing selected there.
 *   - `chatBook` is picked from OpenRouter's whole callable catalogue
 *     (`ModelPicker`), so most of its values are outside those seven.
 *
 * Sharing one key would therefore mean choosing a model for a new chat could
 * leave Settings looking unset. Separate feature keys in one dict instead —
 * AiModelsSection spreads the stored dict when it saves, so a `chatBook` entry
 * it does not render still survives a save there.
 */
export type ModelFeature = 'chat' | 'problemSet' | 'libraryChat' | 'chatBook'

const MODEL_CHOICES_KEY = 'bza-model-choices'

/**
 * Exported so a component can render a default before `localStorage` is
 * readable. A client component is still prerendered on the server, where
 * `getModelChoice` can only return the default anyway — reaching for it from a
 * lazy `useState` initialiser is what produces a hydration mismatch, so the
 * value is needed as a plain constant rather than through the getter.
 */
export const MODEL_DEFAULTS: Record<ModelFeature, { model: string; provider: 'openai' | 'openrouter' }> = {
  chat: { model: FOLLOW_LATEST, provider: 'openrouter' },
  problemSet: { model: FOLLOW_LATEST, provider: 'openrouter' },
  libraryChat: { model: FOLLOW_LATEST, provider: 'openrouter' },
  chatBook: { model: FOLLOW_LATEST, provider: 'openrouter' },
}

/**
 * Ids that have gone 404 or been replaced, and what to use instead.
 *
 * Taking a dead model out of the Settings grid stops anyone NEW from picking
 * it. It does nothing for the people who already did: their choice lives in
 * their own browser's `bza-model-choices`, and nothing in a deploy reaches it.
 * They keep sending the dead id and keep getting the error, which makes the
 * list edit look like a fix while the symptom persists for exactly the users
 * who hit it.
 *
 * So retirement is a read-time remap. `google/gemini-2.5-flash` returned "no
 * longer available on OpenRouter: no provider serves this model anymore" on
 * 2026-12-12; `google/gemini-3.8-flash` was confirmed live the same day and is
 * what the grid now offers in that slot.
 *
 * Grows by one line per death. `scripts/check-models.mjs` is what finds them —
 * `anthropic/claude-sonnet-4` and this one were both found that way, and
 * neither was visible to the build or the suite.
 */
const RETIRED_MODELS: Record<string, string> = {
  'google/gemini-2.5-flash': 'google/gemini-3.8-flash',
}

/** The live id for a stored one. Identity for anything not retired. */
export function liveModelId(modelId: string): string {
  return RETIRED_MODELS[modelId] ?? modelId
}

function readChoices(): Record<string, string> {
  const { choices, changed } = cleanChoices(localStorage.getItem(MODEL_CHOICES_KEY))
  if (changed) try { localStorage.setItem(MODEL_CHOICES_KEY, JSON.stringify(choices)) } catch { /* read-only storage */ }
  return choices
}

/** The model for a feature: the one picked, or the latest. */
export function getModelChoice(feature: ModelFeature): { model: string; provider: 'openai' | 'openrouter' } {
  try {
    const stored = readChoices()[feature]
    if (!stored) return MODEL_DEFAULTS[feature]
    const model = liveModelId(stored)
    return { model, provider: model.includes('/') ? 'openrouter' : 'openai' }
  } catch {
    return MODEL_DEFAULTS[feature]
  }
}

/** Remember a model for one feature. Picking "Follow latest" forgets the old pick. */
export function setModelChoice(feature: ModelFeature, modelId: string): void {
  try {
    const choices = readChoices()
    if (modelId === FOLLOW_LATEST) delete choices[feature]
    else choices[feature] = modelId
    localStorage.setItem(MODEL_CHOICES_KEY, JSON.stringify(choices))
  } catch { /* storage disabled; the choice just will not persist */ }
}

/** Get the active persona prompt to prepend to LLM system prompts */
export function getPersonaPrompt(): string {
  try {
    const raw = localStorage.getItem('bza-persona')
    if (!raw) return ''
    const { id, prompt } = JSON.parse(raw) as { id: string; prompt: string }
    if (id === 'none' || !prompt?.trim()) return ''
    return prompt.trim()
  } catch {
    return ''
  }
}

/** Get persona display info (for showing avatar/name in chat) */
export function getPersonaInfo(): { id: string; name: string; emoji: string } | null {
  try {
    const raw = localStorage.getItem('bza-persona')
    if (!raw) return null
    const { id } = JSON.parse(raw) as { id: string }
    if (id === 'none') return null
    const presets: Record<string, { id: string; name: string; emoji: string }> = {
      sensei: { id: 'sensei', name: 'Sensei', emoji: '🥋' },
      buddy: { id: 'buddy', name: 'Study Buddy', emoji: '🤝' },
      rival: { id: 'rival', name: 'Rival', emoji: '⚔️' },
      professor: { id: 'professor', name: 'Professor', emoji: '🎓' },
      coach: { id: 'coach', name: 'Coach', emoji: '💪' },
      librarian: { id: 'librarian', name: 'Flirty Librarian', emoji: '📚' },
      tsundere: { id: 'tsundere', name: 'Tsundere Librarian', emoji: '😤' },
      custom: { id: 'custom', name: 'Custom', emoji: '✏️' },
    }
    return presets[id] ?? null
  } catch {
    return null
  }
}
