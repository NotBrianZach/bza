// Two independently recoverable claims per toy concept. Aliases are authored.
const examples = [
  ['derivative', 'local rate', 'tangent slope', 'instantaneous change', 'area under a curve'],
  ['integral', 'signed area', 'accumulates slices', 'net area', 'unsigned area only'],
  ['eigenvector', 'nonzero vector', 'maps to a scalar multiple', 'vector other than zero', 'must be zero'],
  [
    'prime',
    'integer above one',
    'exactly two positive divisors',
    'whole number greater than one',
    'one is prime',
  ],
  ['bijection', 'injective', 'surjective', 'one to one', 'may omit outputs'],
  ['variance', 'mean squared deviation', 'around the mean', 'average squared distance', 'always negative'],
  [
    'group',
    'associative binary operation',
    'identity and inverses',
    'associative composition',
    'must commute',
  ],
  [
    'limit of a sequence',
    'every positive tolerance',
    'eventually stays within tolerance of the target',
    'any positive error bound',
    'must reach the target',
  ],
  [
    'orthogonal vectors',
    'zero dot product',
    'nonzero pair meets at right angles',
    'inner product vanishes',
    'always parallel',
  ],
  [
    'logarithm',
    'exponent yielding the argument',
    'positive base unequal to one',
    'power producing the input',
    'base may be one',
  ],
  ['synthetic zindle', 'two blue arcs', 'one gold node', 'a pair of azure curves', 'red arcs only'],
]
export const dataset = examples.flatMap(([name, a, b, alias, bad]) =>
  Object.entries({
    complete: a + ' and ' + b,
    partial: a,
    misleading: a + ' and ' + b + ' but ' + bad,
    memorized: a + '; ' + b,
    circular: name + ' is defined as a ' + name,
    keyword: name,
    unusual: alias + ' with ' + b,
    empty: '',
    unsupported: a + ' and ' + b + ' plus a silver triangle',
  }).map(([kind, text]) => ({ name, kind, text, claims: [a, b], alias, bad })),
)
export type Decoder = (statement: string) => Promise<string>
export const literal: Decoder = async (text) => text
// Deliberately contaminated evaluator demonstrates the prior-knowledge confound.
export const informed: Decoder = async (text) => {
  const known = examples.find(([n]) => text.includes(n) && !n.startsWith('synthetic'))
  return known ? text + ' ' + known[1] + ' ' + known[2] : text
}
export async function assess(sample: (typeof dataset)[number], decode: Decoder) {
  const { name, text, claims, alias, bad } = sample
  const [reconstruction, empty, named] = await Promise.all([decode(text), decode(''), decode(name)])
  const matches = (s: string) => claims.map((c, i) => s.includes(c) || (i === 0 && s.includes(alias)))
  const count = (s: string) => matches(s).filter(Boolean).length
  const conflict = [text, reconstruction].some((s) => s.includes(bad))
  const unsupported = [text, reconstruction].some((s) => s.includes('silver triangle'))
  const evidence = matches(reconstruction).map((hit, i) => ({
    claim: claims[i],
    hit,
    explicit: matches(text)[i],
  }))
  const rivals = examples.filter(
    ([n, a, b, alternative]) => n !== name && [a, b, alternative].some((c) => reconstruction.includes(c)),
  )
  return {
    name,
    kind: sample.kind,
    evidence,
    conflict,
    unsupported,
    raw: count(reconstruction),
    overEmpty: count(reconstruction) - count(empty),
    overName: count(reconstruction) - count(named),
    distinguishes: count(reconstruction) === 2 && !rivals.length && !conflict,
    verdict: conflict
      ? 'contradiction'
      : unsupported || rivals.length || evidence.some((e) => !e.hit || !e.explicit)
        ? 'inconclusive'
        : 'supported',
  }
}
