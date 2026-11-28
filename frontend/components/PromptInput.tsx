'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { Loader2, Send } from 'lucide-react'

/**
 * The chat prompt box, in the shape people arrive already knowing.
 *
 * Both chat surfaces used `<input type="text">`, which is a single line that
 * cannot grow. Type a paragraph into one and it scrolls sideways: the text you
 * wrote is still there and you cannot see any of it, which is what "you can
 * easily overflow the prompt input" describes. Reported on the chat-book
 * creator and true of the reader's input too.
 *
 * A one-line input is the right control for a title. It is the wrong one for
 * the thing you are composing, and every chat interface anybody has used for
 * the last two years auto-grows. So this is a textarea that behaves the way
 * those do, in one component rather than two copies that drift.
 *
 * ── THE FOUR BEHAVIOURS THAT MAKE IT FEEL RIGHT ───────────────────────────
 *
 *  1. It grows with the content, to a cap, and then scrolls. Growing without
 *     a cap eats the transcript above it on a long paste; capping without
 *     scrolling loses the end of what you wrote.
 *  2. Enter sends, Shift+Enter makes a newline. This is the convention and
 *     getting it backwards is immediately infuriating. It is also why the
 *     `<form>` cannot be left to handle Enter by itself — a textarea inside a
 *     form does not submit on Enter, so the key handling has to be explicit.
 *  3. IME-safe. `isComposing` is checked before treating Enter as send,
 *     because a Japanese or Chinese keyboard uses Enter to accept a
 *     candidate, and a prompt box that fires mid-composition sends half a
 *     word. This costs one condition and it is the difference between the
 *     control working and being unusable for a large fraction of the world.
 *  4. The height resets when the value is cleared. Otherwise the box stays
 *     paragraph-tall after sending, which reads as though the send failed.
 *
 * ── WHAT IT DELIBERATELY DOES NOT DO ──────────────────────────────────────
 *
 * No slash commands, no attachments, no markdown toolbar, no draft
 * persistence. "Approximately full featured as a ChatGPT or Claude input"
 * means the composing experience, which is the auto-grow and the key
 * handling; the rest of those boxes is product surface that this product does
 * not have yet. A toolbar for markdown nobody renders in the prompt would be
 * furniture.
 */
export function PromptInput({
  value,
  onChange,
  onSend,
  sending = false,
  disabled = false,
  placeholder = 'Type a message…',
  /** Rough cap, in rows, before the box scrolls instead of growing. */
  maxRows = 10,
  autoFocus = false,
  sendLabel,
  compactWhenIdle = false,
  onFocusChange,
}: {
  value: string
  onChange: (v: string) => void
  onSend: () => void
  sending?: boolean
  disabled?: boolean
  placeholder?: string
  maxRows?: number
  autoFocus?: boolean
  /** Text instead of an icon, where the surrounding UI uses words. */
  sendLabel?: string
  /**
   * Shrink to the smallest honest one-line box while empty and unfocused.
   *
   * Opt-in, and off for the surfaces where composing IS the page. On the
   * chat-book reader it is not: the composer sits over the prose, and at
   * 390px the bar was 61px of a ~660px viewport — about a tenth of the page
   * permanently spent on a control you are not using while you read.
   *
   * Idle means empty AND unfocused, not just empty. Shrinking a focused box
   * because the last character was deleted would move the caret out from
   * under someone mid-edit.
   */
  compactWhenIdle?: boolean
  /** Fires on focus and blur, so the surrounding bar can shrink with the box. */
  onFocusChange?: (focused: boolean) => void
}) {
  const ref = useRef<HTMLTextAreaElement>(null)
  const [focused, setFocused] = useState(false)
  const idle = compactWhenIdle && !focused && !value

  /**
   * Resize to fit, bounded — without ever asking the box how tall an empty box is.
   *
   * ── WHAT WENT WRONG, MEASURED IN PRODUCTION ──────────────────────────────
   *
   * The previous version cleared the height to `auto` and then measured
   * `scrollHeight`, on the stated theory that the reset is what lets the box
   * shrink again. On the chat-book reader, on a desktop Chrome, it did not:
   *
   *   { height: 201.33, scrollHeight: 200, rows: 1, inlineHeight: "201.333px",
   *     lineHeight: "20px", fontSize: "14px", minHeight: "auto" }
   *
   * An EMPTY one-row box, reporting a `scrollHeight` of exactly `20 × maxRows`
   * — its own clamp. `scrollHeight` is `max(content, clientHeight)`, so once
   * the element has been assigned a tall height it reports that height, the
   * next measurement "confirms" it, and the box is latched at ten rows for the
   * rest of the session. That is exactly the never-shrinks bug the old comment
   * named, still happening with the reset in place, which is the part worth
   * keeping: `height = 'auto'` is a request, and the measurement that follows
   * it cannot tell you whether it was honoured.
   *
   * The earlier note here about a "390px probe reporting scrollHeight >
   * clientHeight on a box with nothing in it" was the same latch seen from the
   * other side and read as a border-rounding problem. The border arithmetic
   * below is still right and still needed; it was never the whole story.
   *
   * ── THE FIX: COMPUTE THE FLOOR, MEASURE ONLY THE OVERFLOW ────────────────
   *
   * One line of text is `lineHeight + padding + border`. That is arithmetic we
   * already have every term for, so an empty box is SET, never measured — no
   * measurement means nothing to latch. For a non-empty box the height is
   * still measured, but from the one-line floor rather than from `auto`: an
   * explicit small pixel height is a value the browser must lay out, so the
   * reading that follows is of the content and not of the previous height.
   */
  const resize = useCallback(() => {
    const el = ref.current
    if (!el) return

    const cs = getComputedStyle(el)
    const line = parseFloat(cs.lineHeight) || 20
    /*
     * The border, added back, and it is a real bug rather than a rounding
     * nicety. Tailwind's preflight sets `box-sizing: border-box`, so an
     * assigned `height` has to COVER the border — but `scrollHeight` excludes
     * it. Assigning scrollHeight straight across left the content box short of
     * what it was measured to need, at every size, and one line of text sat
     * clipped in all three chat surfaces — which reads as a slightly wrong
     * font rather than as a bug, which is why it survived.
     *
     * It is a fraction rather than 2 on a scaled display: this box measured
     * 0.667px per side, so rounding to an integer would reintroduce the clip.
     */
    const border = (parseFloat(cs.borderTopWidth) || 0) + (parseFloat(cs.borderBottomWidth) || 0)
    const padding = (parseFloat(cs.paddingTop) || 0) + (parseFloat(cs.paddingBottom) || 0)
    // Both totals are border-box, because that is what an assigned height means.
    const oneLine = line + padding + border
    const max = line * maxRows + border

    // An empty box is one line. There is nothing to discover, so nothing is
    // asked — this is the path that was returning ten rows.
    if (!el.value) {
      el.style.height = `${oneLine}px`
      el.style.overflowY = 'hidden'
      return
    }

    // Floor first, then measure from it. `scrollHeight` can only report a
    // height at least as tall as the box it is read from, so the box has to be
    // short before the question is worth asking.
    el.style.height = `${oneLine}px`
    const needed = el.scrollHeight + border
    el.style.height = `${Math.min(Math.max(needed, oneLine), max)}px`
    el.style.overflowY = needed > max ? 'auto' : 'hidden'
  }, [maxRows])

  // `idle` is a dependency because it changes the padding, and padding is in
  // `scrollHeight` — without it the box keeps its composing height after a
  // blur and the shrink silently does nothing.
  useEffect(resize, [value, idle, resize])

  const submit = () => {
    if (sending || disabled || !value.trim()) return
    onSend()
  }

  return (
    <form
      onSubmit={e => { e.preventDefault(); submit() }}
      className="flex items-end gap-2"
    >
      <textarea
        ref={ref}
        value={value}
        onChange={e => onChange(e.target.value)}
        onKeyDown={e => {
          /* `nativeEvent.isComposing` rather than a keyCode check: an IME
             candidate is accepted with Enter and that Enter must not send. */
          if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
            e.preventDefault()
            submit()
          }
        }}
        onFocus={() => { setFocused(true); onFocusChange?.(true) }}
        onBlur={() => { setFocused(false); onFocusChange?.(false) }}
        rows={1}
        disabled={disabled}
        autoFocus={autoFocus}
        placeholder={placeholder}
        aria-label={placeholder}
        className={`flex-1 resize-none text-sm border border-gray-200 dark:border-gray-600 rounded-lg px-3 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 disabled:opacity-60 ${idle ? 'py-1' : 'py-2'}`}
      />
      <button
        type="submit"
        disabled={sending || disabled || !value.trim()}
        title="Enter to send · Shift+Enter for a new line"
        /* The button shrinks with the box or the row grows to the button's
           height and the whole point is lost. `items-end` on the form keeps
           them aligned on the baseline that matters while composing. */
        className={`flex-shrink-0 px-4 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 disabled:opacity-40 text-sm flex items-center gap-1 ${idle ? 'py-1' : 'py-2'}`}
      >
        {sending
          ? <Loader2 size={14} className="animate-spin" />
          : (sendLabel ?? <Send size={14} />)}
      </button>
    </form>
  )
}
