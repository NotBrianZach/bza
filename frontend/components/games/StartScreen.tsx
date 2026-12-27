'use client'

import Link from 'next/link'
import type { CSSProperties, ReactNode } from 'react'
import '../../public/games/sequencebreaker/play/startscreen.css'

/**
 * The start screen the hosted games open on, for a game that is a React page.
 *
 * The other games draw it with `startscreen.js` in their own bundles, because
 * they also run from a local checkout. This draws the same markup from the same
 * stylesheet. tests/game-bundle.mjs checks that the bundles carry identical
 * copies and that this file uses every class the script does.
 */
export interface StartSave {
  title: string
  detail?: string
  when?: string
  empty?: boolean
  onOpen: () => void
  onErase?: () => void
}

export default function StartScreen({ name, lead, saves, onSettings, guideHref, warning, backdrop, children }: {
  name: string
  lead: string
  /** null while the saves are loading. */
  saves: StartSave[] | null
  onSettings: () => void
  guideHref: string
  warning?: ReactNode
  backdrop?: string
  /** Dialogs the game opens over the screen. */
  children?: ReactNode
}) {
  return (
    <main
      className='ss'
      style={backdrop
        ? { '--ss-back': `linear-gradient(#0b1020a6,#0b1020e0),url(${backdrop})` } as CSSProperties
        : undefined}
    >
      <section className='ssPanel'>
        <h1 className='ssName'>{name}</h1>
        <p className='ssLead'>{lead}</p>
        <h2 className='ssHeading'>Saved games</h2>
        <ul className='ssSaves'>
          {saves === null && <li className='ssRow'><p className='ssSave ssDetail'>Loading…</p></li>}
          {saves?.map((s, i) => (
            <li key={i} className='ssRow'>
              <button type='button' className={`ssSave${s.empty ? ' ssEmpty' : ''}`} onClick={s.onOpen}>
                <span className='ssSlot'>Save {i + 1}{s.when ? ` · ${s.when}` : ''}</span>
                <strong className='ssTitle'>{s.title}</strong>
                {s.detail && <span className='ssDetail'>{s.detail}</span>}
              </button>
              {!s.empty && s.onErase && (
                <button type='button' className='ssErase' aria-label={`Erase save ${i + 1}`} onClick={s.onErase}>Erase</button>
              )}
            </li>
          ))}
        </ul>
        <nav className='ssLinks' aria-label='Settings and help'>
          <button type='button' className='ssLink' onClick={onSettings}>Settings</button>
          <Link className='ssLink' href={guideHref}>Game guide</Link>
        </nav>
        {warning && <p className='ssWarning' role='status'>{warning}</p>}
      </section>
      {children}
    </main>
  )
}
