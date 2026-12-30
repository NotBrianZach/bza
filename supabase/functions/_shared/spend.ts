/**
 * What a model call cost.
 *
 * The allowance in quota.ts is only as good as what gets written to
 * `api_usage`. Prices used to be looked up among the rows marked `active`, which
 * says whether a model is on offer to readers, not what it costs: the models
 * these functions use themselves are not on offer, so their calls were recorded
 * as costing nothing.
 */
export type Price = { input_cost_per_1m: number; output_cost_per_1m: number; markup_multiplier: number }
export type Usage = { prompt_tokens?: number; completion_tokens?: number; cost?: number }

/** For a model with no price on file: dear on purpose, so it is never free. */
const UNKNOWN: Price = { input_cost_per_1m: 15, output_cost_per_1m: 75, markup_multiplier: 2 }

export async function priceOf(db: any, model: string): Promise<Price> {
  const bare = model.replace(/^(openai|anthropic)\//, '')
  const { data } = await db.from('pricing_config')
    .select('model, input_cost_per_1m, output_cost_per_1m, markup_multiplier')
    .in('model', [model, bare, `openai/${bare}`])
  const rows = (data ?? []).filter((r: any) => r.input_cost_per_1m != null && r.output_cost_per_1m != null)
  const row = rows.find((r: any) => r.model === model) ?? rows[0]
  if (!row) {
    console.error(`No price on file for ${model}; recording it at the highest rate`)
    return UNKNOWN
  }
  return {
    input_cost_per_1m: Number(row.input_cost_per_1m),
    output_cost_per_1m: Number(row.output_cost_per_1m),
    markup_multiplier: Number(row.markup_multiplier ?? 2),
  }
}

/** OpenRouter says what it charged; otherwise work it out from the tokens. */
export function costOf(price: Price, usage: Usage | null | undefined): number {
  if (usage?.cost && usage.cost > 0) return usage.cost
  return ((usage?.prompt_tokens ?? 0) * price.input_cost_per_1m +
    (usage?.completion_tokens ?? 0) * price.output_cost_per_1m) / 1_000_000
}

/**
 * The tokens used by a streamed reply, read from a copy of the stream.
 * Understands OpenAI's closing usage chunk and Anthropic's message events. A
 * reply cut off before the count arrives is estimated from its length.
 */
export async function streamedUsage(stream: ReadableStream<Uint8Array>, promptChars: number): Promise<Usage> {
  let input = 0, output = 0, said = 0, counted = false, rest = ''
  const read = (line: string) => {
    if (!line.startsWith('data:')) return
    let d: any
    try { d = JSON.parse(line.slice(5)) } catch { return }
    said += (d.choices?.[0]?.delta?.content ?? d.delta?.text ?? '').length
    const u = d.usage ?? d.message?.usage
    if (!u) return
    if (d.usage) counted = true // the closing count; Anthropic opens with a partial one
    input = Math.max(input, u.prompt_tokens ?? u.input_tokens ?? 0)
    output = Math.max(output, u.completion_tokens ?? u.output_tokens ?? 0)
  }
  const decode = new TextDecoder()
  const reader = stream.getReader()
  try {
    for (;;) {
      const { done, value } = await reader.read()
      if (done) break
      const lines = (rest + decode.decode(value, { stream: true })).split('\n')
      rest = lines.pop() ?? ''
      lines.forEach(read)
    }
    read(rest)
  } catch (e) { console.error('Reply stream broke off:', e) }
  return {
    prompt_tokens: input || Math.ceil(promptChars / 4),
    completion_tokens: counted ? output : Math.max(output, Math.ceil(said / 4)),
  }
}
