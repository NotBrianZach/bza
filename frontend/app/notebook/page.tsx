'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import { ensureSession } from '@/lib/anonAuth'
import { correlateQueries, fetchAvailableMedia } from '@/lib/queries/correlate'
import { MATHEMATICS } from '@/lib/concepts/atlas'
import { conceptHref } from '@/lib/concepts/offerings'
import { isPractisable } from '@/lib/concepts/tasks'
import { fresh, markdown, notebook, noteId, source, storeFor, type Note } from '@/lib/notebook'

export default function Notebook() {
  const router = useRouter()
  const [owner, setOwner] = useState('')
  const [n, set] = useState<Note | null>(null)
  const [saved, list] = useState<Note[]>([])
  const [message, say] = useState('')
  const [busy, wait] = useState(false)
  const [search, query] = useState('')
  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      const user = session?.user.id ?? 'local'
      setOwner(user)
    })
    return () => data.subscription.unsubscribe()
  }, [])
  useEffect(() => {
    if (!owner) return
    const store = storeFor(owner)
    const load = () => {
      const id = noteId()
      set(store.get(id))
      query('')
      say(id && !store.get(id) ? 'This note is unavailable in this browser or account.' : '')
      try {
        list(store.list())
      } catch {
        say('Browser storage unavailable. You can still export Markdown.')
      }
    }
    load()
    window.addEventListener('popstate', load)
    return () => window.removeEventListener('popstate', load)
  }, [owner])
  const store = storeFor(owner)
  const concepts = MATHEMATICS.concepts
  const selected = concepts.find((c) => c.id === n?.concept)
  const matches = n
    ? concepts
        .filter((c) =>
          search.trim()
            ? c.name.toLowerCase().includes(search.trim().toLowerCase())
            : c.fidelity === 'checked' && c.scope.match?.test(n.excerpt),
        )
        .slice(0, 6)
    : []
  function open(note: Note) {
    window.history.pushState(null, '', notebook(note.id))
    set(note)
    query('')
    say('')
  }
  function update(note: Note) {
    set(note)
    try {
      store.draft(note)
      say('Draft in this tab')
    } catch {
      say('Could not keep this draft. Export before leaving.')
    }
  }
  async function play() {
    if (!n || !selected || busy) return
    wait(true)
    try {
      const user = await ensureSession()
      if (!user) throw Error('Sign in to play. Your note stays here.')
      if (user !== owner) {
        if (owner !== 'local') throw Error('Your account changed. Reopen the note.')
        storeFor(user).draft(n)
        set(n)
      }
      const media = await fetchAvailableMedia()
      if (!media.includes('theorem')) throw Error('Theorem search is unavailable. Try practice instead.')
      const session = await correlateQueries.createSession('tag', media, undefined, undefined, false)
      if (session.user_id !== user) throw Error('Account changed. Reopen the note.')
      const current = storeFor(user).get(n.id)
      if (!current || current.concept !== selected.id) throw Error('Note changed. Reopen it before playing.')
      storeFor(user).draft({ ...current, game: session.id, exchange: undefined })
      router.push('/play?game=' + session.id + '&note=' + n.id)
    } catch (e) {
      say(e instanceof Error ? e.message : 'Could not start game')
    } finally {
      wait(false)
    }
  }
  function download(note: Note) {
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([markdown(note, location.origin)], { type: 'text/markdown' }))
    a.download = 'reading-' + note.id + '.md'
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 1000)
  }
  return (
    <main className="max-w-2xl mx-auto px-5 py-8 space-y-5 text-gray-900 dark:text-gray-100 break-words">
      <Link className="underline" href="/">
        ← Library
      </Link>
      <h1 className="text-3xl font-semibold">Notebook</h1>
      <p className="text-sm">
        Saved on this browser only. Anyone using this browser profile may have access. Export a copy before
        clearing site data.
      </p>
      <p role="status" className="text-sm font-medium">
        {message}
      </p>
      {n ? (
        <>
          <h2 className="text-xl font-semibold">{n.title}</h2>
          {n.book && (
            <Link className="underline" href={source(n)!}>
              Return to page {n.page}
            </Link>
          )}
          {n.excerpt && (
            <blockquote className="border-l-2 pl-4 whitespace-pre-wrap max-h-48 overflow-auto">
              {n.excerpt}
            </blockquote>
          )}
          <section className="space-y-3">
            <label className="block font-semibold" htmlFor="concept">
              Explore a math concept
            </label>
            <input
              id="concept"
              type="search"
              placeholder="Search the atlas"
              value={search}
              onChange={(e) => query(e.target.value)}
              className="w-full rounded bg-transparent"
            />
            {!matches.length && !selected && (
              <p>No close match. Try a shorter term or keep the passage on its own.</p>
            )}
            <div className="flex flex-wrap gap-2">
              {matches.map((c) => (
                <button
                  className="btn btn-secondary"
                  aria-pressed={c.id === n.concept}
                  key={c.id}
                  disabled={busy}
                  onClick={() => {
                    if (c.id === n.concept) return
                    if (n.game && !confirm('Switching concepts detaches this game and exchange. Continue?'))
                      return
                    update({ ...n, concept: c.id, game: undefined, exchange: undefined })
                  }}
                >
                  {c.name}
                </button>
              ))}
            </div>
            {selected && (
              <div className="border-y py-3 space-y-2">
                <h3 className="font-semibold">{selected.name}</h3>
                <p className="text-sm">
                  Play starts a private game with a theorem search. Your excerpt stays here. Choose a result
                  before sending a move.
                </p>
                <div className="flex flex-wrap items-center gap-4">
                  {n.game ? (
                    <Link className="underline" href={'/play?game=' + n.game + '&note=' + n.id}>
                      Resume game
                    </Link>
                  ) : (
                    <button className="btn btn-primary" disabled={busy} onClick={play}>
                      {busy ? 'Starting…' : 'Play this idea'}
                    </button>
                  )}
                  <Link
                    className="underline"
                    href={
                      conceptHref({ id: selected.id, practisable: isPractisable(MATHEMATICS, selected.id) }) +
                      '&note=' +
                      n.id
                    }
                  >
                    {isPractisable(MATHEMATICS, selected.id)
                      ? 'Practice this concept'
                      : 'See atlas entry · no exercises'}
                  </Link>
                </div>
              </div>
            )}
          </section>
          {n.exchange && (
            <section>
              <h3 className="font-semibold">
                {n.exchange.move.title} → {n.exchange.reply?.title ?? 'No reply'}
              </h3>
              {n.exchange.reading && <p>AI interpretation · {n.exchange.reading}</p>}
            </section>
          )}
          <label className="block">
            My reflection
            <textarea
              value={n.reflection}
              onChange={(e) => update({ ...n, reflection: e.target.value })}
              className="block rounded bg-transparent w-full mt-2"
              rows={5}
            />
          </label>
          <div className="flex flex-wrap gap-3">
            <button
              className="btn btn-primary"
              onClick={() => {
                try {
                  store.save(n)
                  list(store.list())
                  say('Saved on this browser')
                } catch {
                  say('Save failed. Export a copy.')
                }
              }}
            >
              Save note
            </button>
            <button onClick={() => download(n)}>Export Markdown</button>
            <button
              onClick={() => {
                if (confirm('Delete this note and its draft?')) {
                  store.remove(n.id)
                  list(store.list())
                  set(null)
                  history.replaceState(null, '', '/notebook')
                  say('Note deleted')
                }
              }}
            >
              Delete
            </button>
          </div>
        </>
      ) : null}
      {owner && (
        <button
          className="underline"
          onClick={() => {
            const note = fresh('Reading note')
            open(note)
            update(note)
          }}
        >
          New note
        </button>
      )}
      <h2 className="font-semibold">Saved notes</h2>
      {saved.map((note) => (
        <button className="block text-left underline" key={note.id} onClick={() => open(note)}>
          {note.title} · {note.reflection.slice(0, 60) || note.date.slice(0, 10)}
        </button>
      ))}
    </main>
  )
}
