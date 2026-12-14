import type { Observation } from '../lib/concepts/types'
export type Representation = { id: string; concept: string; form: string; example: string }
export type Translation = {
  from: string
  to: string
  preserves: string
  loses: string
  requires: string[]
  source: string
}
export type Item = { edge: Translation; level: string; prompt: string; answer: number; instance: number }
export type Evidence = Pick<Observation, 'answer' | 'at' | 'assistance'> & {
  task: Item
  source: 'authored'
  verdict: 'correct' | 'incorrect' | 'inconclusive'
}
const specs = [
  [
    'eigenvector',
    'diag(3,2) e₁ = 3e₁',
    'horizontal axis stretches threefold',
    'first independent mode triples',
    'scale on one axis',
    'other axis',
    'matrix multiplication',
  ],
  [
    'fourier',
    'x(t) = 3 cos(t) + 2 cos(2t)',
    'bars at 1 and 2 of height 3 and 2',
    'two pure tones',
    'fundamental amplitude',
    'phase',
    'orthogonality',
  ],
  [
    'derivative',
    'f(t) = 3t² at t=2',
    'tangent slope 12',
    'instantaneous speed 12',
    'local slope',
    'absolute position',
    'power rule',
  ],
  [
    'growth',
    '3 × 2²',
    'table 3,6,12',
    'balance doubles twice',
    'final amount',
    'between-step behavior',
    'exponents',
  ],
]
const forms = ['equation', 'diagram', 'application']
export const nodes: Representation[] = specs.flatMap(([concept, ...rest]) =>
  forms.map((form, i) => ({
    id: concept + '/' + form,
    concept,
    form,
    example: rest[i],
  })),
)
export const edges: Translation[] = specs.flatMap(([c, , , , preserves, loses, skill]) =>
  forms.slice(1).map((f) => ({
    from: c + '/equation',
    to: c + '/' + f,
    preserves,
    loses,
    requires: [skill],
    source: 'lab/transfer.ts',
  })),
)
export function tasks(n: number): Item[] {
  if (!Number.isInteger(n) || n < 2 || n > 100) throw Error('Use integers from 2 to 100')
  const cases: [string, number][][] = [
    [
      [`Find λ for diag(${n},1) and (1,0).`, n],
      [`(2,0) moves to (${2 * n},0). Scale factor?`, n],
      [`A pure mode of size 4 becomes ${4 * n}. Multiplier?`, n],
      [`After two applications of diag(${n},1), what is the first coordinate of (1,0)?`, n * n],
      [`A vector doubles in length and rotates 90°. Is it a real eigenvector? 1=yes, 0=no.`, 0],
    ],
    [
      [`Cosine coefficient at 1 in ${n} cos(t)+5 cos(2t)?`, n],
      [`Spectrum bars (frequency, amplitude) are (1,${n}), (2,5). Fundamental amplitude?`, n],
      [`A tone has peak amplitude ${n} at 100 Hz and 5 at 200 Hz. Amplitude at 100 Hz?`, n],
      [`Constant gain 3 acts on ${n} cos(t)+5 cos(2t). New coefficient at 1?`, 3 * n],
      [`Amplitude of the fundamental in -${n} cos(t)?`, n],
    ],
    [
      [`Derivative of ${n}t² at 2?`, 4 * n],
      [`A tangent rises ${8 * n} over a run of 2. Slope?`, 4 * n],
      [`Position ${n}t² meters. Velocity at 2 seconds?`, 4 * n],
      [`Rate of ${n}(2t)² at t=2?`, 16 * n],
      [`Average velocity from 0 to 2 for position ${n}t²?`, 2 * n],
    ],
    [
      [`Evaluate ${n} × 2².`, 4 * n],
      [`Continue doubling: ${n}, ${2 * n}, ?`, 4 * n],
      [`Balance ${n} doubles twice. Final value?`, 4 * n],
      [`Start with ${n}, double twice, then subtract 3. Remaining?`, 4 * n - 3],
      [`A fund named Double adds a flat 2 per year to ${n}. Balance after 2 years?`, n + 4],
    ],
  ]
  return cases.flatMap((set, i) =>
    set.map(([prompt, answer], j) => ({
      edge: edges[2 * i + Number(j >= 2)],
      level: ['instance', 'representation', 'domain', 'composition', 'foil'][j],
      prompt,
      answer,
      instance: n,
    })),
  )
}
export function observe(task: Item, data: Pick<Observation, 'answer' | 'at' | 'assistance'>): Evidence {
  const s = data.answer.trim()
  return {
    ...data,
    task,
    source: 'authored',
    verdict: !/^[-+]?(?:\d+\.?\d*|\.\d+)$/.test(s)
      ? 'inconclusive'
      : Number(s) === task.answer
        ? 'correct'
        : 'incorrect',
  }
}
// Three models for the same toy experiment.
export function bestRoute(
  edges: Translation[],
  start: string,
  goal: string,
  success: (e: Translation) => number,
) {
  const best = new Map([[start, 1]])
  for (let round = 0; round < edges.length; round++)
    for (const e of edges) {
      const p = success(e)
      if (!(p >= 0 && p <= 1)) throw Error('Invalid probability')
      best.set(e.to, Math.max(best.get(e.to) ?? 0, (best.get(e.from) ?? 0) * p))
    }
  return best.get(goal) ?? 0
}
export function rateDistortion(xs: number[], encode: (x: number) => number) {
  const codes = xs.map(encode)
  return {
    bits: Math.ceil(Math.log2(new Set(codes).size)),
    mse: xs.reduce((s, x, i) => s + (x - codes[i]) ** 2, 0) / xs.length,
  }
}
export function posterior(records: Evidence[]) {
  const known = records.filter((e) => e.verdict !== 'inconclusive')
  return (1 + known.filter((e) => e.verdict === 'correct').length) / (2 + known.length)
}
