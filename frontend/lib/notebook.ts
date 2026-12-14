import type { CorrelationTurn, Offering } from './correlate/types'
export type Note = {
  id: string
  title: string
  excerpt: string
  book?: number
  page?: number
  concept?: string
  game?: string
  exchange?: ReturnType<typeof snapshot>
  reflection: string
  date: string
}
const cite = (o: Offering) => ({ title: o.title, by: o.attribution, medium: o.medium, id: o.id })
export function snapshot(t: CorrelationTurn) {
  return {
    turn: t.id,
    mover: t.move_by,
    move: cite(t.move_offering),
    reply: t.reply_offering ? cite(t.reply_offering) : null,
    reading: t.reading,
    carried: t.carried,
    lost: t.lost,
  }
}
export function fresh(title: string, excerpt = '', book?: number, page?: number): Note {
  return {
    id: crypto.randomUUID(),
    date: new Date().toISOString(),
    title,
    excerpt,
    book,
    page,
    reflection: '',
  }
}
export function source(n: Note) {
  return n.book ? '/books/' + n.book + '?page=' + n.page : null
}
export function notebook(id: string) {
  return '/notebook?note=' + encodeURIComponent(id)
}
export function noteId() {
  return new URLSearchParams(window.location.search).get('note')
}
export function storeFor(owner: string) {
  const prefix = 'bza.note.v1.' + owner + '.'
  function get(id: string | null): Note | null {
    if (!id) return null
    try {
      const raw = sessionStorage.getItem(prefix + id) ?? localStorage.getItem(prefix + id)
      const n = raw && JSON.parse(raw)
      return n?.id === id && typeof n.title === 'string' && typeof n.excerpt === 'string' ? n : null
    } catch {
      return null
    }
  }
  return {
    get,
    list: () =>
      Object.keys(localStorage)
        .filter((k) => k.startsWith(prefix))
        .map((k) => get(k.slice(prefix.length)))
        .filter((n): n is Note => !!n)
        .sort((a, b) => b.date.localeCompare(a.date)),
    draft: (n: Note) => sessionStorage.setItem(prefix + n.id, JSON.stringify(n)),
    save(n: Note) {
      localStorage.setItem(prefix + n.id, JSON.stringify(n))
      sessionStorage.removeItem(prefix + n.id)
    },
    remove(id: string) {
      sessionStorage.removeItem(prefix + id)
      localStorage.removeItem(prefix + id)
    },
  }
}
export function markdown(n: Note, origin: string) {
  const x = n.exchange
  const work = (o: ReturnType<typeof cite>) => [o.title, o.by, o.medium, o.id].filter(Boolean).join(' · ')
  const quote = (s: string) =>
    s
      .split(/\r?\n/)
      .map((l) => '> ' + l.replaceAll('<', '&lt;'))
      .join('\n')
  return (
    [
      '# ' + n.title.replace(/[\r\n]/g, ' '),
      n.date,
      source(n) ? '[Source, page ' + n.page + '](' + origin + source(n) + ')' : '',
      n.excerpt ? '## Selected passage\n\n' + quote(n.excerpt) : '',
      n.concept ? 'Atlas concept · ' + n.concept : '',
      n.game ? '[Game](' + origin + '/play?game=' + encodeURIComponent(n.game) + ')' : '',
      x
        ? '## Exchange · ' +
          x.turn +
          '\n\n' +
          (x.mover ?? 'Unknown') +
          ' offered ' +
          work(x.move) +
          (x.reply ? '\n\nReply · ' + work(x.reply) : '')
        : '',
      x?.reading ? '## AI interpretation\n\n' + quote(x.reading) : '',
      x?.carried ? 'Preserved\n\n' + quote(x.carried) : '',
      x?.lost ? 'Lost\n\n' + quote(x.lost) : '',
      '## My reflection',
      n.reflection,
    ]
      .filter(Boolean)
      .join('\n\n') + '\n'
  )
}
