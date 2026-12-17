import { NextRequest, NextResponse } from 'next/server'
import { logProviderCall } from '@/lib/apiCost'
import { CHAT_MODEL } from '@/lib/models'
import { getUserFromToken, checkQuota } from '@/lib/apiQuota'
import { distanceKm, type LatLon } from '@/lib/connect/geometry'
import type { Place } from '@/lib/connect/places'

/**
 * Which of these places, and why.
 *
 * ── THE DIVISION OF LABOUR, WHICH IS THE WHOLE DESIGN ─────────────────────
 *
 * The arithmetic is not the model's job and is not given to it as a question.
 * `lib/connect/geometry.ts` has already decided where to meet and how far each
 * person travels; `/api/connect/places` has already found what is there. Both
 * are exact, both are checkable, and a language model asked to redo either
 * would produce something plausible and wrong — the failure mode being a
 * confident "this is 4 km from everyone" about a venue it has not measured.
 *
 * What is left is the part arithmetic cannot do: "somewhere we can actually
 * talk", "one of us is vegetarian and one is coeliac", "step-free", "not a
 * chain", "Ben is bringing a toddler". Those are constraints over a list of
 * candidates, expressed in a sentence, and matching them is exactly what a
 * model is for.
 *
 * So the model RANKS and EXPLAINS a fixed list it did not choose. It cannot
 * invent a venue, because the only ones it can name are the ones passed in,
 * and anything it returns that is not in that list is dropped below rather
 * than shown. That is the same discipline as the librarian's proposals: the
 * engine decides, the model does the part that needs language, and the join
 * between them refuses anything that does not match.
 *
 * ── DISTANCES ARE SUPPLIED, NEVER ASKED FOR ───────────────────────────────
 *
 * Every candidate arrives with its distance from the meeting point already
 * computed here, in kilometres, so the model is choosing between facts rather
 * than estimating them. It is told so explicitly, and told not to state any
 * number it was not given.
 */

interface SuggestRequest {
  /** Where the group settled on meeting. Candidates are measured from here. */
  point: LatLon
  places: Place[]
  /** Free text from the group: dietary needs, access, budget, mood. */
  constraints?: string
  /** What the gathering is for, if they said. */
  occasion?: string
  /** Names only, so the model can write "handy for Ana" without inventing one. */
  people?: string[]
  model?: string
  provider?: 'openai' | 'openrouter'
}

export interface Suggestion {
  /** Must match a `Place.id` that was sent in. Anything else is dropped. */
  id: string
  /** One sentence on why this one, for this group. */
  why: string
  /** What is uncertain or unsurveyed about it, when anything is. */
  caveat?: string
}

/** How many candidates the model is shown. Beyond this the prompt is noise. */
const MAX_CANDIDATES = 40
/** How many it may put forward. A shortlist a group can actually discuss. */
const MAX_SUGGESTIONS = 5

export async function POST(req: NextRequest) {
  try {
    const body = await req.json() as SuggestRequest
    const { point, places, constraints, occasion, people } = body

    if (!point || typeof point.lat !== 'number' || typeof point.lon !== 'number') {
      return NextResponse.json({ error: 'point required' }, { status: 400 })
    }
    if (!Array.isArray(places) || !places.length) {
      return NextResponse.json({ error: 'places required' }, { status: 400 })
    }

    const userId = await getUserFromToken(req.headers.get('authorization'))
    if (userId) {
      const quotaErr = await checkQuota(userId)
      if (quotaErr) return NextResponse.json({ error: quotaErr }, { status: 429 })
    }

    /*
     * Nearest first, then truncated. If the list has to be cut, cutting the
     * far ones is the only defensible way round — and the count that was
     * dropped is reported to the caller rather than silently vanishing, so a
     * group looking at five suggestions out of eighty knows that is what they
     * are looking at.
     */
    const measured = places
      .filter(p => typeof p.lat === 'number' && typeof p.lon === 'number' && p.name)
      .map(p => ({ place: p, km: distanceKm(point, p) }))
      .sort((a, b) => a.km - b.km)
    const shown = measured.slice(0, MAX_CANDIDATES)
    const dropped = measured.length - shown.length

    const catalogue = shown.map(({ place, km }) => {
      const bits = [
        `id: ${place.id}`,
        `name: ${place.name}`,
        `kind: ${place.kind}`,
        `${km.toFixed(1)} km from the meeting point`,
      ]
      if (place.detail) bits.push(`address: ${place.detail}`)
      if (place.openingHours) bits.push(`hours: ${place.openingHours}`)
      if (place.wheelchair) bits.push(`wheelchair: ${place.wheelchair}`)
      if (place.website) bits.push('has a website')
      return `- ${bits.join(' | ')}`
    }).join('\n')

    const systemPrompt = `You are helping a group of ${people?.length ?? 'several'} people choose where to meet.

THE CANDIDATES BELOW ARE THE ONLY PLACES THAT EXIST FOR THIS TASK. You may not
name, invent or suggest anything that is not in this list. Every one has already
been found near the agreed meeting point.

${catalogue}

${people?.length ? `The group: ${people.join(', ')}.\n` : ''}${occasion ? `The occasion: ${occasion}\n` : ''}${constraints ? `What they need: ${constraints}\n` : ''}
EVERY DISTANCE YOU HAVE IS WRITTEN ABOVE. Do not state a distance, a travel
time, a price, a menu, a rating or an opening time that is not in the list — you
have not been given those and a group will act on what you say. Where something
matters and is not recorded, say that it is not recorded; "the access isn't
listed, worth ringing ahead" is a useful sentence and a guess is not.

Pick at most ${MAX_SUGGESTIONS}, best first. For each, one sentence on why THIS
group in particular — tie it to what they told you. If their requirements rule
out everything here, say so plainly and suggest what to change: a wider radius,
a different kind of place, or a different meeting point.`

    const openrouterKey = process.env.OPENROUTER_API_KEY
    const openaiKey = process.env.OPENAI_API_KEY
    const useOpenRouter = body.provider === 'openai' ? false : !!openrouterKey
    const apiKey = useOpenRouter ? openrouterKey : openaiKey
    if (!apiKey) return NextResponse.json({ error: 'No AI API key configured' }, { status: 500 })
    const apiUrl = useOpenRouter
      ? 'https://openrouter.ai/api/v1/chat/completions'
      : 'https://api.openai.com/v1/chat/completions'
    const modelId = body.model || (useOpenRouter ? CHAT_MODEL : 'gpt-4o-mini')

    const res = await fetch(apiUrl, {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: modelId,
        max_tokens: 1200,
        messages: [
          { role: 'system', content: systemPrompt },
          {
            role: 'user',
            content:
              'Give me the shortlist. Reply as JSON: '
              + '{"suggestions":[{"id":"...","why":"...","caveat":"..."}],"note":"..."} '
              + 'where `note` is anything the group should know, including when nothing fits. '
              + 'Use the exact ids from the list.',
          },
        ],
        ...(useOpenRouter ? { usage: { include: true } } : {}),
      }),
    })

    if (!res.ok) {
      const err = await res.json().catch(() => ({})) as any
      return NextResponse.json(
        { error: err?.error?.message ?? `AI error (${res.status})` },
        { status: 500 },
      )
    }

    const data = await res.json()
    if (userId) await logProviderCall(userId, data, { model: modelId, endpoint: 'connect-suggest' })

    const content: string = data.choices?.[0]?.message?.content ?? ''

    /*
     * Parsed defensively. `response_format: json_object` is not supported by
     * every model this route can reach — `CHAT_MODEL` is a user-overridable
     * pin — and a model that wraps its JSON in prose or a fence is the
     * ordinary case rather than the exception. The same reasoning as the
     * tool-less retry in /api/library-chat: never let one provider's feature
     * decide whether the feature works at all.
     */
    let parsed: { suggestions?: Suggestion[]; note?: string } = {}
    try {
      const fenced = content.match(/```(?:json)?\s*([\s\S]*?)```/)
      const raw = fenced ? fenced[1] : content.slice(content.indexOf('{'), content.lastIndexOf('}') + 1)
      parsed = JSON.parse(raw)
    } catch {
      /*
       * Unparseable is not a failure of the request. The prose is still the
       * answer to the question that was asked, so it is handed back as the
       * note with no suggestions — a group reads it and chooses for itself,
       * which is strictly better than an error page.
       */
      return NextResponse.json({ suggestions: [], note: content.trim(), dropped })
    }

    /*
     * ── THE JOIN THAT MAKES THE WHOLE THING HONEST ────────────────────────
     *
     * Only ids that were sent in survive. A model that invents a plausible
     * local cafe is the single most likely way this feature misleads somebody
     * — they would drive to it — and matching against the supplied list is
     * the one check that cannot be talked around.
     */
    const byId = new Map(shown.map(({ place, km }) => [place.id, { place, km }]))
    const suggestions = (Array.isArray(parsed.suggestions) ? parsed.suggestions : [])
      .map(s => {
        const found = byId.get(String(s?.id ?? ''))
        if (!found) return null
        return {
          id: found.place.id,
          place: found.place,
          km: found.km,
          why: typeof s.why === 'string' ? s.why.trim().slice(0, 400) : '',
          caveat: typeof s.caveat === 'string' && s.caveat.trim() ? s.caveat.trim().slice(0, 300) : undefined,
        }
      })
      .filter(Boolean)
      .slice(0, MAX_SUGGESTIONS)

    return NextResponse.json({
      suggestions,
      note: typeof parsed.note === 'string' ? parsed.note.trim() : '',
      /*
       * Reported, not hidden. A shortlist drawn from forty of eighty
       * candidates is a different claim from one drawn from all of them, and
       * a silent truncation reads as "we considered everything".
       */
      dropped,
      considered: shown.length,
    })
  } catch (err: any) {
    return NextResponse.json({ error: err?.message ?? 'Suggestion failed' }, { status: 500 })
  }
}
