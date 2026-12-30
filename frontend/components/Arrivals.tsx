'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import type { User } from '@supabase/supabase-js'
import { hasVisitedBefore, track } from '@/lib/analytics'
import { clearDemo, readDemo } from '@/lib/demo/progress'
import { claimGuest } from '@/lib/guest'
import { emitBookAdded, onBookAdded } from '@/lib/libraryEvents'
import { getLocalBooks } from '@/lib/localStorage'
import { supabase } from '@/lib/supabase'

const WEEK = 7 * 86_400_000
const once = (key: string) => { try { if (localStorage.getItem(key)) return false; localStorage.setItem(key, '1'); return true } catch { return false } }

/**
 * What happens as somebody arrives: a visit is counted, once per tab, and when a
 * guest becomes an account, what they did as a guest is brought in after them.
 */
export default function Arrivals() {
  const [note, setNote] = useState<{ text: string; href?: string; open?: string; books?: number } | null>(null)

  const bring = async (said = '', link: { href?: string; open?: string } = {}) => {
    setNote({ text: `${said} Moving your books into your account…`.trim() })
    try {
      const { moveLocalBooks } = await import('@/lib/moveBooks')
      const done = await moveLocalBooks()
      if (!done) { setNote(said ? { text: said, ...link } : null); return }
      const { moved, left } = done
      if (moved.length) emitBookAdded(moved[moved.length - 1])
      const came = moved.length ? `${moved.length} book${moved.length === 1 ? '' : 's'} from this browser ${moved.length === 1 ? 'is' : 'are'} now in your account.` : ''
      const stayed = left.length ? `${left.slice(0, 3).join(', ')}${left.length > 3 ? ` and ${left.length - 3} more` : ''} could not be moved and ${left.length === 1 ? 'is' : 'are'} still in this browser.` : ''
      const to = link.href ? link : moved.length === 1 ? { href: `/books/${moved[0]}`, open: 'Open it' } : moved.length ? { href: '/', open: 'See them' } : {}
      setNote({ text: [said, came, stayed].filter(Boolean).join(' '), ...to })
    } catch (e) {
      console.error('Moving books:', e)
      setNote({ text: `${said} Your books could not be moved just now. They are still in this browser.`.trim(), ...link })
    }
  }

  useEffect(() => {
    let busy = false
    let account: User | null = null

    const countBook = async () => {
      if (!account || Date.now() - Date.parse(account.created_at) > WEEK) return
      const { count } = await supabase.from('books').select('id', { count: 'exact', head: true })
      if (count && once(`bza-counted-book-${account.id}`)) track('account_book')
    }

    const settle = async (user: User) => {
      if (busy) return
      busy = true
      account = user
      try {
        if (Date.now() - Date.parse(user.created_at) < WEEK && once(`bza-counted-ready-${user.id}`)) {
          track('account_ready', { via: user.app_metadata?.provider ?? 'email' })
        }
        const { moved, games } = await claimGuest()
        let said = '', link: { href?: string; open?: string } = {}
        const demo = readDemo()
        if (demo.keep) {
          setNote({ text: 'Adding the essay to your library…' })
          const { keepDemo } = await import('@/lib/demo/keep')
          try {
            const { id, missed } = await keepDemo(demo.said)
            clearDemo()
            emitBookAdded(id)
            said = missed.length ? `The essay is in your library, but ${missed.join(' and ')} could not be added.` : 'The essay, its ideas and your answer are in your library.'
            link = { href: `/books/${id}`, open: 'Open it' }
          } catch (e) {
            console.error('Keeping the demo:', e)
            said = 'The essay could not be added just now. It will be tried again next time you open the site.'
          }
        } else if (moved) {
          said = `Your practice came with you: ${moved} answer${moved === 1 ? '' : 's'}.`
          link = { href: '/learn', open: 'Carry on' }
        }
        if (games) {
          said = `${said} ${games} connection game${games === 1 ? '' : 's'} came with you.`.trim()
          if (!link.href) link = { href: '/play', open: 'Carry on' }
        }
        // The arcade's saves. For an older account the games ask first.
        if (Date.now() - Date.parse(user.created_at) < WEEK) {
          try {
            const { SLOTS, sync, unsent } = await import('@/lib/games/arcade')
            if (unsent(user.id)) {
              const { gameSaves } = await import('@/lib/queries/gameSaves')
              let added = 0
              for (const game of new Set(SLOTS.map(s => s.game))) added += (await sync({ user: user.id, fresh: true, game, cloud: gameSaves })).added
              if (added) {
                said = `${said} Your arcade saves are now in your account.`.trim()
                if (!link.href) link = { href: '/games', open: 'Carry on' }
              }
            }
          } catch (e) { console.error('Sending arcade saves:', e) } // sent when a game is opened
        }
        if (said) setNote({ text: said, ...link })
        // A new account brings its books along. Somebody signing in to an older one
        // may be on a borrowed browser, so they are asked.
        if (getLocalBooks().length) {
          if (Date.now() - Date.parse(user.created_at) < WEEK) await bring(said, link)
          else {
            const n = (await import('@/lib/moveBooks')).booksToOffer().length
            if (n && !said) setNote({ text: `${n} book${n === 1 ? ' is' : 's are'} saved in this browser but not in your account.`, books: n })
          }
        }
        await countBook()
      } catch (e) { console.error('Arriving:', e) } finally { busy = false }
    }

    supabase.auth.getSession().then(({ data: { session } }) => {
      const user = session?.user
      try {
        if (!sessionStorage.getItem('bza-visit')) {
          sessionStorage.setItem('bza-visit', '1')
          let from = ''
          try { from = document.referrer ? new URL(document.referrer).hostname : '' } catch { /* not an address */ }
          track('visit', { signed_in: !!user?.email, new: !hasVisitedBefore(), from: from === location.hostname ? '' : from, page: location.pathname })
        }
      } catch { /* storage refused: not counted */ }
      if (user?.email) settle(user)
    }).catch(() => {})

    // Signing in on the sign-in page does not load a new page. Nothing may be asked
    // of supabase inside this callback, or it waits for itself.
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      const user = session?.user
      if (event === 'SIGNED_IN' && user?.email && user.id !== account?.id) setTimeout(() => settle(user), 0)
    })
    const off = onBookAdded(() => { countBook().catch(() => {}) })
    return () => { subscription.unsubscribe(); off() }
  }, [])

  if (!note) return null
  return (
    <div role="status" className="fixed inset-x-4 bottom-4 z-30 ml-16 flex flex-wrap items-center gap-2 rounded-xl border border-gray-200 bg-white p-3 text-sm shadow-lg dark:border-gray-700 dark:bg-gray-800 sm:left-auto sm:ml-0 sm:w-96"
      style={{ marginBottom: 'env(safe-area-inset-bottom)' }}>
      <p className="min-w-0 flex-1 text-gray-900 dark:text-gray-100">{note.text}</p>
      {note.href && <Link href={note.href} onClick={() => setNote(null)} className="tap">{note.open}</Link>}
      {!!note.books && <button type="button" onClick={() => { bring() }} className="tap">Move {note.books === 1 ? 'it' : 'them'} in</button>}
      <button type="button" onClick={() => {
        if (note.books) import('@/lib/moveBooks').then(m => m.declineBooks()).catch(() => {})
        setNote(null)
      }} className="min-h-[40px] px-2 text-gray-600 hover:underline dark:text-gray-300">{note.books ? 'Leave them' : 'Close'}</button>
    </div>
  )
}
