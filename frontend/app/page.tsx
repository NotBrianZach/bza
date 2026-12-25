'use client'

import { useEffect, useRef, useState } from 'react'
import { timeAgo } from '@/lib/timeAgo'
import { useRouter } from 'next/navigation'
import { Book } from '@/types'
import { supabase } from '@/lib/supabase'
import { authedFetch } from '@/lib/authedFetch'
import { chipForType, labelForType } from '@/lib/contentTypes'
import { track } from '@/lib/analytics'
import { booksQueries } from '@/lib/queries'
import { getLocalBooks, deleteLocalBook, getStorageUsage } from '@/lib/localStorage'
import { onBookAdded } from '@/lib/libraryEvents'
import BookCard from '@/components/BookCard'
import Link from 'next/link'
import { Plus, BookOpen, Image as ImageIcon, HardDrive, CreditCard, Search, GraduationCap, Clock, SlidersHorizontal, Eye, EyeOff, ChevronUp, ChevronDown, Trash2, Calculator, Download, Settings, Menu, LayoutGrid, List, Loader2, Shuffle, Sigma, ArrowRight } from 'lucide-react'
import { billingQueries, quizQueries, settingsQueries, UserPrefs } from '@/lib/queries'
import { bookmarksQueries } from '@/lib/queries/bookmarks'
import type { PageBookmark } from '@/lib/queries/types'
import { ThemeToggle } from '@/components/ThemeProvider'
import ClassicLibrary from '@/components/ClassicLibrary'
import MetaDrawer from '@/components/MetaDrawer'
import ReadingStreaks from '@/components/ReadingStreaks'
import DiveBackIn from '@/components/DiveBackIn'
import HomeFeedSection from '@/components/HomeFeedSection'
import ConnectionGamesSection from '@/components/connection/ConnectionGamesSection'
import HostedGamesRow from '@/components/games/HostedGamesRow'
import ConnectSection from '@/components/connect/ConnectSection'
import MathPracticeSection from '@/components/concepts/MathPracticeSection'
import SuggestedFeedSection from '@/components/suggest/SuggestedFeedSection'
import { getPinnedFeeds, savePinnedFeeds, PinnedFeed } from '@/lib/pinnedFeeds'
import { AUTO_COVER_KEY } from '@/lib/queries/images'

type SectionId = 'streaks' | 'revisit' | 'diveback' | 'games' | 'hostedgames' | 'practice' | 'books' | 'feeds' | 'suggested' | 'classics' | 'meet'

/**
 * Read, Play, Learn — the three things this app does.
 *
 * The bands exist because the flat section list buried two of them. Five of the
 * seven sections are reading, so Play (one strip) and Learn (one strip) read as
 * afterthoughts between library shelves, and /learn had no entry point at all
 * until yesterday.
 *
 * Order is fixed rather than user-reorderable. Sections still move and hide
 * freely WITHIN a band — the arrows operate on the flat list and the bands
 * partition it, so a section's position inside its own band is whatever the user
 * chose. Letting the bands themselves reorder would mean a second ordering
 * concept for three items, and the Customize panel already labels which band
 * each section belongs to, which is the part that was actually confusing.
 */
type GroupId = 'read' | 'play' | 'learn' | 'connect'
const GROUPS: {
  id: GroupId
  label: string
  blurb: string
  /**
   * Shown when the band is open. Only real destinations.
   *
   * This used to say there was "no honest way to deep-link /learn's review or
   * concepts tab" because the tab lives in local state. That was already false
   * when written: /learn reads `?tab=` on mount — it has to, because the
   * concept trail on a /play card links straight to a node — so a deep link is
   * exactly as honest as the tab it names. The parts of /learn still NOT
   * linkable are the ones nothing reads a parameter for, and the test is
   * whether the page honours it rather than whether the state is local.
   */
  links: { label: string; href: string }[]
  /** What an open band says when it has nothing to show. */
  empty: string
}[] = [
  {
    id: 'read', label: 'Read',
    blurb: 'your library, your feeds, and whatever is due to revisit',
    // No "Library" link: the library is this page, and the band renders it
    // directly below. It used to point at /dashboard, which held an earlier,
    // smaller version of what is here now.
    // "Add a book" is no longer here. It is a BUTTON in the band body, beside
    // the librarian's version of the same action — see the block that renders
    // them. Leaving it in this row as well would be the same destination
    // offered twice, a few centimetres apart.
    links: [
      { label: 'Reader settings', href: '/settings' },
    ],
    empty: 'Nothing here yet — add a book to get started.',
  },
  {
    id: 'play', label: 'Play',
    /*
     * Was "answer a song with a painting, a painting with a passage".
     *
     * That line described the connection engine, and when the engine was the
     * only thing in the band it was the right line — it named the single most
     * surprising thing a reader could do here. The band holds two kinds of
     * game now: the engine, and the standalone games under it that open on a
     * scene of their own and share nothing with the engine but a band. A
     * blurb naming only the first says the second is not here.
     *
     * So it names the two things you come to a game for rather than the one
     * mechanic — explore (the engine, where nobody is keeping score) or
     * practise (the standalone games, which do). The lost specificity is not
     * lost: the engine's own section still opens on an example chain, which
     * SHOWS the song-and-painting move instead of claiming it.
     */
    blurb: 'games to explore or practice',
    // "Browse games", not "Play games". Starting one is now something this
    // page does — the strip below carries every game that opens on a scene of
    // its own — so a link promising play would be promising what the reader
    // already has in front of them. What /play has and this does not is the
    // rest of it: every game in the registry, games in progress, retired ones,
    // the trash. That is browsing, and the label should say which of the two
    // things the click is for.
    //
    // No count here on purpose. This said "the six variants" and the registry
    // holds nine (GAME_LIST in lib/connection/games.ts), with four more in
    // RETIRED_GAMES — the number has moved twice and a comment is the last
    // place to learn that from. "Every game in the registry" cannot go stale.
    links: [{ label: 'Browse games', href: '/play' }],
    empty: 'No games in progress.',
  },
  {
    id: 'learn', label: 'Learn',
    /*
     * Was "work problems and have the answer checked, not string-compared".
     *
     * Every other blurb in this list says what the band GIVES you. That one
     * spent its only line on what the band is not, and on a distinction that
     * means nothing until you already know what a naive checker does — the
     * reader it was written for is the one who would never have suspected
     * string comparison in the first place.
     *
     * The capability is real and worth keeping; it is just not what a
     * one-line band blurb is for. It survives where it can be SHOWN instead
     * of claimed: MathPracticeSection names the 3/2-and-1.5 case, and the
     * verifier itself states its method on every ruling.
     */
    blurb: 'navigate through topics by working problems',
    links: [
      { label: 'Practice', href: '/learn' },
      /*
       * Second, ahead of Flashcards, because it is the gentlest way in.
       *
       * Practice sets a problem and rules on the answer; Tutor asks about a
       * derivation and rules on nothing. For someone who does not yet know
       * what they can do, being asked is a smaller step than being tested, so
       * it belongs beside Practice rather than at the end of the row.
       *
       * No `&concept=`, deliberately. The tutor tab treats a named concept as
       * "offer me its derivations" and shows a list; with nothing named it
       * opens straight onto a question chosen from the learner's frontier,
       * which is what this label promises.
       */
      { label: 'Tutor', href: '/learn?tab=tutor' },
      { label: 'Flashcards', href: '/quiz' },
      /*
       * `scope=atlas`, not a bare `?tab=concepts`.
       *
       * The Concepts tab opens on the practised subject by default — fifteen
       * nodes, which is the right thing for somebody mid-session and the wrong
       * thing for a link labelled "Concept map". The map is the atlas: 294
       * concepts across 27 areas, with the coverage line that says how little
       * of it is written. Landing on one subject's corner of it would be a
       * quiet substitution of a smaller claim for the one the label makes.
       */
      { label: 'Concept map', href: '/learn?tab=concepts&scope=atlas' },
      /*
       * Last, and beside the concept map rather than instead of it.
       *
       * The two show the same atlas and answer different questions. "Concept
       * map" draws what rests on what, which is the authority and is also a
       * hairball to somebody who does not yet know any of the names. "RPG
       * mode" gives twenty-one named places with one idea each, shades each by
       * how much of it is written, and is walked by offering a concept you
       * hold — so it is navigable before you know anything and it makes the
       * coverage visible as terrain.
       *
       * Labelled for what you get rather than for what it is called in the
       * code, where it is the Armature (lib/concepts/armature.ts). "RPG mode"
       * is the only one of the two names that tells a reader who has never
       * seen it what clicking does.
       *
       * It goes at the end because it is the softest entry: a reader who knows
       * what they want should hit Practice or Concept map first, and this is
       * for the one who does not.
       */
      { label: 'RPG mode', href: '/learn?tab=world' },
    ],
    empty: 'Nothing due right now.',
  },
  {
    id: 'connect', label: 'Socialize',
    blurb: 'work out where a group should meet, and what to do when you get there',
    /*
     * The first band that is about more than one person.
     *
     * THE ID STAYS `connect` while the label reads "Socialize", and that is
     * deliberate rather than an oversight. BAND_KEY and COLLAPSED_KEY store
     * ids, so renaming the id would read as "band nobody has opened" to
     * everybody whose localStorage predates the rename — a label change is
     * not worth resetting somebody's home layout over. The route is still
     * /connect for the same reason.
     *
     * Read, Play and Learn are all somebody alone with a text. This one is a
     * group deciding something together, and the hard part is not
     * understanding anything — it is that "the midpoint" has three different
     * answers depending on what the group means by fair, and somebody has to
     * choose between them.
     */
    links: [{ label: 'Meeting planner', href: '/connect' }],
    empty: 'Nothing planned.',
  },
]
const BAND_KEY = 'bza-home-band'
/**
 * Which sections inside an open band are shut.
 *
 * A LIST OF THE SHUT ONES, not of the open ones, and that is the whole reason
 * no migration is needed: an absent key and an empty list both mean "everything
 * open", which is the behaviour this page had before sections could collapse.
 * Storing the open ones instead would make a first visit — and anybody whose
 * localStorage predates this — read as every section collapsed.
 *
 * It is also why a section id arriving later needs no handling: an id nobody has
 * shut is not in the list, so a twelfth section appears open.
 */
const COLLAPSED_KEY = 'bza-home-collapsed'
const SECTION_GROUP: Record<SectionId, GroupId> = {
  revisit: 'read',
  diveback: 'read',
  feeds: 'read',
  // Beside "My Feeds", not replacing it. A pinned feed is a bookmark; the
  // digest is a balanced selection out of everything those feeds published.
  // Both belong to Read and the two are not the same list.
  suggested: 'read',
  streaks: 'read',
  books: 'read',
  classics: 'read',
  games: 'play',
  // Same band as the connection games, directly under them. They are a
  // different kind of thing — no offering, no session, no ruling — but "Play"
  // is still the honest band for them, and splitting the band would say they
  // are a different *activity* rather than a differently-built one.
  hostedgames: 'play',
  practice: 'learn',
  meet: 'connect',
}
interface SectionConfig { id: SectionId; label: string; visible: boolean }
const DEFAULT_SECTIONS: SectionConfig[] = [
  { id: 'revisit', label: 'Due for Revisit (SR)', visible: true },
  // Came over from /dashboard when that route was retired — it was the only
  // thing there this page did not already have, and deleting the route without
  // it would have quietly removed the feature along with a live edge function.
  //
  // Settings has described this as living "on your home page" the whole time,
  // under the AI prompts section. It never did, and /dashboard never passed the
  // custom prompt through — so that setting has been inert. It works here.
  { id: 'diveback', label: 'Dive Back In', visible: true },
  // Connection games were a pill in the header, which is where features go to be
  // ignored. High on the page, but below the spaced-repetition prompt — that is the
  // one thing a returning reader came here to act on.
  { id: 'games', label: 'Connection Games', visible: true },
  // DIRECTLY BELOW the connection games, which is the whole placement brief.
  // A returning player's active games are the thing they came back for, so
  // these sit under them rather than competing with them — and under rather
  // than inside, because a hosted game shares nothing with the engine above it
  // but a band.
  //
  // THE STORED-LAYOUT CAVEAT, same as `practice` and `meet` below:
  // getHomeLayout() sorts ids it has never seen to the END, so anyone who has
  // previously customised their home layout gets this appended at the bottom
  // instead of here, and can drag it up. That is the deliberate trade the two
  // sections after this one already made — no migration, and nobody has to
  // clear localStorage to keep the order they chose.
  { id: 'hostedgames', label: 'Standalone Games', visible: true },
  // After games, before feeds. getHomeLayout() sorts ids it has never seen to
  // the end, so anyone with a stored layout gets this appended rather than
  // losing their order — no migration, and nobody has to clear localStorage.
  { id: 'practice', label: 'Maths Practice', visible: true },
  // Socialize's only section so far. getHomeLayout() sorts ids it has never
  // seen to the END, so everybody with a stored layout gets this appended
  // rather than losing their order — no migration, nobody clears anything.
  { id: 'meet', label: 'Meet Halfway', visible: true },
  // Above "My Feeds": the digest is the answer to "what should I read", and the
  // pinned feeds are what you turn to after. getHomeLayout() sorts ids it has
  // never seen to the end, so anyone with a stored layout gets this appended
  // rather than losing their order — no migration, nobody clears localStorage.
  { id: 'suggested', label: 'Suggested', visible: true },
  { id: 'feeds', label: 'My Feeds', visible: true },
  { id: 'streaks', label: 'Reading Streaks', visible: true },
  { id: 'books', label: 'My Library', visible: true },
  { id: 'classics', label: 'Classic Library', visible: true },
]

// ── Spaced-repetition schedule (localStorage) ──────────────────────────────
const SR_KEY = 'bza-sr-schedule'
interface SREntry { interval: number; nextAt: number }
function getSRSchedule(): Record<number, SREntry> {
  try { return JSON.parse(localStorage.getItem(SR_KEY) ?? '{}') } catch { return {} }
}
function advanceSR(bookId: number): void {
  const s = getSRSchedule()
  const prev = s[bookId]?.interval ?? 1
  const interval = Math.min(90, Math.round(prev * 2))
  s[bookId] = { interval, nextAt: Date.now() + interval * 86_400_000 }
  localStorage.setItem(SR_KEY, JSON.stringify(s))
}
function isSRDue(bookId: number, lastReadAt: string | null, createdAt: string): boolean {
  const entry = getSRSchedule()[bookId]
  if (entry) return Date.now() >= entry.nextAt
  const lastMs = lastReadAt ? new Date(lastReadAt).getTime() : new Date(createdAt).getTime()
  return Date.now() >= lastMs + 86_400_000
}
function srInterval(bookId: number): number {
  return getSRSchedule()[bookId]?.interval ?? 1
}
// ── Card size preferences (localStorage) ─────────────────────────────────
const CARD_SIZES_KEY = 'bza-card-sizes'
export type CardSize = 'small' | 'medium' | 'large'
export interface CardSizes { books: CardSize; feeds: CardSize; flashcards: CardSize }
const DEFAULT_CARD_SIZES: CardSizes = { books: 'medium', feeds: 'medium', flashcards: 'medium' }
// Not exported: Next.js validates page modules' export surface and rejects any
// field that is not a recognised Page export, so a helper living in page.tsx must
// stay local. Both of these are only used in this file anyway.
function getCardSizes(): CardSizes {
  try { return { ...DEFAULT_CARD_SIZES, ...JSON.parse(localStorage.getItem(CARD_SIZES_KEY) ?? '{}') } } catch { return DEFAULT_CARD_SIZES }
}
function saveCardSizes(sizes: CardSizes) { localStorage.setItem(CARD_SIZES_KEY, JSON.stringify(sizes)) }
// Grid classes per card size
const BOOK_GRID: Record<CardSize, string> = {
  small:  'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-3',
  medium: 'grid-cols-1 sm:grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-4',
  large:  'grid-cols-1 lg:grid-cols-1 xl:grid-cols-2 2xl:grid-cols-3 gap-5',
}
const FEED_GRID: Record<CardSize, string> = {
  small:  'grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-3',
  medium: 'grid-cols-1 xl:grid-cols-2 2xl:grid-cols-3 gap-4',
  large:  'grid-cols-1 xl:grid-cols-1 2xl:grid-cols-2 gap-5',
}

const LAYOUT_KEY = 'bza-home-layout'
function getHomeLayout(): SectionConfig[] {
  try {
    const stored = localStorage.getItem(LAYOUT_KEY)
    if (!stored) return DEFAULT_SECTIONS
    const parsed = JSON.parse(stored) as SectionConfig[]
    return DEFAULT_SECTIONS.map(def => parsed.find(p => p.id === def.id) ?? def)
      .sort((a, b) => { const ia = parsed.findIndex(p => p.id === a.id); const ib = parsed.findIndex(p => p.id === b.id); return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib) })
  } catch { return DEFAULT_SECTIONS }
}
export default function DashboardPage() {
  const router = useRouter()
  const [books, setBooks] = useState<Book[]>([])
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null)
  const [userEmail, setUserEmail] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState<Book['content_type'] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [storageUsage, setStorageUsage] = useState({ used: 0, total: 0, percentage: 0 })
const [quota, setQuota] = useState<import('@/lib/queries').UserQuota | null>(null)
  const [dueCardCount, setDueCardCount] = useState(0)
  const [prefs, setPrefs] = useState<UserPrefs | null>(null)
  const [cardSizes, setCardSizes] = useState<CardSizes>(DEFAULT_CARD_SIZES)
  const [metaDrawerOpen, setMetaDrawerOpen] = useState(false)
  const [metaDrawerTab, setMetaDrawerTab] = useState<'chat' | null>(null)
  /**
   * The question the drawer should open with, when something opened it to ask
   * one.
   *
   * Cleared by every other opener for the same reason `metaDrawerTab` is: the
   * drawer is kept mounted and toggled, so a value left standing would arrive
   * with the next person who opened it for something else entirely.
   */
  const [metaDrawerSeed, setMetaDrawerSeed] = useState<string | null>(null)
  const [searchResults, setSearchResults] = useState<Array<{ bookId: number; bookTitle: string; page: number; snippet: string }>>([])
  const [searching, setSearching] = useState(false)
  const searchTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  // wikiUpdates removed — Updates section deleted from Librarian
  const [pinnedFeeds, setPinnedFeeds] = useState<PinnedFeed[]>([])
  const [feedsSignal, setFeedsSignal] = useState<{ open: boolean; v: number }>({ open: false, v: 0 })
  const [globalCatalog, setGlobalCatalog] = useState(() => {
    try { return localStorage.getItem('bza-feed-catalog') === '1' } catch { return false }
  })
  const [globalImages, setGlobalImages] = useState(() => {
    try { return localStorage.getItem('bza-feed-images') === '1' } catch { return false }
  })
  const [sections, setSections] = useState<SectionConfig[]>(DEFAULT_SECTIONS)
  // At most one band open, Read to begin with. null is all-collapsed, which is
  // a real state: three headings and nothing else is the most compact the page
  // gets, and someone who wants that should be able to have it.
  //
  // Not useState(localStorage...) directly: this component server-renders, and
  // reading localStorage during the first render makes the server and client
  // disagree about which band is open, which React reports as a hydration
  // mismatch. Read it in the same effect that loads the layout instead.
  const [openBand, setOpenBand] = useState<GroupId | null>('read')
  /* Empty to begin with, and read from localStorage in the same effect as the
     layout and the band — for the reason documented just above: this component
     server-renders, and touching localStorage during the first render makes the
     server and client disagree, which React reports as a hydration mismatch. */
  const [collapsedSections, setCollapsedSections] = useState<SectionId[]>([])
  const [customizing, setCustomizing] = useState(false)
  const [srVersion, setSrVersion] = useState(0) // bump to re-evaluate due books after SR advance
  const [autoCover, setAutoCover] = useState(true)
  const [customPrompts, setCustomPrompts] = useState<Record<string, string>>({})
  const [typstNotes, setTypstNotes] = useState<(PageBookmark & { book_title?: string })[]>([])
  const [showTypstNotes, setShowTypstNotes] = useState(false)
  const [trashedBooks, setTrashedBooks] = useState<Book[]>([])
  const [showTrash, setShowTrash] = useState(false)
  const loadingRef = useRef(false)

  /**
   * Claim the librarian, so the floating dock does not draw a second one.
   *
   * This page's drawer HAS the librarian — it is the `chat` tab, on the same
   * route with the same persona and more context than the corner button can
   * assemble. `preventDefault` is how the dock is told so; see `handoff` in
   * components/LibrarianDock.tsx for the other half.
   *
   * ── ONLY CLAIMED WHEN THE DRAWER IS ACTUALLY THERE TO RECEIVE IT ─────────
   *
   * This used to claim unconditionally, and argued it was safe because "the
   * dock renders nothing at all when signed out, so there is no second chat to
   * suppress and no case where this swallows the only way in". The first half
   * is true of the DOCK and false of this page's reading of the same question,
   * and the gap between the two is a button that does nothing.
   *
   * `isAuthenticated` here means a REAL account — an email. The dock's
   * `signedIn` means `auth.getUser()` returned anybody, and `ensureSession()`
   * on /play, /quiz and /books/:id mints an ANONYMOUS user that satisfies it.
   * So a reader who opened a game and then came back to the home page had a
   * dock that drew its button, a claim here that swallowed the click, and —
   * because `MetaDrawer` is mounted under `isAuthenticated &&` at the bottom of
   * this file — no drawer to open. The click was consumed by a listener
   * standing in for a component that was not mounted.
   *
   * Gating on the same condition that mounts the drawer is what keeps the two
   * from disagreeing. Declining the handoff is already a supported outcome:
   * `dispatchEvent` returns true, `handoff()` returns false, and the dock opens
   * its own panel — the behaviour on every other page.
   */
  useEffect(() => {
    if (isAuthenticated !== true) return
    const claim = (e: Event) => {
      e.preventDefault()
      setMetaDrawerTab('chat')
      // Cleared, so somebody who pressed the corner button does not find
      // "Find me something to read about" waiting in the box.
      setMetaDrawerSeed(null)
      setMetaDrawerOpen(true)
    }
    window.addEventListener('bza:open-librarian', claim)
    return () => window.removeEventListener('bza:open-librarian', claim)
  }, [isAuthenticated])

  /**
   * ── THE SHELF RE-READS ITSELF WHEN SOMETHING IS ADDED TO IT ──────────────
   *
   * Adding a book from anywhere on this page used to require a reload to see
   * it. Two surfaces were already wired with an `onBookAdded` prop and kept
   * working; the ones that were not are the librarian's proposal cards, which
   * are rendered by the floating dock — and the dock is mounted by the ROOT
   * LAYOUT, so it is not a descendant of this page and there is no prop path
   * to it from here. The event is what crosses that gap. See
   * lib/libraryEvents.ts.
   *
   * It re-reads rather than splicing the new row in. `emitBookAdded` carries
   * an id and not a book, on purpose: the cover and the compression score are
   * still being written when it fires, and a spliced row would show the book
   * without either and never correct itself.
   *
   * `booksQueries.list()` is a network read, but `upload` has already emptied
   * the cache by this point, so the read was going to happen on the next load
   * anyway — this only moves it earlier. The local-storage branch costs
   * nothing at all.
   */
  useEffect(() => onBookAdded(() => {
    if (isAuthenticated) booksQueries.list().then(setBooks).catch(() => {})
    else setBooks(getLocalBooks())
  }), [isAuthenticated])

  useEffect(() => {
    checkAuthAndLoadData()

    // Subscribe to auth state changes to catch sign-in events (e.g. from another tab).
    // SIGNED_OUT is intentionally NOT handled here — the sign-out button calls
    // window.location.reload() directly, and handling SIGNED_OUT via the listener
    // causes spurious logouts from token-refresh races during the initial page load.
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_IN' || event === 'INITIAL_SESSION') {
        if (session?.user?.email) {
          // Only re-load if we currently think the user is logged out
          setIsAuthenticated(prev => {
            if (prev === false || prev === null) {
              checkAuthAndLoadData()
            }
            return prev
          })
        }
      }
    })

    // Show localStorage feeds immediately (fast path); DB feeds will override once auth resolves
    setPinnedFeeds(getPinnedFeeds())

    setSections(getHomeLayout())
    try {
      const b = localStorage.getItem(BAND_KEY)
      // 'none' is stored rather than removing the key: an absent key means
      // "never chose" and should keep the Read default, while all-collapsed is
      // a choice and has to survive a reload. Removing the key would make the
      // two indistinguishable and quietly re-open Read every visit.
      if (b === 'none') setOpenBand(null)
      else if (b === 'read' || b === 'play' || b === 'learn') setOpenBand(b)
    } catch {}
    try {
      const c = localStorage.getItem(COLLAPSED_KEY)
      // Filtered against the ids this build knows, so a renamed or retired
      // section cannot leave a dead id in the list holding nothing shut.
      if (c) {
        const parsed = JSON.parse(c)
        if (Array.isArray(parsed)) {
          setCollapsedSections(parsed.filter(
            (id: unknown): id is SectionId =>
              typeof id === 'string' && id in SECTION_GROUP,
          ))
        }
      }
    } catch {}
    setCardSizes(getCardSizes())
    setAutoCover(localStorage.getItem(AUTO_COVER_KEY) !== 'false')
    try {
      const stored = localStorage.getItem('bza-custom-prompts')
      if (stored) setCustomPrompts(JSON.parse(stored))
    } catch {}

    return () => subscription.unsubscribe()
  }, [])

  // Persist the current feed list to the user's profile (fire-and-forget)
  const syncFeedsToDB = (feeds: PinnedFeed[]) => {
    if (!isAuthenticated || prefs?.feeds_per_device) return
    settingsQueries.setPref('pinned_feeds', feeds.map(({ id, label, url }) => ({ id, label, url }))).catch(() => {})
  }

  const refreshFeeds = () => {
    const feeds = getPinnedFeeds()
    setPinnedFeeds(feeds)
    syncFeedsToDB(feeds)
  }

  // After auth + prefs load: pull feeds from DB (preferred) or bootstrap DB from localStorage
  useEffect(() => {
    if (isAuthenticated === null) return // still loading
    if (!isAuthenticated || prefs?.feeds_per_device) return // use localStorage only
    const dbFeeds = prefs?.pinned_feeds
    const local = getPinnedFeeds()
    if (dbFeeds?.length) {
      // DB is the source of truth; also pick up any feeds added locally since last sync
      const dbIds = new Set(dbFeeds.map(f => f.id))
      const localOnly = local.filter(f => !dbIds.has(f.id))
      const merged: PinnedFeed[] = [
        ...dbFeeds.map(f => ({ ...f, expanded: local.find(lf => lf.id === f.id)?.expanded })),
        ...localOnly,
      ]
      savePinnedFeeds(merged)
      setPinnedFeeds(merged)
      if (localOnly.length) {
        settingsQueries.setPref('pinned_feeds', merged.map(({ id, label, url }) => ({ id, label, url }))).catch(() => {})
      }
    } else {
      // First login or feeds not yet in DB — push current localStorage feeds up
      settingsQueries.setPref('pinned_feeds', local.map(({ id, label, url }) => ({ id, label, url }))).catch(() => {})
    }
  }, [isAuthenticated, prefs])

  const updateSections = (next: SectionConfig[]) => {
    setSections(next)
    localStorage.setItem(LAYOUT_KEY, JSON.stringify(next))
  }

  const toggleSection = (id: SectionId) => {
    const next = collapsedSections.includes(id)
      ? collapsedSections.filter(x => x !== id)
      : [...collapsedSections, id]
    setCollapsedSections(next)
    try { localStorage.setItem(COLLAPSED_KEY, JSON.stringify(next)) } catch {}
  }

  const moveSectionDir = (id: SectionId, dir: -1 | 1) => {
    const idx = sections.findIndex(s => s.id === id)
    if (idx < 0) return
    const next = [...sections]
    const swap = idx + dir
    if (swap < 0 || swap >= next.length) return
    ;[next[idx], next[swap]] = [next[swap], next[idx]]
    updateSections(next)
  }

  const checkAuthAndLoadData = async () => {
    if (loadingRef.current) return
    loadingRef.current = true
    try {
      setIsLoading(true)
      setError(null)

      // getSession() reads from cookie storage and refreshes the token if expired.
      // Do NOT add a short timeout here — token refresh is a network call that can
      // take a few seconds on slow connections, and timing out would return null,
      // causing the user to appear logged-out even though their session is valid.
      const { data: { session } } = await supabase.auth.getSession()

      // Detect stale anonymous sessions (created by old AuthProvider.signInAnonymously()).
      // Anonymous users have no email. Sign them out so the cookie is cleared and
      // they see the normal unauthenticated state rather than a broken "logged in but no books" state.
      if (session?.user && !session.user.email) {
        await supabase.auth.signOut().catch(() => {})
        setIsAuthenticated(false)
        setBooks(getLocalBooks())
        getStorageUsage().then(setStorageUsage)
        return
      }

      if (session?.user?.email) {
        setIsAuthenticated(true)
        setUserEmail(session.user.email)

        // Show cached books instantly — don't wait for network
        const cached = booksQueries.listCached()
        if (cached && cached.length > 0) { setBooks(cached); setIsLoading(false) }

        // Fetch fresh data progressively — each updates state as it arrives
        booksQueries.list().then(b => { setBooks(b); setIsLoading(false) }).catch(() => setIsLoading(false))
        booksQueries.listTrashed().then(setTrashedBooks).catch(() => {})

        try {
          const [quotaData, dueCount, prefsData, notesData] = await Promise.all([
            billingQueries.getQuota().catch(() => null),
            quizQueries.countDueCards().catch(() => 0),
            settingsQueries.getPrefs().catch(() => null),
            bookmarksQueries.listWithTypst().catch(() => []),
          ])
          if (quotaData) setQuota(quotaData)
          setDueCardCount(dueCount)
          if (prefsData) {
            setPrefs(prefsData)
            if (prefsData.feed_catalog_view !== undefined) setGlobalCatalog(prefsData.feed_catalog_view)
            if (prefsData.feed_show_images !== undefined) setGlobalImages(prefsData.feed_show_images)
          }
          setTypstNotes(notesData)
        } catch (err: any) {
          console.error('Error loading user data:', err)
          // Don't clear books — cached books are still valid
        }
      } else {
        setIsAuthenticated(false)
        setBooks(getLocalBooks())
        getStorageUsage().then(setStorageUsage)
      }
    } catch (err: any) {
      console.error('Error checking auth:', err)
      setBooks(getLocalBooks())
      setIsAuthenticated(false)
      getStorageUsage().then(setStorageUsage)
    } finally {
      loadingRef.current = false
      setIsLoading(false)
    }
  }

  const handleDelete = async (bookId: number) => {
    try {
      if (isAuthenticated) {
        await booksQueries.trash(bookId)
        const book = books.find(b => b.id === bookId)
        if (book) setTrashedBooks(tb => [{ ...book, deleted_at: new Date().toISOString() }, ...tb])
      } else {
        deleteLocalBook(bookId)
      }
      setBooks(books.filter(b => b.id !== bookId))
      booksQueries.invalidateCache()
      if (!isAuthenticated) {
        getStorageUsage().then(setStorageUsage)
      }
    } catch (err: any) {
      console.error('Error deleting book:', err)
      alert('Failed to move book to trash')
    }
  }

  const handleRestore = async (bookId: number) => {
    try {
      await booksQueries.restore(bookId)
      booksQueries.invalidateCache()
      const book = trashedBooks.find(b => b.id === bookId)
      if (book) setBooks(bs => [{ ...book, deleted_at: null }, ...bs])
      setTrashedBooks(tb => tb.filter(b => b.id !== bookId))
    } catch (err: any) {
      console.error('Error restoring book:', err)
      alert('Failed to restore book')
    }
  }

  const handleEmptyTrash = async () => {
    if (!confirm(`Permanently delete ${trashedBooks.length} book${trashedBooks.length !== 1 ? 's' : ''}? This cannot be undone.`)) return
    try {
      await booksQueries.emptyTrash()
      setTrashedBooks([])
    } catch (err: any) {
      console.error('Error emptying trash:', err)
      alert('Failed to empty trash')
    }
  }

  // Hold the skeleton for the entire auth check — never render the main page
  // with isAuthenticated === null, since `!isAuthenticated` guards below would
  // flash logged-out UI (Free Tier notice, Sign In/Up buttons) to real users.
  if (isAuthenticated === null) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
          <div className="container mx-auto px-4 py-4">
            <div className="flex items-center justify-between">
              <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">My Library</h1>
              <div className="w-40 h-9 bg-gray-100 dark:bg-gray-700 rounded animate-pulse" />
            </div>
          </div>
        </div>
        <div className="container mx-auto px-4 py-8">
          <div className="flex items-center justify-center gap-2 text-sm text-gray-500 dark:text-gray-400 mb-6">
            <Loader2 size={16} className="animate-spin" />
            <span>Loading your library…</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
            {[1, 2, 3, 4, 5, 6].map(i => (
              <div key={i} className="card p-3 animate-pulse">
                <div className="flex gap-3">
                  <div className="w-16 h-20 bg-gray-200 dark:bg-gray-700 rounded" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4" />
                    <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-1/2" />
                    <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-1/4" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  // Per-section renderer. Lifted out of the inline sections.map it used to
  // live in so the Read/Play/Learn bands can each call it and decide, from
  // what it RETURNS, whether their heading has anything to sit above.
  // Body is unchanged from the map callback.
  const renderSection = (section: SectionConfig) => {
          if (!section.visible) return null

          if (section.id === 'streaks') return isAuthenticated ? (
            <ReadingStreaks key="streaks" />
          ) : null

          // Signed-in only: the edge function it calls needs a session and the
          // component returns null without one.
          //
          // No `mb-8` on the wrapper and no `hasBooks`/`onUpload` any more. The
          // component renders nothing for a reader with no reading history —
          // the "Something to explore" card that used to fill that case is gone
          // — so the margin moved onto its own root, or this wrapper would hold
          // open a gap around nothing.
          if (section.id === 'diveback') return isAuthenticated ? (
            <div key="diveback">
              <DiveBackIn customPrompt={customPrompts['dive-in']} />
            </div>
          ) : null

          // Shown to signed-out visitors too: the games need no account to read
          // about, and the section hands off to /play, which makes an anonymous
          // session on load.
          if (section.id === 'meet') return (
            <ConnectSection key="meet" />
          )

          if (section.id === 'games') return (
            <ConnectionGamesSection key="games" isAuthenticated={isAuthenticated} />
          )

          // Signed-out too, and unconditionally — more so than the connection
          // games above, which at least make an anonymous session. These need
          // no session at all, so there is nothing to gate on and no
          // `isAuthenticated` prop to pass.
          if (section.id === 'hostedgames') return (
            <HostedGamesRow
              key="hostedgames"
              heading="Standalone games"
              blurb="Self-contained browser games about a piece of mathematics. No account and no session — they run in the browser and save progress in it."
            />
          )

          // Signed-in only, unlike games: /learn has no anonymous mode — every
          // /api/learn route 401s without a user and the page renders that as an
          // error. The component guards internally too; this is belt and braces
          // so the reason is visible from the layout as well.
          if (section.id === 'practice') return isAuthenticated ? (
            <MathPracticeSection key="practice" isAuthenticated={isAuthenticated} />
          ) : null

          if (section.id === 'revisit') {
            if (!isAuthenticated) return null
            // srVersion in dep list ensures re-render after advancing schedule
            void srVersion
            const dueBooks = books.filter(b => isSRDue(b.id, b.last_read_at ?? null, b.created_at))
            if (dueBooks.length === 0) return null
            return (
              <div key="revisit" className="mb-8">
                <div className="flex items-center gap-2 mb-3">
                  <Clock size={16} className="text-amber-500" />
                  <h2 className="text-sm font-semibold text-gray-700 dark:text-gray-300">Due for revisit</h2>
                  <span className="text-xs text-gray-400">· spaced repetition</span>
                </div>
                <div className="flex gap-3 overflow-x-auto pb-1">
                  {/* Jump to last read — most recently read book */}
                  {(() => {
                    const lastRead = [...books].filter(b => b.last_read_at).sort((a, b) => new Date(b.last_read_at!).getTime() - new Date(a.last_read_at!).getTime())[0]
                    if (!lastRead) return null
                    return (
                      <Link
                        key="jump-last-read"
                        href={`/books/${lastRead.id}`}
                        className="flex-shrink-0 flex flex-col justify-center items-start w-36 bg-white dark:bg-gray-800 border border-indigo-200 dark:border-indigo-800/50 rounded-xl p-3 hover:bg-indigo-50/50 dark:hover:bg-indigo-900/20 transition-colors"
                      >
                        <p className="text-[10px] font-semibold uppercase tracking-wide text-indigo-500 dark:text-indigo-400 mb-1">Jump to last read</p>
                        <p className="text-xs font-medium text-gray-800 dark:text-gray-100 line-clamp-2 leading-snug">{lastRead.title}</p>
                        <p className="text-[10px] text-gray-400 mt-1">{timeAgo(new Date(lastRead.last_read_at!))}</p>
                      </Link>
                    )
                  })()}
                  {dueBooks.slice(0, 8).map(book => (
                    <div key={book.id} className="flex-shrink-0 w-36 bg-white dark:bg-gray-800 border border-amber-200 dark:border-amber-800/50 rounded-xl overflow-hidden group">
                      <Link
                        href={`/books/${book.id}`}
                        onClick={() => { advanceSR(book.id); setSrVersion(v => v + 1) }}
                        className="block p-3 hover:bg-amber-50/50 dark:hover:bg-amber-900/20 transition-colors"
                      >
                        <p className="text-xs font-medium text-gray-800 dark:text-gray-100 line-clamp-2 mb-1 leading-snug">{book.title}</p>
                        <p className="text-xs text-amber-600 dark:text-amber-400">
                          {book.last_read_at ? timeAgo(new Date(book.last_read_at)) : 'Never opened'}
                        </p>
                        <p className="text-[10px] text-gray-400 mt-0.5">{srInterval(book.id)}d cycle</p>
                      </Link>
                      <div className="flex border-t border-amber-100 dark:border-amber-900/30">
                        <button
                          onClick={() => { advanceSR(book.id); setSrVersion(v => v + 1) }}
                          title="Mark reviewed (advance schedule)"
                          className="flex-1 text-[10px] py-1 text-gray-400 hover:text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-900/20 transition-colors"
                        >
                          ✓ done
                        </button>
                        <button
                          onClick={() => handleDelete(book.id)}
                          title="Delete from library"
                          className="px-2 py-1 text-gray-300 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors border-l border-amber-100 dark:border-amber-900/30"
                        >
                          <Trash2 size={10} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )
          }

          if (section.id === 'books') return (
            <div key="books">
              <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-3">
                My Library
              </h2>
              {/* Books Grid */}
              {(() => {
                const q = search.toLowerCase().trim()
                const fuzzy = (text: string, query: string) => {
                  const t = text.toLowerCase()
                  if (t.includes(query)) return true
                  if (query.split(/\s+/).every(w => t.includes(w))) return true
                  // char-sequence fuzzy
                  let qi = 0
                  for (let i = 0; i < t.length && qi < query.length; i++) {
                    if (t[i] === query[qi]) qi++
                  }
                  return qi === query.length
                }
                const filtered = books.filter(b =>
                  (!q || fuzzy(b.title, q) || fuzzy(b.summary ?? '', q)) &&
                  (!typeFilter || b.content_type === typeFilter)
                )
                return filtered.length === 0 ? (
                  <div className="text-center py-12 px-4 max-w-lg mx-auto">
                    {q || typeFilter ? (
                      <>
                        <BookOpen size={48} className="mx-auto text-gray-300 mb-3" />
                        <h2 className="text-xl font-semibold text-gray-700 dark:text-gray-300 mb-2">No results</h2>
                      </>
                    ) : (
                      <>
                        <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-100 mb-2">Welcome to your Library</h2>
                        <p className="text-gray-500 dark:text-gray-400 mb-6">Add your first book, article, or PDF to get started.</p>
                        <Link href="/upload" className="btn btn-primary inline-flex mb-8">
                          <Plus size={20} className="mr-2 flex-shrink-0" />Add Your First Text
                        </Link>
                        <div className="text-left space-y-4">
                          <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">What you can do</p>
                          {[
                            { icon: '📖', title: 'Read with AI', desc: 'Chat about any page, get explanations, create flashcards' },
                            { icon: '📝', title: 'Problem Sets', desc: 'Extract exercises from textbooks, work through them with hints' },
                            { icon: '🎭', title: 'AI Personas', desc: 'Choose a librarian personality — Sensei, Rival, Professor, and more' },
                            { icon: '🔊', title: 'Listen', desc: 'Convert any text to audiobook with AI narration' },
                            { icon: '🌐', title: 'Translate', desc: 'Translate entire books or read side-by-side with the original' },
                            { icon: '🧠', title: 'Flashcards', desc: 'Auto-generated flashcards with spaced-repetition review' },
                          ].map(f => (
                            <div key={f.title} className="flex items-start gap-3">
                              <span className="text-xl flex-shrink-0">{f.icon}</span>
                              <div>
                                <p className="text-sm font-medium text-gray-800 dark:text-gray-200">{f.title}</p>
                                <p className="text-xs text-gray-500 dark:text-gray-400">{f.desc}</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </>
                    )}
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-3">
                    {filtered.map(book => (
                      <BookCard
                        key={book.id}
                        book={book}
                        onDelete={handleDelete}
                        onPinToggled={(id, p) => setBooks(bs => bs.map(b => b.id === id ? { ...b, pinned: p } : b).sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0)))}
                        onRenamed={(id, t) => setBooks(bs => bs.map(b => b.id === id ? { ...b, title: t } : b))}
                        onReclassified={isAuthenticated ? (id, type) => setBooks(bs => bs.map(b => b.id === id ? { ...b, content_type: type } : b)) : undefined}
                      />
                    ))}
                  </div>
                )
              })()}
              {/* Math Notes — bookmarks with attached Typst problem sets */}
              {isAuthenticated && typstNotes.length > 0 && (
                <div className="mt-8">
                  <button
                    onClick={() => setShowTypstNotes(v => !v)}
                    className="flex items-center gap-2 mb-3 group"
                  >
                    <Calculator size={16} className="text-teal-500" />
                    <h2 className="text-sm font-semibold text-gray-700 dark:text-gray-300 group-hover:text-teal-600 dark:group-hover:text-teal-400 transition-colors">
                      Math Notes
                    </h2>
                    <span className="text-xs text-gray-400">· {typstNotes.length} problem set{typstNotes.length !== 1 ? 's' : ''}</span>
                    <ChevronDown size={14} className={`text-gray-400 transition-transform ${showTypstNotes ? 'rotate-180' : ''}`} />
                  </button>
                  {showTypstNotes && (
                    <div className="space-y-2">
                      {typstNotes.map(note => {
                        const slug = (note.typst_title || `p${note.page_num}`).replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '').toLowerCase().slice(0, 50)
                        const handleDownloadNote = () => {
                          const blob = new Blob([note.typst_content!], { type: 'text/plain' })
                          const url = URL.createObjectURL(blob)
                          const a = document.createElement('a'); a.href = url; a.download = `${slug}.typ`; a.click()
                          URL.revokeObjectURL(url)
                        }
                        return (
                          <div key={note.id} className="flex items-start justify-between gap-3 p-3 bg-white dark:bg-gray-800 border border-teal-100 dark:border-teal-900/40 rounded-xl">
                            <div className="min-w-0 flex-1">
                              <p className="text-xs font-medium text-gray-800 dark:text-gray-200 truncate">
                                {note.typst_title || `p.${note.page_num}`}
                              </p>
                              {note.book_title && (
                                <p className="text-xs text-gray-400 dark:text-gray-500 truncate mt-0.5">
                                  {note.book_title} · p.{note.page_num}
                                </p>
                              )}
                              <pre className="mt-1.5 text-[10px] text-gray-500 dark:text-gray-400 line-clamp-2 font-mono whitespace-pre-wrap break-all">
                                {note.typst_content!.slice(0, 120)}{note.typst_content!.length > 120 ? '…' : ''}
                              </pre>
                            </div>
                            <div className="flex items-center gap-1.5 flex-shrink-0">
                              <a
                                href={`/books/${note.book_id}?page=${note.page_num}`}
                                className="text-xs text-teal-600 dark:text-teal-400 hover:underline whitespace-nowrap"
                              >
                                Open
                              </a>
                              <button onClick={handleDownloadNote} title="Download .typ" className="text-gray-300 hover:text-teal-500 transition-colors">
                                <Download size={13} />
                              </button>
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  )}
                </div>
              )}

              {/* Trash */}
              {isAuthenticated && trashedBooks.length > 0 && (
                <div className="mt-8">
                  <button
                    onClick={() => setShowTrash(v => !v)}
                    className="flex items-center gap-2 mb-3 group"
                  >
                    <Trash2 size={16} className="text-gray-400" />
                    <h2 className="text-sm font-semibold text-gray-500 dark:text-gray-400 group-hover:text-gray-700 dark:group-hover:text-gray-200 transition-colors">
                      Trash
                    </h2>
                    <span className="text-xs text-gray-400">· {trashedBooks.length} book{trashedBooks.length !== 1 ? 's' : ''}</span>
                    <ChevronDown size={14} className={`text-gray-400 transition-transform ${showTrash ? 'rotate-180' : ''}`} />
                  </button>
                  {showTrash && (
                    <div>
                      <div className="space-y-1 mb-3">
                        {trashedBooks.map(book => (
                          <div key={book.id} className="flex items-center justify-between gap-3 px-3 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg">
                            <span className="text-sm text-gray-500 dark:text-gray-400 truncate flex-1">{book.title}</span>
                            <span className="text-xs text-gray-400 shrink-0">{book.deleted_at ? timeAgo(new Date(book.deleted_at)) : ''}</span>
                            <button
                              onClick={() => handleRestore(book.id)}
                              className="text-xs text-primary-600 hover:text-primary-700 shrink-0 font-medium"
                            >
                              Restore
                            </button>
                          </div>
                        ))}
                      </div>
                      <button
                        onClick={handleEmptyTrash}
                        className="text-xs text-red-500 hover:text-red-600 font-medium flex items-center gap-1 transition-colors"
                      >
                        <Trash2 size={12} />Empty Trash
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* Storage gauge */}
              {isAuthenticated && quota && quota.storage_limit_bytes > 0 && (() => {
                const used = quota.storage_bytes_used
                const limit = quota.storage_limit_bytes
                const pct = Math.min(100, Math.round((used / limit) * 100))
                const usedGB = (used / (1024 ** 3)).toFixed(2)
                const limitGB = (limit / (1024 ** 3)).toFixed(1)
                const isWarning = pct >= 80
                return (
                  <div className="mt-8 p-4 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Cloud Storage — {usedGB} GB of {limitGB} GB used ({pct}%)</span>
                      <a href="/billing" className="text-xs text-primary-600 hover:underline">{isWarning ? 'Buy more →' : 'Manage'}</a>
                    </div>
                    <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 overflow-hidden">
                      <div className={'h-2 rounded-full transition-all duration-500 ' + (isWarning ? 'bg-amber-500' : 'bg-primary-500')} style={{ width: pct + '%' }} />
                    </div>
                    {isWarning && <p className="mt-1.5 text-xs text-amber-600 dark:text-amber-400">Running low on storage.{' '}<a href="/billing" className="underline font-medium">Add 2 GB for $1/mo →</a></p>}
                  </div>
                )
              })()}
            </div>
          )

          if (section.id === 'suggested') {
            return (
              <SuggestedFeedSection key="suggested" isAuthenticated={isAuthenticated} />
            )
          }

          if (section.id === 'feeds') {
            if (pinnedFeeds.length === 0) return null
            return (
              <div key="feeds" className="mt-8">
                <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-3">
                  My Feeds <span className="text-gray-400 dark:text-gray-500 font-normal text-base">· Recent Posts</span>
                  <button
                    onClick={() => setFeedsSignal(s => ({ open: !s.open, v: s.v + 1 }))}
                    className="ml-2 text-xs text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300 inline-flex items-center gap-0.5 font-normal transition-colors"
                  >
                    {feedsSignal.open ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
                    {feedsSignal.open ? 'close all' : 'open all'}
                  </button>
                  <button
                    onClick={() => setGlobalCatalog(v => {
                      const next = !v
                      localStorage.setItem('bza-feed-catalog', next ? '1' : '0')
                      if (isAuthenticated) settingsQueries.setPref('feed_catalog_view', next).catch(() => {})
                      return next
                    })}
                    title={globalCatalog ? 'List view all' : 'Catalog view all'}
                    className={`ml-2 inline-flex items-center gap-0.5 text-xs font-normal transition-colors ${globalCatalog ? 'text-blue-500 hover:text-blue-600' : 'text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300'}`}
                  >
                    {globalCatalog ? <List size={13} /> : <LayoutGrid size={13} />}
                  </button>
                  <button
                    onClick={() => setGlobalImages(v => {
                      const next = !v
                      localStorage.setItem('bza-feed-images', next ? '1' : '0')
                      if (isAuthenticated) settingsQueries.setPref('feed_show_images', next).catch(() => {})
                      return next
                    })}
                    title={globalImages ? 'Hide images' : 'Show images'}
                    className={`ml-1 inline-flex items-center gap-0.5 text-xs font-normal transition-colors ${globalImages ? 'text-green-500 hover:text-green-600' : 'text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300'}`}
                  >
                    <ImageIcon size={13} />
                  </button>
                </h2>
                <div className={`grid ${FEED_GRID[cardSizes.feeds]}`}>
                  {pinnedFeeds.map(feed => (
                    <HomeFeedSection
                      key={feed.id}
                      feed={feed}
                      isAuthenticated={!!isAuthenticated}
                      onUnpinned={refreshFeeds}
                      onRenamed={() => {
                        const updated = getPinnedFeeds()
                        setPinnedFeeds(updated)
                        syncFeedsToDB(updated)
                      }}
                      onBookAdded={(book) => book ? setBooks(bs => [book, ...bs]) : checkAuthAndLoadData()}
                      expandSignal={feedsSignal}
                      globalCatalog={globalCatalog}
                      globalImages={globalImages}
                    />
                  ))}
                </div>
              </div>
            )
          }

          if (section.id === 'classics') return prefs?.show_classics_library !== false ? (
            <ClassicLibrary
              key="classics"
              books={books}
              isAuthenticated={!!isAuthenticated}
              onBookAdded={(book) => book ? setBooks(bs => [book, ...bs]) : checkAuthAndLoadData()}
            />
          ) : null

          return null
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between flex-wrap gap-3 mb-3">
            <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">My Library</h1>


            <div className="flex items-center gap-2 sm:gap-3">
              {/* Desktop-only buttons */}
              <div className="hidden sm:flex items-center gap-3">
                {/* The "Get Capture Extension" pill was here, shown to anyone
                    whose document carried no `data-aireadalong-ext` marker.
                    Removed because the extension is not being developed: the
                    header's job is to offer the things worth doing today, and
                    an install prompt for a parked feature was the most
                    prominent of them to a first-time visitor.
                    app/extension/page.tsx is deliberately still routed, so
                    anyone already running it keeps a page explaining it — this
                    drops the invitation, not the extension. The marker check
                    went with it; nothing else read that dataset key. */}
                {isAuthenticated && (
                  <button
                    /* Cleared, so the drawer's own button lands where it
                       always did rather than on whatever the dock last asked
                       for. */
                    onClick={() => { setMetaDrawerTab(null); setMetaDrawerSeed(null); setMetaDrawerOpen(o => !o) }}
                    title="Librarian"
                    className={`btn btn-secondary text-sm flex items-center gap-1.5 relative ${metaDrawerOpen ? 'bg-indigo-50 dark:bg-indigo-900/30 border-indigo-300 text-indigo-700 dark:text-indigo-300' : ''}`}
                  >
                    <BookOpen size={16} />
                    Librarian
                  </button>
                )}
                {isAuthenticated === false && (
                  <button
                    onClick={() => { setCustomizing(c => !c); setTimeout(() => document.getElementById('customize-panel')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50) }}
                    title="Customize layout"
                    className={`btn btn-secondary p-2 flex items-center gap-1.5 ${customizing ? 'bg-indigo-50 dark:bg-indigo-900/30 border-indigo-300 text-indigo-700 dark:text-indigo-300' : ''}`}
                  >
                    <SlidersHorizontal size={16} />
                  </button>
                )}
                <ThemeToggle />
                {isAuthenticated === true ? (
                  <div className="flex items-center gap-2">
                    <Link href="/settings" title="Settings" className="btn btn-secondary p-2">
                      <Settings size={16} />
                    </Link>
                    <button onClick={() => router.push('/billing')} className="btn btn-secondary text-sm" title={userEmail ?? undefined}>
                      <CreditCard size={16} className="mr-2" />
                      {userEmail ? userEmail.split('@')[0] : 'Account'}
                    </button>
                    <button onClick={async () => { await supabase.auth.signOut(); window.location.reload() }} className="btn btn-secondary text-sm">
                      Sign Out
                    </button>
                  </div>
                ) : isAuthenticated === false ? (
                  <div className="flex items-center gap-2">
                    <Link href="/settings" title="Settings" className="btn btn-secondary p-2">
                      <Settings size={16} />
                    </Link>
                    <a href="/auth/login" className="btn btn-secondary text-sm">Sign In</a>
                    <a href="/auth/signup" className="btn btn-primary text-sm">Sign Up Free</a>
                  </div>
                ) : (
                  <div className="w-36 h-9 bg-gray-100 dark:bg-gray-700 rounded animate-pulse" />
                )}
              </div>

              {/* THE "ADD" BUTTON WAS HERE, and it was the most prominent
                  control on the page.

                  Adding a text is a Read-band action: it puts a book on the
                  shelf the Read band renders, and it does nothing for Play or
                  Learn. Sitting in the page header it read as the one thing
                  this app is for, to a reader whose next move might as well
                  have been a connection game or a problem set.

                  It has not been dropped — it has moved to where the thing it
                  acts on lives, as a pair of buttons under the Read heading,
                  which is also where the librarian's version of it could go
                  and the header had no room for. See the band body below. */}

              {/* Mobile hamburger menu */}
              <div className="relative sm:hidden">
                <button
                  onClick={() => setMobileMenuOpen(v => !v)}
                  className="btn btn-secondary p-2"
                >
                  <Menu size={18} />
                </button>
                {mobileMenuOpen && (
                  <>
                    <div className="fixed inset-0 z-40" onClick={() => setMobileMenuOpen(false)} />
                    <div className="absolute right-0 top-full mt-1 z-50 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl shadow-lg py-2 min-w-[200px]">
                      {isAuthenticated && (
                        <button
                          onClick={() => { setMetaDrawerTab(null); setMetaDrawerSeed(null); setMetaDrawerOpen(o => !o); setMobileMenuOpen(false) }}
                          className="w-full text-left px-4 py-2.5 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700 flex items-center gap-2"
                        >
                          <BookOpen size={15} /> Librarian
                        </button>
                      )}
                      <Link href="/play" onClick={() => setMobileMenuOpen(false)} className="w-full text-left px-4 py-2.5 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700 flex items-center gap-2">
                        <Shuffle size={15} /> Play Along
                      </Link>
                      {/* Signed-in only: /learn 401s without a user. The home
                          section is gated the same way, so the two entry points
                          agree about who can use it. */}
                      {isAuthenticated === true && (
                        <Link href="/learn" onClick={() => setMobileMenuOpen(false)} className="w-full text-left px-4 py-2.5 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700 flex items-center gap-2">
                          <Sigma size={15} /> Maths Practice
                        </Link>
                      )}
                      <Link href="/settings" onClick={() => setMobileMenuOpen(false)} className="w-full text-left px-4 py-2.5 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700 flex items-center gap-2">
                        <Settings size={15} /> Settings
                      </Link>
                      {isAuthenticated === true ? (
                        <>
                          <button onClick={() => { router.push('/billing'); setMobileMenuOpen(false) }} className="w-full text-left px-4 py-2.5 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700 flex items-center gap-2">
                            <CreditCard size={15} /> {userEmail ? userEmail.split('@')[0] : 'Account'}
                          </button>
                          <button onClick={async () => { await supabase.auth.signOut(); window.location.reload() }} className="w-full text-left px-4 py-2.5 text-sm text-red-600 dark:text-red-400 hover:bg-gray-50 dark:hover:bg-gray-700 flex items-center gap-2">
                            Sign Out
                          </button>
                        </>
                      ) : isAuthenticated === false ? (
                        <>
                          <a href="/auth/login" onClick={() => setMobileMenuOpen(false)} className="block px-4 py-2.5 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700">Sign In</a>
                          <a href="/auth/signup" onClick={() => setMobileMenuOpen(false)} className="block px-4 py-2.5 text-sm text-blue-600 dark:text-blue-400 hover:bg-gray-50 dark:hover:bg-gray-700 font-medium">Sign Up Free</a>
                        </>
                      ) : null}
                      <div className="border-t border-gray-100 dark:border-gray-700 mt-1 pt-1">
                        <div className="px-4 py-2"><ThemeToggle /></div>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Compact stat strip */}
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-sm text-gray-500 dark:text-gray-400">
            <span className="flex items-center gap-1.5">
              <BookOpen size={14} className="text-gray-400" />
              <strong className="text-gray-700 dark:text-gray-200">{books.length}</strong>
              {books.length === 1 ? 'text' : 'texts'}
            </span>
            <span className="flex items-center gap-1.5">
              <HardDrive size={14} className="text-gray-400" />
              {isAuthenticated
                ? (quota && quota.storage_limit_bytes > 0
                    ? <><strong className="text-gray-700 dark:text-gray-200">{(quota.storage_bytes_used / (1024**3)).toFixed(2)} GB</strong> / {(quota.storage_limit_bytes / (1024**3)).toFixed(1)} GB</>
                    : <strong className="text-gray-700 dark:text-gray-200">Unlimited</strong>)
                : <><strong className="text-gray-700 dark:text-gray-200">{(storageUsage.used / 1024 / 1024).toFixed(1)} MB</strong> used locally</>
              }
            </span>
            <span className="flex items-center gap-1.5">
              <ImageIcon size={14} className="text-gray-400" />
              <strong className="text-gray-700 dark:text-gray-200">{isAuthenticated ? 'AI enabled' : '$2/mo free'}</strong>
            </span>
            {isAuthenticated ? (
              <Link
                href="/billing"
                className={`flex items-center gap-1 font-semibold text-xs px-2 py-0.5 rounded-full hover:opacity-80 transition-opacity ${
                  quota?.tier === 'pro'
                    ? 'bg-purple-100 dark:bg-purple-900/40 text-purple-700 dark:text-purple-300'
                    : 'bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400'
                }`}
              >
                {quota?.tier === 'pro' ? 'Pro' : 'Free'}
              </Link>
            ) : (
              <Link
                href="/auth/signup"
                className="flex items-center gap-1 font-semibold text-xs px-2 py-0.5 rounded-full bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:opacity-80 transition-opacity"
              >
                Free
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Hero section for non-authenticated users */}
      {isAuthenticated === false && books.length === 0 && (
        <div className="bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-500 text-white">
          <div className="container mx-auto px-4 py-7 text-center max-w-3xl">
            <h1 className="text-2xl sm:text-3xl font-bold mb-1.5">Read smarter with AI</h1>
            <p className="text-sm text-white/80 mb-4 max-w-lg mx-auto">
              Upload any book, article, or PDF — explanations, problem sets, flashcards, and audiobook narration in one place.
            </p>
            <div className="flex flex-wrap justify-center gap-2.5 mb-4">
              <a
                href="/auth/signup"
                onClick={() => track('upgrade_clicked', { source: 'hero-signup' })}
                className="px-4 py-1.5 bg-white text-indigo-700 rounded-full font-semibold text-sm hover:bg-gray-100 transition-colors shadow"
              >
                Get Started Free
              </a>
              <a href="/auth/login" className="px-4 py-1.5 bg-white/10 text-white rounded-full font-semibold text-sm hover:bg-white/20 transition-colors border border-white/20">
                Sign In
              </a>
            </div>
            {/* One wrapping row of chips, not a 2×3 grid: the grid was the bulk
                of the banner's height and the copy above already says it. */}
            <div className="flex flex-wrap justify-center gap-x-3 gap-y-1 text-xs text-white/85">
              {[
                { icon: '📖', label: 'AI chat' },
                { icon: '📝', label: 'Problem sets' },
                { icon: '🎭', label: 'Persona librarians' },
                { icon: '🔊', label: 'Narration' },
                { icon: '🌐', label: 'Translation' },
                { icon: '🧠', label: 'Flashcards' },
              ].map(f => (
                <span key={f.label} className="flex items-center gap-1">
                  <span>{f.icon}</span>
                  <span>{f.label}</span>
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      <div className="container mx-auto px-4 py-8">
        {/* Free Tier Notice */}
        {!isAuthenticated && (
          <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <div className="flex items-start gap-3">
              <HardDrive className="text-blue-600 flex-shrink-0 mt-0.5" size={20} />
              <div className="flex-1">
                <p className="text-sm font-medium text-blue-900">
                  You&apos;re using the <strong>Free Tier</strong> - texts stored in your browser
                </p>
                <p className="text-sm text-blue-700 mt-1">
                  Storage: {(storageUsage.used / 1024 / 1024).toFixed(2)} MB used locally
                </p>
                {storageUsage.percentage > 80 && (
                  <p className="text-sm text-orange-700 mt-2 font-medium">
                    ⚠️ Storage almost full! <a href="/auth/signup" className="underline">Upgrade to Pro</a> for unlimited cloud storage.
                  </p>
                )}
              </div>
              <a
                href="/auth/signup"
                onClick={() => track('upgrade_clicked', { source: 'free-tier-banner' })}
                className="btn btn-sm btn-primary whitespace-nowrap"
              >
                Upgrade to Cloud
              </a>
            </div>
          </div>
        )}



        {/* Error Message */}
        {error && (
          <div className="p-4 bg-red-50 border border-red-200 rounded-lg mb-6">
            <p className="text-red-600">{error}</p>
          </div>
        )}

        {/* Study / SRS badge */}
        {isAuthenticated && dueCardCount > 0 && (
          <Link
            href="/quiz"
            className="mb-6 flex items-center gap-3 p-4 bg-purple-50 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-800 rounded-xl hover:bg-purple-100 dark:hover:bg-purple-900/30 transition-colors"
          >
            <GraduationCap size={20} className="text-purple-600 dark:text-purple-400 flex-shrink-0" />
            <div className="flex-1">
              <p className="text-sm font-medium text-purple-900 dark:text-purple-200">
                {dueCardCount} flashcard{dueCardCount !== 1 ? 's' : ''} due for review
              </p>
              <p className="text-xs text-purple-600 dark:text-purple-400">Start today&apos;s study session →</p>
            </div>
          </Link>
        )}


        {/*
          * One search box, doing both jobs.
          *
          * There were two, a few centimetres apart, with the same icon and the
          * placeholders "Search all books…" and "Search books…" — reported as
          * a duplicate, which is how anybody would read it. They were not
          * duplicates: the header one searched INSIDE books through
          * /api/search and returned page snippets, and this one filters the
          * grid by title. The difference was real and completely invisible.
          *
          * So the header one is gone and its job moved here. Typing filters
          * the shelf as you type, which is instant and local, and the same
          * query goes to the server for matches inside the pages, which
          * appear underneath. Nothing was dropped; there is just one place to
          * type now.
          */}
        {(isAuthenticated || books.length > 0) && (
          <div className="mb-4">
            <div className="relative max-w-sm">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
              <input
                type="text"
                value={search}
                onChange={e => {
                  const q = e.target.value
                  setSearch(q)
                  /*
                   * The title filter is synchronous and the content search is
                   * not, deliberately. Filtering the shelf must not wait on a
                   * round trip — it is the answer most of the time — so the
                   * fetch is debounced underneath it and its results arrive
                   * when they arrive.
                   *
                   * Signed-in only: /api/search reads the user's pages, and an
                   * anonymous library lives in the browser where there is
                   * nothing for it to search.
                   */
                  if (!isAuthenticated) return
                  if (searchTimerRef.current) clearTimeout(searchTimerRef.current)
                  if (q.trim().length < 2) { setSearchResults([]); setSearching(false); return }
                  searchTimerRef.current = setTimeout(async () => {
                    setSearching(true)
                    try {
                      const res = await authedFetch(`/api/search?q=${encodeURIComponent(q.trim())}`)
                      const data = await res.json()
                      setSearchResults(data.results ?? [])
                    } catch { setSearchResults([]) }
                    finally { setSearching(false) }
                  }, 500)
                }}
                placeholder="Search your books and their pages…"
                className="input pl-9 w-full"
              />
            </div>
            {/* Type filter chips — shown when 2+ distinct types exist */}
            {(() => {
              /* The labels and colours live in lib/contentTypes.ts, typed
                 against the content_type union so a new one cannot be
                 forgotten, and with a fallback for values the database holds
                 that no union mentions. Both were literals here, covering ten
                 of twelve, which drew an empty chip for a chat or a manga. */
              const presentTypes = [...new Set(books.map(b => b.content_type).filter(Boolean))] as Book['content_type'][]
              if (presentTypes.length < 2) return null
              return (
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {presentTypes.map(t => (
                    <button
                      key={t}
                      onClick={() => setTypeFilter(tf => tf === t ? null : t)}
                      className={`text-xs px-2.5 py-0.5 rounded-full border transition-colors ${
                        typeFilter === t
                          ? 'bg-gray-900 dark:bg-gray-100 text-white dark:text-gray-900 border-transparent'
                          : `bg-white dark:bg-gray-800 ${chipForType(t)} hover:opacity-80`
                      }`}
                    >
                      {labelForType(t)}
                    </button>
                  ))}
                  {typeFilter && (
                    <button onClick={() => setTypeFilter(null)} className="text-xs px-2 py-0.5 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors">
                      ✕ clear
                    </button>
                  )}
                </div>
              )
            })()}
            {/* Inline search results — shown when search is active */}
            {search.trim() && (() => {
              const q = search.toLowerCase().trim()
              const fuzzy = (text: string, query: string) => {
                const t = text.toLowerCase()
                if (t.includes(query)) return true
                if (query.split(/\s+/).every(w => t.includes(w))) return true
                let qi = 0
                for (let i = 0; i < t.length && qi < query.length; i++) {
                  if (t[i] === query[qi]) qi++
                }
                return qi === query.length
              }
              const filtered = books.filter(b =>
                (fuzzy(b.title, q) || fuzzy(b.summary ?? '', q)) &&
                (!typeFilter || b.content_type === typeFilter)
              )
              return (
                <div className="mt-3">
                  {filtered.length === 0 ? (
                    <p className="text-sm text-gray-400 dark:text-gray-500 py-4">No results for &quot;{search}&quot;</p>
                  ) : (
                    <div className={`grid ${BOOK_GRID[cardSizes.books]} `}>
                      {filtered.map(book => (
                        <BookCard
                          key={book.id}
                          book={book}
                          size={cardSizes.books}
                          onDelete={handleDelete}
                          onPinToggled={(id, p) => setBooks(bs => bs.map(b => b.id === id ? { ...b, pinned: p } : b).sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0)))}
                          onRenamed={(id, t) => setBooks(bs => bs.map(b => b.id === id ? { ...b, title: t } : b))}
                          onReclassified={isAuthenticated ? (id, type) => setBooks(bs => bs.map(b => b.id === id ? { ...b, content_type: type } : b)) : undefined}
                        />
                      ))}
                    </div>
                  )}
                </div>
              )
            })()}

            {/*
              * Matches inside the pages, under the shelf rather than in a
              * dropdown over it.
              *
              * A dropdown was right when this lived in the header and had
              * nowhere else to go; here it would cover the books the same
              * query just filtered, which are the better answer most of the
              * time. Underneath, both are readable at once — the book you
              * meant, and the page you were thinking of.
              */}
            {isAuthenticated && search.trim().length >= 2 && (searching || searchResults.length > 0) && (
              <div className="mt-4">
                <p className="text-[11px] uppercase tracking-wide text-gray-400 dark:text-gray-500 mb-1.5 flex items-center gap-2">
                  Inside your books
                  {searching && <span className="spinner" style={{ width: 11, height: 11 }} />}
                </p>
                {searchResults.length > 0 && (
                  <div className="border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden max-h-72 overflow-y-auto bg-white dark:bg-gray-800">
                    {searchResults.map((r, i) => (
                      <a
                        key={i}
                        href={`/books/${r.bookId}?page=${r.page}`}
                        className="block px-3 py-2 hover:bg-gray-50 dark:hover:bg-gray-700 border-b border-gray-100 dark:border-gray-700 last:border-0"
                      >
                        <p className="text-xs font-medium text-gray-900 dark:text-gray-100 truncate">{r.bookTitle}</p>
                        <p className="text-[10px] text-gray-400">p.{r.page}</p>
                        <p className="text-xs text-gray-600 dark:text-gray-300 mt-0.5 line-clamp-2">{r.snippet}</p>
                      </a>
                    ))}
                  </div>
                )}
                {/* "Searching…" and "nothing in the pages" are different
                    answers, and the second is only true once the first is
                    over. Conflating them tells somebody their book does not
                    contain a word while the request is still in flight. */}
                {!searching && searchResults.length === 0 && (
                  <p className="text-xs text-gray-400 dark:text-gray-500">
                    Nothing inside the pages matched.
                  </p>
                )}
              </div>
            )}
          </div>
        )}

        {/* Layout customizer */}
        <div id="customize-panel" className="flex justify-end mb-2">
          <button
            onClick={() => setCustomizing(c => !c)}
            className={`text-xs flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg transition-colors ${customizing ? 'bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400' : 'text-gray-400 hover:text-gray-600 dark:hover:text-gray-300'}`}
          >
            <SlidersHorizontal size={13} /> Customize
          </button>
        </div>

        {customizing && (
          <div className="mb-6 p-4 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl">
            <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-3">Home layout</p>
            <div className="space-y-1">
              {sections.map((s, i) => (
                <div key={s.id} className="flex items-center gap-2">
                  <div className="flex flex-col">
                    <button onClick={() => moveSectionDir(s.id, -1)} disabled={i === 0} className="px-2 py-1.5 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 disabled:opacity-20 touch-manipulation">
                      <ChevronUp size={20} />
                    </button>
                    <button onClick={() => moveSectionDir(s.id, 1)} disabled={i === sections.length - 1} className="px-2 py-1.5 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 disabled:opacity-20 touch-manipulation">
                      <ChevronDown size={20} />
                    </button>
                  </div>
                  {/* Which band this section sits in. Without it the arrows look
                      broken: moving a section past a band boundary changes its
                      place in the flat list but it still renders under its own
                      heading, so the row appears not to have moved. Naming the
                      band makes that legible instead of mysterious. */}
                  <span className="w-12 flex-shrink-0 text-[10px] uppercase tracking-wide text-gray-400 dark:text-gray-500">
                    {GROUPS.find(g => g.id === SECTION_GROUP[s.id])?.label}
                  </span>
                  <button
                    onClick={() => updateSections(sections.map(x => x.id === s.id ? { ...x, visible: !x.visible } : x))}
                    className={`flex items-center gap-2 text-sm py-1 ${s.visible ? 'text-gray-800 dark:text-gray-200' : 'text-gray-400 dark:text-gray-600'}`}
                  >
                    {s.visible ? <Eye size={14} /> : <EyeOff size={14} />}
                    {s.label}
                  </button>
                </div>
              ))}
            </div>
            {isAuthenticated && (
              <div className="mt-3 pt-3 border-t border-gray-100 dark:border-gray-700">
                <button
                  onClick={() => {
                    const next = !autoCover
                    setAutoCover(next)
                    localStorage.setItem(AUTO_COVER_KEY, String(next))
                  }}
                  className={`flex items-center gap-2 text-sm py-1 ${autoCover ? 'text-gray-800 dark:text-gray-200' : 'text-gray-400 dark:text-gray-600'}`}
                >
                  <ImageIcon size={14} />
                  Auto-generate cover art when adding books
                </button>
              </div>
            )}
            <div className="mt-3 pt-3 border-t border-gray-100 dark:border-gray-700">
              <Link href="/settings" className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 transition-colors">
                <Settings size={14} />
                AI prompts &amp; reader preferences
                {Object.values(customPrompts).some(v => v?.trim()) && (
                  <span className="w-2 h-2 rounded-full bg-indigo-500 flex-shrink-0" title="Custom prompts active" />
                )}
              </Link>
            </div>
          </div>
        )}

        {/* Read / Play / Learn, as an accordion.

            The collapsed headers ARE the chooser — three rows naming what the
            app does, always visible, one of them open. That replaces the
            separate card row this started as: with the headers doing the
            choosing, cards above them said the same three things twice.

            At most one open, Read by default, remembered per browser. Clicking
            the open band collapses it, so all-collapsed is reachable: three
            headings and nothing else is the most compact this page gets.

            That state is stored as 'none' rather than by clearing the key. An
            absent key means "never chose" and should keep the Read default,
            while all-collapsed is a choice and has to survive a reload —
            clearing the key would make the two indistinguishable and quietly
            re-open Read on every visit.

            UNLIKE THE EARLIER VERSION, A BAND WITH NOTHING TO SHOW STILL
            RENDERS. When these were only groupings, an empty heading was
            clutter and got dropped. They are navigation now, so dropping
            "Learn" because nothing is due would remove the door to it — which
            is the problem this whole change exists to fix. An open band with no
            content says so in a line instead.

            THAT APPLIED TO EVERY BAND BUT ONE, AND THE EXCEPTION OUTLIVED ITS
            REASON. This line read
            `GROUPS.filter(g => g.id !== 'learn' || isAuthenticated === true)`,
            which hid the Learn band from every signed-out visitor — the exact
            thing the paragraph above argues against, one line below where it
            says it. Measured against production on 2026-12-24: three bands
            rendered signed out, Learn was not one of them, and /learn answers
            200 without a session. So the concept map and the tutor had no door
            on the home page for anybody who had not signed in yet, which is
            precisely the reader who needs one.

            The band is not empty for them either. `practice` is the only
            section in it and that section is auth-gated, but a band is its
            links as much as its sections — Practice, Tutor, Flashcards,
            Concept map and RPG mode all render regardless, and `empty` covers
            the rest. */}
        <div className="mb-8 divide-y divide-gray-200 dark:divide-gray-700 border-y border-gray-200 dark:border-gray-700">
          {GROUPS.map(group => {
            const open = openBand === group.id
            /* Kept as (config, node) pairs rather than bare nodes, because each
               one now needs its own heading and the heading comes from the
               config. `renderSection` still decides whether a section has
               anything to show — a null node is dropped exactly as before, so a
               collapsed heading never appears for a section that would have
               rendered nothing. */
            const rendered = sections
              .filter(s => SECTION_GROUP[s.id] === group.id)
              .map(s => ({ section: s, node: renderSection(s) }))
              .filter(r => !!r.node)
            /* Per-section headings only where there are at least two of them.
               A band holding one section — Play and Learn both do — would
               otherwise get a chevron directly under its own chevron, naming
               the same thing twice and making two clicks out of one. Read is
               the band with seven, and the band this was asked for. */
            const perSection = rendered.length > 1
            return (
              <div key={group.id}>
                <button
                  onClick={() => {
                    const next = open ? null : group.id
                    setOpenBand(next)
                    try { localStorage.setItem(BAND_KEY, next ?? 'none') } catch {}
                  }}
                  aria-expanded={open}
                  className="w-full flex items-baseline gap-2 text-left py-3 transition-colors hover:bg-gray-50 dark:hover:bg-gray-800/50"
                >
                  <ChevronDown
                    size={16}
                    className={`flex-shrink-0 mt-0.5 text-gray-400 transition-transform ${open ? '' : '-rotate-90'}`}
                  />
                  {group.id === 'read' && <BookOpen size={16} className="flex-shrink-0 mt-0.5 text-indigo-500" />}
                  {group.id === 'play' && <Shuffle size={16} className="flex-shrink-0 mt-0.5 text-fuchsia-500" />}
                  {group.id === 'learn' && <Sigma size={16} className="flex-shrink-0 mt-0.5 text-sky-500" />}
                  <span className={`font-bold ${open ? 'text-lg text-gray-900 dark:text-gray-100' : 'text-base text-gray-600 dark:text-gray-400'}`}>
                    {group.label}
                  </span>
                  <span className="text-xs text-gray-400 dark:text-gray-500 truncate">{group.blurb}</span>
                </button>

                {open && (
                  <div className="pb-6">
                    {/*
                      * THE TWO WAYS TO PUT SOMETHING ON THE SHELF.
                      *
                      * Buttons rather than two more entries in the quick-link
                      * row below, and only in this band. The row below is
                      * navigation — "here is where that lives" — and these two
                      * are the actions the band exists to make possible. The
                      * `Add a book` link that used to be in that row is gone,
                      * because the same destination offered twice four
                      * centimetres apart is the duplicate-search-box problem
                      * this page already had once.
                      *
                      * The librarian one is signed-in only, and so is the
                      * drawer it opens: MetaDrawer is mounted under
                      * `isAuthenticated` and the chat answers 401 without a
                      * session. A button that opened nothing would be worse
                      * than no button.
                      */}
                    {group.id === 'read' && (
                      <div className="flex flex-wrap items-center gap-2 mb-4 pl-8">
                        <Link href="/upload" className="btn btn-primary text-sm whitespace-nowrap">
                          <Plus size={16} className="mr-1.5" />
                          Add a book
                        </Link>
                        {isAuthenticated === true && (
                          <button
                            onClick={() => {
                              setMetaDrawerTab('chat')
                              /* Half a sentence, left for them to finish. The
                                 button cannot know what they want to read, and
                                 sending a generic "find me something" would
                                 spend a 20-second web search on a question
                                 nobody asked.

                                 A SEQUENCE rather than a text, because that is
                                 the thing this librarian can do that a search
                                 box cannot: it already holds the library and
                                 the practice state, so it can put the three or
                                 four it finds in an order and say what each one
                                 needs you to have read first. "Find me
                                 something" asks it to be a worse search
                                 engine. */
                              setMetaDrawerSeed('Pull together a reading sequence on ')
                              setMetaDrawerOpen(true)
                            }}
                            className="btn btn-secondary text-sm whitespace-nowrap"
                            title="Ask the librarian to pull together a reading sequence and add it for you"
                          >
                            <BookOpen size={16} className="mr-1.5" />
                            Pull together a reading sequence
                          </button>
                        )}
                      </div>
                    )}
                    {/* Quick links only when open. On a collapsed row they would
                        compete with the heading for the same click. */}
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mb-5 pl-8">
                      {group.links.map(l => (
                        <Link
                          key={l.href + l.label}
                          href={l.href}
                          className="flex items-center gap-1 text-xs text-indigo-600 dark:text-indigo-400 hover:underline"
                        >
                          {l.label} <ArrowRight size={11} />
                        </Link>
                      ))}
                    </div>
                    {rendered.length === 0 && (
                      <p className="pl-8 text-xs text-gray-400 dark:text-gray-500">{group.empty}</p>
                    )}
                    {rendered.length > 0 && !perSection && rendered.map(r => r.node)}
                    {rendered.length > 0 && perSection && rendered.map(({ section, node }) => {
                      const shut = collapsedSections.includes(section.id)
                      return (
                        <div key={section.id}>
                          <button
                            onClick={() => toggleSection(section.id)}
                            aria-expanded={!shut}
                            className="w-full flex items-center gap-1.5 text-left pl-8 py-1.5 group"
                          >
                            <ChevronDown
                              size={12}
                              className={`flex-shrink-0 text-gray-400 transition-transform ${shut ? '-rotate-90' : ''}`}
                            />
                            <span className="text-[11px] font-medium text-gray-500 dark:text-gray-400 group-hover:text-gray-700 dark:group-hover:text-gray-200 transition-colors">
                              {section.label}
                            </span>
                          </button>
                          {/* Unmounted rather than hidden with a class. These
                              are not inert markup — DiveBackIn calls an edge
                              function and the feed sections fetch — so a
                              display:none version of "collapsed" would still
                              pay for every section somebody shut precisely
                              because they did not want it. The cost is that
                              re-opening re-fetches, which is the right way
                              round: the section somebody is looking at is the
                              one worth a request. */}
                          {!shut && node}
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>

      {/* The home page's only outbound link to any of the four static pages.
          All of them were unreachable from here: /privacy was linked from
          signup and the extension page and nowhere else, /terms was linked from
          signup to a route that did not exist at all, and /about would have
          landed the same way. A line of small text rather than a real footer,
          because there is no third column to put in one.

          /games joined them on 2026-12-22 and is the one entry here that is not
          boilerplate. It was the only route to the two hosted games until the
          `hostedgames` section landed in the body on 2026-12-23; it stays
          because the section can be hidden from the layout editor and because
          the index is the page that describes both games, which two cards
          cannot. It sits next to /about rather than in the main nav because the
          games are guests on this origin, not part of the product the nav is
          advertising. */}
      <footer className="container mx-auto px-4 pb-10 pt-6 text-center text-xs text-gray-400 dark:text-gray-500">
        <Link href="/about" className="hover:text-gray-600 dark:hover:text-gray-300">What this is for</Link>
        <span className="mx-2">·</span>
        <Link href="/games" className="hover:text-gray-600 dark:hover:text-gray-300">Games</Link>
        <span className="mx-2">·</span>
        <Link href="/terms" className="hover:text-gray-600 dark:hover:text-gray-300">Terms</Link>
        <span className="mx-2">·</span>
        <Link href="/privacy" className="hover:text-gray-600 dark:hover:text-gray-300">Privacy</Link>
      </footer>

      {isAuthenticated && (
        <MetaDrawer
          books={books}
          isOpen={metaDrawerOpen}
          onClose={() => setMetaDrawerOpen(false)}
          dueCardCount={dueCardCount}
          openOnTab={metaDrawerTab}
          seedChat={metaDrawerSeed}
        />
      )}
    </div>
  )
}

