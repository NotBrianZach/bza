/**
 * A graph read as a tree. Pure.
 *
 * Something with two parents is listed under both, because leaving it out of
 * one would hide a connection. Children are worked out as a branch is opened,
 * so that repetition costs nothing until somebody looks.
 */
export interface Link { parent: string; child: string; word?: string }
export interface Branch { id: string; word?: string }
export interface Outline { roots: string[]; children: Map<string, Branch[]> }

export function outline(ids: string[], links: Link[]): Outline {
  const known = new Set(ids)
  const children = new Map<string, Branch[]>()
  const under = new Set<string>()
  for (const l of links) {
    if (!known.has(l.parent) || !known.has(l.child) || l.parent === l.child) continue
    const list = children.get(l.parent) ?? []
    if (list.some(b => b.id === l.child && b.word === l.word)) continue
    list.push({ id: l.child, word: l.word })
    children.set(l.parent, list)
    under.add(l.child)
  }
  const reached = new Set<string>()
  const walk = (from: string) => {
    const todo = [from]
    while (todo.length) {
      const id = todo.pop()!
      if (reached.has(id)) continue
      reached.add(id)
      for (const b of children.get(id) ?? []) todo.push(b.id)
    }
  }
  const roots = ids.filter(id => !under.has(id))
  roots.forEach(walk)
  // Things that only lead to each other have no top, so the first of them is one.
  for (const id of ids) if (!reached.has(id)) { roots.push(id); walk(id) }
  // Those with something under them first: a long run of single lines hides them.
  const leaf = (id: string) => Number(!children.get(id)?.length)
  return { roots: roots.sort((a, b) => leaf(a) - leaf(b)), children }
}
