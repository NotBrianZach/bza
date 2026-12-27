'use client'

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { X, ZoomIn, ZoomOut } from 'lucide-react'

interface PictureViewerProps {
  src: string
  alt?: string
  onClose: () => void
  /** Extra buttons for the bar, such as "Regenerate". */
  actions?: React.ReactNode
}

const LEVELS = [1, 1.5, 2, 3, 4, 6]
const BUTTON = 'inline-flex h-11 min-w-11 items-center justify-center rounded-lg px-2 text-white hover:bg-white/15 disabled:opacity-35 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white'

/**
 * One picture on the whole screen: fitted at first, then zoomed with the
 * buttons, a click, the wheel or + and -, and dragged or scrolled around.
 *
 * It is drawn at the end of <body>, but React events still climb to the
 * component that opened it, which on a library card is a link to the book. So
 * nothing is let out of the dialog, and keys are stopped before the reader's
 * window listener would turn the page.
 */
export function PictureViewer({ src, alt = '', onClose, actions }: PictureViewerProps) {
  const dialog = useRef<HTMLDialogElement>(null)
  const pane = useRef<HTMLDivElement>(null)
  const [level, setLevel] = useState(0)
  const [natural, setNatural] = useState<{ w: number; h: number } | null>(null)
  const [room, setRoom] = useState({ w: 0, h: 0 })
  const [failed, setFailed] = useState(false)
  /** The point to hold still while the size changes, as fractions of the content. */
  const anchor = useRef({ x: 0.5, y: 0.5, atX: 0, atY: 0 })
  const drag = useRef<{ x: number; y: number; left: number; top: number; moved: boolean } | null>(null)

  const zoomTo = useCallback((step: (l: number) => number, at?: { clientX: number; clientY: number }) => {
    const p = pane.current
    if (p) {
      const box = p.getBoundingClientRect()
      const atX = at ? at.clientX - box.left : box.width / 2
      const atY = at ? at.clientY - box.top : box.height / 2
      anchor.current = { x: (p.scrollLeft + atX) / p.scrollWidth, y: (p.scrollTop + atY) / p.scrollHeight, atX, atY }
    }
    setLevel(l => Math.max(0, Math.min(LEVELS.length - 1, step(l))))
  }, [])

  useEffect(() => {
    const d = dialog.current
    const p = pane.current
    if (!d || !p) return
    if (!d.open) d.showModal()
    const measure = () => setRoom({ w: p.clientWidth, h: p.clientHeight })
    measure()
    window.addEventListener('resize', measure)
    const onKey = (e: KeyboardEvent) => {
      e.stopPropagation()
      if (e.key === '+' || e.key === '=') { e.preventDefault(); zoomTo(l => l + 1) }
      if (e.key === '-') { e.preventDefault(); zoomTo(l => l - 1) }
      if (e.key === '0') { e.preventDefault(); zoomTo(() => 0) }
    }
    let lastWheel = 0
    // Not React's onWheel, which is passive and cannot stop the page zooming.
    const onWheel = (e: WheelEvent) => {
      e.preventDefault()
      if (!e.deltaY || Date.now() - lastWheel < 120) return
      lastWheel = Date.now()
      zoomTo(l => l + (e.deltaY < 0 ? 1 : -1), e)
    }
    d.addEventListener('keydown', onKey)
    p.addEventListener('wheel', onWheel, { passive: false })
    return () => {
      window.removeEventListener('resize', measure)
      d.removeEventListener('keydown', onKey)
      p.removeEventListener('wheel', onWheel)
    }
  }, [zoomTo])

  useLayoutEffect(() => {
    const p = pane.current
    if (!p) return
    const a = anchor.current
    p.scrollLeft = a.x * p.scrollWidth - a.atX
    p.scrollTop = a.y * p.scrollHeight - a.atY
  }, [level])

  // A small picture is enlarged to fit, but not until it is only blocks.
  const fit = natural && room.w ? Math.min(room.w / natural.w, room.h / natural.h, 4) : 0
  const zoomed = level > 0

  const contain = (e: React.SyntheticEvent) => e.stopPropagation()

  return createPortal(
    <dialog
      ref={dialog}
      aria-label={alt || 'Picture'}
      onClose={onClose}
      onClick={e => { e.stopPropagation(); e.preventDefault() }}
      onMouseDown={contain}
      onPointerDown={contain}
      onTouchStart={contain}
      className="m-0 h-[100dvh] max-h-none w-screen max-w-none bg-black/90 p-0 text-white backdrop:bg-black/60"
    >
      <div className="flex h-full flex-col">
        <div className="flex items-center gap-1 p-2">
          <p className="min-w-0 flex-1 truncate px-2 text-sm text-white/80">{alt}</p>
          {actions}
          <button type="button" className={BUTTON} aria-label="Zoom out" title="Zoom out" disabled={!zoomed} onClick={() => zoomTo(l => l - 1)}><ZoomOut size={20} /></button>
          <button type="button" className={BUTTON} aria-label="Zoom in" title="Zoom in" disabled={level === LEVELS.length - 1} onClick={() => zoomTo(l => l + 1)}><ZoomIn size={20} /></button>
          <button type="button" className={BUTTON} aria-label="Close" title="Close" autoFocus onClick={() => dialog.current?.close()}><X size={22} /></button>
        </div>
        <div
          ref={pane}
          className="flex min-h-0 flex-1 overflow-auto overscroll-contain"
          onClick={e => { if (e.target === e.currentTarget && !drag.current?.moved) dialog.current?.close() }}
          onPointerDown={e => {
            e.stopPropagation()
            const p = e.currentTarget
            // Touch already pans by scrolling.
            drag.current = e.pointerType === 'mouse' && e.button === 0
              ? { x: e.clientX, y: e.clientY, left: p.scrollLeft, top: p.scrollTop, moved: false }
              : null
          }}
          onPointerMove={e => {
            const d = drag.current
            if (!d || !(e.buttons & 1)) return
            if (Math.abs(e.clientX - d.x) + Math.abs(e.clientY - d.y) > 4) d.moved = true
            e.currentTarget.scrollLeft = d.left - (e.clientX - d.x)
            e.currentTarget.scrollTop = d.top - (e.clientY - d.y)
          }}
        >
          {failed ? (
            <p className="m-auto text-sm text-white/80">This picture could not be loaded.</p>
          ) : (
            <img
              src={src}
              alt={alt}
              draggable={false}
              referrerPolicy="no-referrer"
              onLoad={e => setNatural({ w: e.currentTarget.naturalWidth || 300, h: e.currentTarget.naturalHeight || 150 })}
              onError={() => setFailed(true)}
              onClick={e => { if (!drag.current?.moved) zoomTo(l => (l > 0 ? 0 : 2), e) }}
              className="m-auto block max-w-none flex-shrink-0 select-none bg-white"
              style={{
                width: natural ? natural.w * fit * LEVELS[level] : undefined,
                height: natural ? natural.h * fit * LEVELS[level] : undefined,
                visibility: fit ? 'visible' : 'hidden',
                cursor: zoomed ? 'grab' : 'zoom-in',
              }}
            />
          )}
        </div>
      </div>
    </dialog>,
    document.body,
  )
}

/** Below this drawn height a picture is a formula or an icon in a line of text. */
const MIN_HEIGHT = 60

/** An `<img>` that opens in the viewer when it is pressed. */
export function ZoomableImage({ src, alt = '', ...rest }: React.ImgHTMLAttributes<HTMLImageElement> & { src: string }) {
  const [open, setOpen] = useState(false)
  const [large, setLarge] = useState(false)

  const show = (e: React.SyntheticEvent<HTMLImageElement>) => {
    // A picture linked to its own file or description page opens here instead;
    // one linked to an article is still that link.
    const href = e.currentTarget.closest('a')?.getAttribute('href')
    if (href && !/\.(?:png|jpe?g|gif|webp|svg|avif)(?:$|[?#])/i.test(href)) return
    e.preventDefault()
    e.stopPropagation()
    setOpen(true)
  }

  return (
    <>
      <img
        {...rest}
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        onLoad={e => setLarge(e.currentTarget.clientHeight >= MIN_HEIGHT)}
        {...(large && {
          role: 'button',
          tabIndex: 0,
          title: 'View larger',
          onClick: show,
          onKeyDown: (e: React.KeyboardEvent<HTMLImageElement>) => { if (e.key === 'Enter' || e.key === ' ') show(e) },
        })}
        style={{ ...rest.style, ...(large && { cursor: 'zoom-in' }) }}
      />
      {open && <PictureViewer src={src} alt={alt} onClose={() => setOpen(false)} />}
    </>
  )
}
