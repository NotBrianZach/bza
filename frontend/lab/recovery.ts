// Only the public stimulus crosses the evaluator boundary.
export type Stimulus = { medium: string; description: string }
export type Challenge = { source: Stimulus; choices: Stimulus[]; cue: string }
export type Judge = (question: Challenge) => Promise<number[]>
type Pair = { left: Stimulus; right: Stimulus; cue: string; kind: string }
export function rng(seed: number) {
  return () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 2 ** 32
}
function shuffle<T>(xs: T[], random: () => number) {
  const a = xs.slice()
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}
function blind({ medium, description }: Stimulus): Stimulus {
  return { medium, description }
}
export async function evaluate(pairs: Pair[], judge: Judge, seed = 41, k = 4) {
  const random = rng(seed)
  const rows = []
  for (const [index, pair] of pairs.entries()) {
    for (const reverse of [false, true]) {
      const [source, target] = reverse ? [pair.right, pair.left] : [pair.left, pair.right]
      const pool = new Map(
        pairs
          .flatMap((p) => [p.left, p.right])
          .filter(
            (x) =>
              x.medium === target.medium &&
              x.description !== target.description &&
              x.description !== source.description,
          )
          .map((x) => [x.description, x]),
      )
      if (k < 2 || pool.size < k - 1) throw Error('Insufficient distinct distractors')
      const options = shuffle([target, ...shuffle([...pool.values()], random).slice(0, k - 1)], random)
      const truth = options.indexOf(target)
      for (const withCue of [false, true]) {
        const p = await judge({
          source: blind(source),
          choices: options.map(blind),
          cue: withCue ? pair.cue : '',
        })
        if (
          p.length !== k ||
          p.some((x) => !Number.isFinite(x) || x < 0) ||
          Math.abs(p.reduce((a, b) => a + b, 0) - 1) > 1e-6
        )
          throw Error('Judge must return a probability distribution')
        const rank = 1 + p.filter((v, i) => v > p[truth] || (v === p[truth] && i < truth)).length
        rows.push({
          index,
          kind: pair.kind,
          reverse,
          withCue,
          rank,
          confidence: Math.max(...p),
          bits: Math.log2(k * Math.max(1e-12, p[truth])),
        })
      }
    }
  }
  return rows
}
type Results = Awaited<ReturnType<typeof evaluate>>
export function report(rows: Results, k = 4) {
  if (!rows.length) throw Error('Empty trial')
  const mean = (f: (r: Results[number]) => number) => rows.reduce((a, r) => a + f(r), 0) / rows.length
  const top1 = mean((r) => +(r.rank === 1))
  const bins = Array.from({ length: 10 }, (_, i) =>
    rows.filter((r) => Math.min(9, Math.floor(r.confidence * 10)) === i),
  )
  return {
    n: rows.length,
    top1,
    top2: mean((r) => +(r.rank <= 2)),
    mrr: mean((r) => 1 / r.rank),
    adjusted: (top1 - 1 / k) / (1 - 1 / k),
    bitsOverUniform: mean((r) => r.bits),
    calibrationError:
      bins.reduce((a, b) => a + Math.abs(b.reduce((v, r) => v + r.confidence - +(r.rank === 1), 0)), 0) /
      rows.length,
    bothDirections: mean(
      (r) =>
        +(
          r.rank === 1 &&
          rows.some(
            (x) => x.index === r.index && x.reverse !== r.reverse && x.withCue === r.withCue && x.rank === 1,
          )
        ),
    ),
  }
}

// Synthetic descriptions with two independent attributes. The distractors
// agree on one, both or neither, depending on the relation.
const media = ['music', 'artwork', 'text', 'math']
const motifs = [
  ['a pulse repeats', 'one tone holds', 'notes climb', 'a phrase decays'],
  ['tiles recur', 'a flat horizon', 'stairs ascend', 'fading pigment'],
  ['a refrain returns', 'time freezes', 'tension builds', 'memory fades'],
  ['a cycle', 'a constant', 'an increasing sequence', 'a decreasing sequence'],
]
const qualities = [
  ['soft', 'loud'],
  ['pale', 'vivid'],
  ['quiet', 'urgent'],
  ['small amplitude', 'large amplitude'],
]
const cues = ['same motion and intensity', 'same intensity', 'similar mood', 'same motion']
export function fixtures() {
  const item = (m: number, i: number) => ({
    medium: media[m],
    description: qualities[m][i % 2] + ' / ' + motifs[m][i >> 1],
  })
  return media.flatMap((_, m) =>
    Array.from({ length: 8 }, (_, i) => ({
      left: item(m, i),
      right: item((m + 1) % 4, i),
      cue: cues[m],
      kind: ['structural', 'surface', 'weak', 'ambiguous'][m],
    })),
  )
}
// An oracle for the two synthetic attributes. No access to pair indices.
export const fixtureJudge: Judge = async ({ source, choices, cue }) => {
  const features = (s: Stimulus) => {
    const m = media.indexOf(s.medium),
      [a, b] = s.description.split(' / ')
    return [qualities[m].indexOf(a), motifs[m].indexOf(b)]
  }
  const [a, b] = features(source)
  const weights = choices.map((c) => {
    const [x, y] = features(c)
    return Math.exp(3 * (+(cue.includes('intensity') && x === a) + +(cue.includes('motion') && y === b)))
  })
  return weights.map((w) => w / weights.reduce((a, b) => a + b))
}
