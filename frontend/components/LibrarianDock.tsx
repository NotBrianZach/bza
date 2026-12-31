'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { usePathname } from 'next/navigation'
import { BookOpen, Loader2, Send, Square, X } from 'lucide-react'
import PersonaAvatar, { type AvatarState } from './PersonaAvatar'
import AddProposal, { proposalKey, type Proposal } from './librarian/AddProposal'
import LibrarianOffers from './librarian/LibrarianOffers'
import LibrarianProse from './librarian/LibrarianProse'
import type { Offer } from '@/lib/librarian/offers'
import { getModelChoice, getPersonaInfo, getPersonaPrompt } from '@/lib/persona'
import { pageContext } from '@/lib/librarian/page'
import { askLibrarian, LibrarianCancelled } from '@/lib/librarian/stream'
import { spoken } from '@/lib/librarian/spoken'
import { useKept } from '@/lib/useKept'
import ScopePicker, { useLibrarianScope } from './librarian/ScopePicker'
import { supabase } from '@/lib/supabase'
import { getLocalBooks } from '@/lib/localStorage'

/**
 * The librarian, following you around.
 *
 * ── What this changes, which is less than it looks ───────────────────────
 *
 * Nearly all of this existed already: the persona, its eight faces and the
 * custom-image upload (`PersonaAvatar`), the settings that choose it
 * (`AiPersonaSection`), the chat itself (`/api/library-chat`) and the context
 * discipline behind it (`lib/librarian/context.ts`). What did not exist was a
 * way to reach any of it from anywhere but one tab of one drawer on the home
 * page. So on /play, /suggest, /learn or a book, there was nothing to talk to.
 *
 * This is that missing piece and deliberately nothing else: a button in the
 * corner of every page, and the same chat behind it.
 *
 * ── It knows WHERE you are, and says what it cannot see ──────────────────
 *
 * The pathname goes to the route, which resolves it through
 * `lib/librarian/page.ts` into both the sections to load and — the part that
 * matters — a written statement of what is NOT loaded. A model told "they are
 * looking at a connection game" and given no chain will discuss the chain
 * anyway, fluently, naming songs that were never played. The engines under this
 * app all refuse to fabricate; the chat layer is where that discipline is
 * easiest to lose and the only layer anybody reads.
 *
 * The client sends the PATH and never a description. A path is a fact. A
 * description would be a claim, and claims are the server's to make.
 *
 * ── Signed out it renders nothing ────────────────────────────────────────
 *
 * The chat needs a library to be about. Same reasoning as the suggested-feed
 * strip: advertising a thing that answers 401 is worse than not advertising it.
 */

/**
 * `additions` hangs off the assistant turn that made them, not off the panel.
 *
 * So the buttons stay with the sentence that explains them. A single list on
 * the panel would, three messages later, be offering a text in answer to a
 * question nobody can still see — and each card keeps its own added/failed
 * state, which only makes sense next to the turn it belongs to.
 */
/**
 * `status` and `pending` are the turn-in-progress half of the same message.
 *
 * The assistant's bubble is pushed as soon as the question is sent, EMPTY, and
 * then filled. It is not a second kind of thing on the screen and deliberately
 * not a separate "thinking" row below the list: the proposal cards arrive
 * before the prose does, and a card that appeared in a temporary row and then
 * moved into a message would be a NEW React element with fresh state — so a
 * reader who pressed "Add to library" during the wait would watch it revert to
 * an unpressed button the moment the answer landed, and quite reasonably press
 * it again. One message, filled in place, keeps every card mounted exactly
 * once for the whole turn.
 */
interface Msg {
  role: 'user' | 'assistant'
  content: string
  additions?: Proposal[]
  offers?: Offer[]
  /** What the librarian is doing right now. Cleared when the turn ends. */
  status?: string
  /** True while this turn is still running. */
  pending?: boolean
}

/** Where the dock keeps its open/closed state, so it survives a navigation. */
const OPEN_KEY = 'bza-librarian-open'

/**
 * "Does this page already have a librarian? Then you take it."
 *
 * ── The problem this solves ──────────────────────────────────────────────
 *
 * The home page mounts `MetaDrawer`, whose `chat` tab is this same librarian —
 * same route, same persona, same context. So on `/` there were two of them, a
 * centimetre apart, which is the exact arrangement this component suppresses
 * itself on `/books/` to avoid. The reader got a scope switch; the home page
 * needed the opposite move, because the better chat was already there.
 *
 * ── Why an event and not a pathname ──────────────────────────────────────
 *
 * The honest answer to "which pages have their own librarian" is "the ones that
 * mount a component that says so", and a hardcoded list in this file is a copy
 * of that fact that goes stale silently — the drawer moves, the list does not,
 * and the corner button opens a second chat again with nothing to notice it.
 *
 * `cancelable` is what makes this safe rather than clever. `dispatchEvent`
 * returns false only if a listener called `preventDefault`, so "somebody took
 * it" is the DOM's own answer and not a convention. Nothing listening — any
 * other page, or the home page before it has mounted — returns true and the
 * dock opens its own panel exactly as before. There is no arrangement in which
 * the button does nothing.
 */
const HANDOFF_EVENT = 'bza:open-librarian'

/** True when some page took the request, so this dock should stay shut. */
function handoff(): boolean {
  if (typeof window === 'undefined') return false
  return !window.dispatchEvent(new CustomEvent(HANDOFF_EVENT, { cancelable: true }))
}

/**
 * A face when there is one, an icon when there is not.
 *
 * ── The bug this fixes ───────────────────────────────────────────────────
 *
 * `PersonaAvatar` opens with `if (!persona) return null`, and the closed dock's
 * only child was that avatar. So for anybody who had never chosen a persona in
 * settings — the default — the button rendered no content and collapsed to its
 * own `p-1.5`: a blank **12×12 pixel** dot in the corner of every page.
 * Measured at exactly that in a browser against production, which is how it was
 * finally caught.
 *
 * It is the worst shape a bug can take. Nothing errors, the element is in the
 * DOM, a click on the right twelve pixels works perfectly, and automated checks
 * that assert presence rather than size all pass. It simply cannot be seen, so
 * the feature reads as never shipped.
 *
 * Fixed here rather than by giving `PersonaAvatar` a fallback, because other
 * callers already compensate for the null — `PageSidebar`'s empty state draws
 * its own `MessageCircle` when there is no persona prompt — and a fallback
 * inside the avatar would render two icons there.
 */
function DockFace({ state, size }: { state: AvatarState; size: 'sm' | 'md' }) {
  if (getPersonaInfo()) return <PersonaAvatar state={state} size={size} inline />
  return (
    <BookOpen
      size={size === 'md' ? 24 : 16}
      className={`text-gray-600 dark:text-gray-300 ${state === 'thinking' ? 'animate-pulse' : ''}`}
    />
  )
}

export default function LibrarianDock() {
  const pathname = usePathname() || '/'
  const { scope, setScope } = useLibrarianScope()
  const [signedIn, setSignedIn] = useState<boolean | null>(null)
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState<Msg[]>([])
  const [input, setInput] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const endRef = useRef<HTMLDivElement | null>(null)
  /**
   * Whether the closed button is tucked away because the reader is scrolling
   * down. See the effect below for why this is computed on every viewport and
   * only *expressed* on small ones.
   */
  const [tucked, setTucked] = useState(false)
  const lastY = useRef(0)
  /**
   * The turn in flight, so it can be stopped.
   *
   * A ref and not state: nothing renders from it (the Stop button keys off
   * `busy`), and a re-render per keystroke for a value only the stop handler
   * reads would be the wrong shape.
   */
  const inFlight = useRef<AbortController | null>(null)

  /**
   * ── THE DOCK GETS OUT OF THE WAY ON A PHONE ──────────────────────────────
   *
   * The closed button is 40px of fixed furniture in a corner of every page.
   * That is cheap on a laptop and expensive on a phone, where the corner it
   * sits in is also where the page's own content reaches the bottom of a 390px
   * screen — so it overlapped controls on exactly the pages it was added to
   * serve. Bottom-LEFT was already chosen to avoid the corner this app puts
   * things in; the problem left is that on a phone there is no spare corner.
   *
   * So it tucks while you scroll down and comes back when you scroll up or
   * reach the top. The rule is "is the reader moving away from where they
   * were", which is the same signal a hiding app bar uses, and it means the
   * button is present whenever somebody has stopped to look at something and
   * absent while they are travelling past it.
   *
   * WHY THE STATE IS COMPUTED EVERYWHERE AND APPLIED ONLY UNDER `sm`: the
   * alternative is `matchMedia` here and a second source of truth for the
   * breakpoint, which then disagrees with Tailwind's `sm` the first time
   * either moves. The classes carry `max-sm:`, so on a laptop this state
   * changes and nothing reads it — desktop behaviour is unchanged by
   * construction rather than by a condition somebody has to maintain.
   *
   * NEVER TUCKS WHILE OPEN. A panel that slid away mid-sentence because the
   * message list scrolled would be a worse bug than the one this fixes.
   */
  useEffect(() => {
    if (open) { setTucked(false); return }
    lastY.current = window.scrollY
    const onScroll = () => {
      const y = window.scrollY
      const dy = y - lastY.current
      // A threshold rather than a sign test: without it, the one-pixel jitter
      // that momentum scrolling produces at rest flickers the button.
      if (Math.abs(dy) < 8) return
      lastY.current = y
      // Near the top it is always shown, so "scroll up to get it back" has a
      // terminus that does not depend on catching a gesture.
      setTucked(y > 96 && dy > 0)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [open])

  useEffect(() => {
    let cancelled = false
    /**
     * Set once an auth event has spoken, so the mount-time check below cannot
     * land late and overwrite newer news with older.
     */
    let heard = false

    /**
     * The layout that renders this survives client-side navigation, so a
     * single check on mount goes stale in both directions: /play mints an
     * anonymous session after this has already read "nobody", and the home page
     * signs that session out again after this has read "somebody".
     *
     * SIGNED_OUT is re-checked rather than believed, because token-refresh
     * races can emit it for a session that is still good (app/page.tsx ignores
     * the event for that reason). The re-check is deferred: the callback runs
     * while supabase-js holds its auth lock, and awaiting another auth call
     * inside it can deadlock.
     */
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      // The stored session, unverified. `getUser` below asks the server.
      if (event === 'INITIAL_SESSION') return
      heard = true
      if (event !== 'SIGNED_OUT') { setSignedIn(!!session?.user); return }
      setTimeout(() => {
        if (cancelled) return
        supabase.auth.getSession()
          .then(({ data }) => { if (!cancelled) setSignedIn(!!data.session?.user) })
          .catch(() => { if (!cancelled) setSignedIn(false) })
      }, 0)
    })

    supabase.auth.getUser()
      .then(({ data }) => { if (!cancelled && !heard) setSignedIn(!!data.user) })
      .catch(() => { if (!cancelled && !heard) setSignedIn(false) })
    /**
     * A remembered-open dock offers the handoff too, or arriving at a page
     * that owns the librarian would restore the duplicate this avoids.
     *
     * The listener is already attached by the time this runs: the page is a
     * child of the layout that renders this, and React runs child effects
     * first. If that ever stops holding, the handoff simply declines and the
     * dock opens its own panel — the behaviour from before any of this, not a
     * new failure.
     */
    try {
      if (localStorage.getItem(OPEN_KEY) === '1') setOpen(!handoff())
    } catch {}
    return () => { cancelled = true; subscription.unsubscribe() }
  }, [])

  useEffect(() => {
    try { localStorage.setItem(OPEN_KEY, open ? '1' : '0') } catch {}
  }, [open])

  // Pinned to the newest message, which is where a chat is read from.
  useEffect(() => {
    if (open) endRef.current?.scrollIntoView({ block: 'end' })
  }, [messages, open])

  /**
   * The reader's own panel owns the reading pages.
   *
   * Hidden inside a book rather than shown and made to explain itself: the
   * reader already has a chat with the page text in front of it, and a second
   * floating one that can see none of it would be the worse of two assistants
   * sitting a centimetre apart. `pageContext` says the same thing in words for
   * anyone who gets there another way.
   *
   * That used to leave a hole where this button would have been: inside a book
   * there was no way to reach the librarian at all. It is now a redirect rather
   * than an absence — the reader's chat tab carries the librarian on the fifth
   * position of its scope switch, with the whole book list, the feed and the
   * practice state behind it. See `Scope` in components/PageSidebar.tsx, and
   * the `reader` surface in lib/librarian/page.ts for the sentence that keeps
   * the two from pointing at each other in a circle.
   */
  const suppressed = pathname.startsWith('/books/')

  const { keep } = useKept()
  const send = useCallback(async (ask?: string) => {
    const text = (ask ?? input).trim()
    if (!text || busy) return
    const next: Msg[] = [...messages, { role: 'user', content: text }]
    /*
     * The reply's own slot, claimed before the request is made.
     *
     * Every update below addresses this index rather than appending, which is
     * what lets a status line, then a card, then the prose all land in one
     * bubble without anything being unmounted in between. `next.length` is its
     * index because `next` is the list as it stands with the question on the
     * end — nothing else can be inserted meanwhile, since `busy` gates `send`.
     */
    const replyAt = next.length
    setMessages([...next, { role: 'assistant', content: '', pending: true, status: 'Thinking…' }])
    // A card's question leaves whatever was half-typed alone.
    if (ask === undefined) setInput('')
    setError('')
    setBusy(true)

    /** Change this turn's reply, wherever it has got to. */
    const patchReply = (patch: Partial<Msg>) =>
      setMessages(m => m.map((msg, i) => (i === replyAt ? { ...msg, ...patch } : msg)))

    const controller = new AbortController()
    inFlight.current = controller

    try {
      const choice = getModelChoice('libraryChat')
      const answer = await askLibrarian(
        {
          messages: next,
          /*
           * The dock fetches no library over the network, and that is not an
           * oversight to fix later: the home drawer passes one because it has
           * already loaded the library to render it. Making every page fetch
           * the whole library so a closed button could be opened would be a
           * read per page view for a feature most of them never use. The
           * route's own context — feed, practice — is loaded server-side from
           * the user id, which is the part that matters most anyway.
           *
           * THE LOCAL SHELF IS EXEMPT FROM THAT ARGUMENT, because the argument
           * is about a network read and this is a `localStorage.getItem`. A
           * reader with no account has a library all the same — `FeedBrowser`
           * writes to `saveLocalBook` instead of uploading — and those books
           * are rows nowhere, so the server-side shelf load finds nothing and
           * the librarian states an empty library as fact. Sending them costs
           * one synchronous read, taken when a message is sent rather than on
           * mount, so a dock nobody opens still costs nothing.
           *
           * Read here rather than in state so a book added during this page's
           * life is included without the dock subscribing to anything.
           */
          books: getLocalBooks().map(b => ({
            id: b.id,
            title: b.title,
            summary: b.summary ?? undefined,
            content_type: b.content_type ?? undefined,
          })),
          concepts: [],
          personaPrompt: getPersonaPrompt(),
          model: choice.model,
          provider: choice.provider,
          contextScope: scope,
          gameId: pathname === '/play' ? new URLSearchParams(window.location.search).get('game') ?? undefined : undefined,
          pathname,
          // Stated rather than left to the route's default, because the two
          // surfaces now get different blind notices for the same path and a
          // silent default is the wrong place for that distinction to live.
          surface: 'dock',
          // This dock renders the proposal cards, so the librarian may offer
          // an addition from here. See the `canAdd` note on the route: the
          // capability is claimed by the surface that has the button, because
          // a tool offered to a surface without one produces "I've added it"
          // and nothing added.
          canAdd: true,
          canOffer: true,
        },
        {
          onStatus: status => patchReply({ status }),
          /*
           * Appended rather than replaced, and deduped on the url, because the
           * `done` event carries the full list as well. The two agree by
           * construction on the server, so this is belt-and-braces — but the
           * cost of being wrong is a card drawn twice with two "Add" buttons
           * for one text, and that is a cost paid by the reader.
           */
          onProposal: proposal => setMessages(m => m.map((msg, i) => {
            if (i !== replyAt) return msg
            const have = msg.additions ?? []
            return have.some(a => proposalKey(a) === proposalKey(proposal))
              ? msg
              : { ...msg, additions: [...have, proposal] }
          })),
          signal: controller.signal,
        },
      )
      const said = answer.content.trim()
      keep({ type: 'chat', title: text }, [{ who: 'reader', text }, { who: 'other', text: spoken(answer) }])
      const additions: Proposal[] | undefined = answer.additions.length ? answer.additions : undefined
      patchReply({
        // A turn that put a text forward and said nothing is legitimate — the
        // card carries its own title and reason. A turn with neither is not,
        // and says so rather than rendering an empty bubble.
        content: said || (additions || answer.offers.length ? '' : 'No answer came back.'),
        additions,
        offers: answer.offers,
        status: undefined,
        pending: false,
      })
    } catch (e) {
      /*
       * A turn the reader stopped is not an error and says so by saying
       * nothing. Any cards it had already put forward are KEPT — they were
       * real offers, the librarian had committed to them, and withdrawing
       * them because the prose never arrived would throw away the only part
       * of the turn that was finished.
       */
      if (e instanceof LibrarianCancelled) {
        patchReply({ status: undefined, pending: false, content: '' })
        setMessages(m => m.filter((msg, i) =>
          i !== replyAt || !!msg.additions?.length))
      } else {
        setError(e instanceof Error ? e.message : 'That did not go through. Try again.')
        // The empty reply goes with it. Leaving a blank bubble above the error
        // would read as the librarian having answered with nothing.
        setMessages(m => m.filter((_, i) => i !== replyAt))
      }
    } finally {
      if (inFlight.current === controller) inFlight.current = null
      setBusy(false)
    }
  }, [input, busy, messages, pathname, keep])

  /** Stop the turn in flight. See the `signal` note in lib/librarian/stream.ts. */
  const stop = useCallback(() => {
    inFlight.current?.abort()
  }, [])

  if (!signedIn || suppressed) return null

  const persona = getPersonaInfo()
  const here = pageContext(pathname)
  const state: AvatarState = busy ? 'thinking' : 'idle'

  if (!open) {
    return (
      <button
        // Offer the page the request first; open here only if it declines.
        onClick={() => { if (!handoff()) setOpen(true) }}
        title={`Ask ${persona?.name ?? 'the librarian'} about ${here.label}`}
        aria-label={`Open ${persona?.name ?? 'the librarian'}`}
        /* Bottom-left, because bottom-right is where this app already puts
           things and a dock that covered them would be a tax on every page to
           pay for one feature. `pb-safe` via the inset keeps it off the iOS
           home indicator. */
        /* `min-w`/`min-h` and `grid place-items-center` rather than padding
           alone: the padding-only version was what let the button collapse to
           12px when its child rendered nothing, so the floor is now stated
           instead of being a side effect of what happens to be inside. 40px is
           a tap target rather than a dot. */
        /* `transition-all` rather than `transition-transform`, because the tuck
           animates opacity as well and a half-faded button that still moves
           reads as a glitch.

           `max-sm:pointer-events-none` and NOT a `tabIndex` flip: the hiding is
           a breakpoint's business, and JS that tried to match it would be the
           second source of truth this deliberately avoids. The cost is that a
           tucked button is still keyboard-reachable on a phone, which is a far
           smaller problem than a desktop regression. */
        className={`fixed bottom-4 left-4 z-40 grid place-items-center min-w-[40px] min-h-[40px] rounded-full shadow-lg ring-1 ring-black/5 dark:ring-white/10 bg-white dark:bg-gray-800 p-1.5 hover:scale-105 transition-all duration-200 ${
          tucked ? 'max-sm:translate-y-20 max-sm:opacity-0 max-sm:pointer-events-none' : ''
        }`}
        style={{ marginBottom: 'env(safe-area-inset-bottom)' }}
      >
        <DockFace state="idle" size="md" />
      </button>
    )
  }

  return (
    <>
      {/* ── A BACKDROP, UNDER sm ONLY ──────────────────────────────────────
          The open panel is `min(22rem, 100vw-2rem)` wide by up to 70vh, which
          on a 390px phone is most of the screen while still being painted and
          positioned as a floating card. So it read as a thing stuck ON the page
          rather than a thing in front of it: there was no obvious way out
          except finding the small × , and a tap anywhere else went to whatever
          control happened to be underneath.

          Making it modal is the honest description of what it already was. The
          backdrop gives it the dismissal gesture every sheet has, and the
          `sm:hidden` keeps the laptop behaviour exactly as it was — where a
          22rem card beside the page genuinely is non-modal and a backdrop
          would be a regression. */}
      <div
        className="sm:hidden fixed inset-0 z-30 bg-black/30"
        onClick={() => setOpen(false)}
        aria-hidden="true"
      />
    <div
      /* Two layouts, one component. Under `sm` it is a bottom sheet: full
         width, flush to the bottom edge, square at the bottom and rounded at
         the top, which is the shape that says "drag me down" even before it
         can be dragged. At `sm` and up every one of those is overridden back to
         the floating card. */
      className="fixed z-40 flex flex-col bg-white dark:bg-gray-800 shadow-2xl border border-gray-200 dark:border-gray-700
                 inset-x-0 bottom-0 rounded-t-2xl rounded-b-none border-b-0
                 sm:inset-x-auto sm:bottom-4 sm:left-4 sm:w-[min(22rem,calc(100vw-2rem))] sm:rounded-2xl sm:border-b"
      style={{ paddingBottom: 'env(safe-area-inset-bottom)', maxHeight: 'min(28rem, 70vh)' }}
      role="dialog"
      aria-modal="true"
    >
      {/* The grab handle. Decorative — there is no drag-to-dismiss behind it —
          so it is `aria-hidden` and the backdrop and × are the real exits. It
          is here because the shape is what tells somebody a sheet can be got
          rid of, and a sheet that looks permanent is the thing being fixed. */}
      <div className="sm:hidden pt-2 pb-1 grid place-items-center" aria-hidden="true">
        <div className="h-1 w-10 rounded-full bg-gray-300 dark:bg-gray-600" />
      </div>
      <div className="flex items-center gap-2 px-3 py-2 border-b border-gray-100 dark:border-gray-700">
        <DockFace state={state} size="sm" />
        <div className="min-w-0">
          <p className="text-xs font-semibold text-gray-700 dark:text-gray-200 truncate">
            {persona?.name ?? 'Librarian'}
          </p>
          {/* Where it thinks it is, shown rather than left implicit. If this
              says the wrong place the answers will be wrong too, and a user who
              can see the mismatch can discount them. */}
          <p className="text-[10px] text-gray-400 dark:text-gray-500 truncate">on {here.label}</p>
        </div>
        <button
          onClick={() => setOpen(false)}
          aria-label="Close"
          className="ml-auto p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors"
        >
          <X size={14} />
        </button>
      </div>

      <div className="border-b border-gray-100 px-3 py-1.5 dark:border-gray-700">
        <ScopePicker scope={scope} onChange={setScope} disabled={busy} />
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-2 space-y-2">
        {messages.length === 0 && (
          <p className="text-[11px] text-gray-400 dark:text-gray-500 leading-relaxed">
            Ask about {here.label}, your library, your feed or your practice — or ask it to find
            something new, and it will search and offer to add it.
            {/* The limitation stated to the person as well as to the model. The
                prompt stops it inventing; this stops them asking a question it
                is going to have to refuse. */}
            {here.blind && ' It can see where you are but not what is on the page here.'}
          </p>
        )}
        {messages.map((m, i) => (
          <div key={i} className={m.role === 'user' ? 'text-right' : 'flex items-start gap-1.5'}>
            {m.role === 'assistant' && <DockFace state={m.pending ? 'thinking' : 'idle'} size="sm" />}
            {/* The bubble and its proposals in one column, so the cards sit
                under the sentence rather than beside the avatar. */}
            <div className={m.role === 'user' ? '' : 'min-w-0 flex-1'}>
              {m.content && (
                <div className={`inline-block max-w-full text-xs leading-relaxed rounded-xl px-2.5 py-1.5 ${
                  m.role === 'user'
                    ? 'whitespace-pre-wrap bg-gray-900 text-white dark:bg-gray-100 dark:text-gray-900 text-left'
                    : 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-200'
                }`}>
                  {m.role === 'assistant' ? <LibrarianProse>{m.content}</LibrarianProse> : m.content}
                </div>
              )}
              {/* ── WHAT IT IS DOING, IN THE REPLY'S OWN BUBBLE ───────────
                  A turn that searches runs for the better part of a minute,
                  and the spinner that used to cover it said only that
                  something was happening. The sentence comes from the server
                  as the step begins, so it is a report rather than a guess —
                  including the search QUERY, which is the one thing a reader
                  might want to interrupt. `aria-live` because somebody not
                  watching the corner of the screen should still be told. */}
              {m.pending && (
                <p
                  className="inline-flex items-center gap-1.5 text-[11px] text-gray-500 dark:text-gray-400 rounded-xl bg-gray-100 dark:bg-gray-700 px-2.5 py-1.5"
                  aria-live="polite"
                >
                  <Loader2 size={11} className="animate-spin flex-shrink-0" />
                  <span className="min-w-0 break-words">{m.status || 'Thinking…'}</span>
                </p>
              )}
              {m.additions?.map(a => (
                <AddProposal key={proposalKey(a)} proposal={a} compact onAsk={text => void send(text)} />
              ))}
              <LibrarianOffers offers={m.offers} />
            </div>
          </div>
        ))}
        {error && <p className="text-[11px] text-amber-600 dark:text-amber-400">{error}</p>}
        <div ref={endRef} />
      </div>

      <div className="flex items-center gap-1.5 px-2 py-2 border-t border-gray-100 dark:border-gray-700">
        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); void send() } }}
          placeholder={`Ask about ${here.label}…`}
          className="flex-1 min-w-0 text-xs bg-transparent px-1.5 py-1 text-gray-700 dark:text-gray-200 placeholder-gray-400 focus:outline-none"
        />
        {/* ── SEND BECOMES STOP ────────────────────────────────────────
            One control in one place, because the thing a reader wants while
            a turn is running is the thing that was under their cursor a
            moment ago — and because a Send button that is merely disabled
            for the better part of a minute says "wait" when the honest
            answer is "you can stop this". Stopping closes the connection,
            which the route reads between rounds, so it also stops the
            second twenty-second search being paid for. */}
        {busy ? (
          <button
            onClick={stop}
            aria-label="Stop"
            title="Stop"
            className="p-1.5 rounded-full text-gray-500 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-100 transition-colors"
          >
            <Square size={13} fill="currentColor" />
          </button>
        ) : (
          <button
            onClick={() => void send()}
            disabled={!input.trim()}
            aria-label="Send"
            className="p-1.5 rounded-full text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 disabled:opacity-30 transition-colors"
          >
            <Send size={13} />
          </button>
        )}
      </div>
    </div>
    </>
  )
}
