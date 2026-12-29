import { MATHEMATICS } from '@/lib/concepts/atlas'

// Keep the full task registry on the server. Return only public, authored edges.
export async function GET() {
  const names = new Map(MATHEMATICS.concepts.map(c => [c.id, c.name]))
  const edges = MATHEMATICS.edges
    .filter(e => e.kind === 'prerequisite' && names.has(e.from) && names.has(e.to))
    .map(e => ({ from: e.from, to: e.to }))
  const ids = new Set(edges.flatMap(e => [e.from, e.to]))
  return Response.json({
    nodes: [...ids].map(id => ({ id, title: names.get(id) })),
    edges,
  })
}
