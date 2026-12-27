'use client'

import { useState } from 'react'
import Link from 'next/link'
import { BookPlus, Check, ExternalLink, Loader2, Search, Upload } from 'lucide-react'
import { hasRealAccount } from '@/lib/anonAuth'
import { classifyImport } from '@/lib/classifyImport'
import { importMarkdownAsBook } from '@/components/upload/importMarkdown'
import { importPdfAsBook } from '@/components/upload/importPdf'
import { STATUS_LABELS_SHORT, type ContentType } from '@/components/upload/types'

/**
 * A text the librarian found, and the button that puts it on the shelf.
 *
 * ── Why the ADD happens here and not in the route ─────────────────────────
 *
 * `importMarkdownAsBook` is the only audited way into the library: the
 * synthetic File the upload path expects, the anonymous/signed-in split, the
 * cover and the compression score fired without blocking. Every upload tab goes
 * through it. A server-side copy — which is what "the model adds it" would
 * require — would be a second way in, and it would drift from this one the week
 * after it was written. So the route returns a proposal as data and this
 * component performs the same import the Paste tab performs.
 *
 * The pressing is also the consent. The search behind the proposal is
 * `s.jina.ai`, which returns ten results for a query made of invented words,
 * and the fetch this button makes spends the reader's quota. Neither is a thing
 * to do on a model's say-so. See lib/librarian/acquisition.ts for the whole
 * argument.
 *
 * ── It is used by two surfaces and owned by neither ───────────────────────
 *
 * The home drawer and the floating dock both render it. It keeps its own busy,
 * error and done state rather than lifting any of it, because the only thing
 * either parent needs to know is nothing: an addition that succeeded is a row
 * in the library, which both of them re-read on their own schedule.
 */

export interface Proposal {
  /** Empty when no free copy was found. The card then offers other ways to get it. */
  url: string
  title: string
  author?: string
  why: string
  contentType: ContentType
}

/** One text, one card. The title stands in when there is no address. */
export const proposalKey = (p: Proposal) => p.url || p.title

/**
 * What /api/fetch-url can come back with, narrowed to what this can use.
 *
 * Three of its six shapes are not a text to read, and each one gets its own
 * sentence below rather than a shared "could not import". A feed and a PDF are
 * both perfectly good things to have found — they just finish somewhere else in
 * this app, and saying which is the difference between a dead end and a
 * redirection.
 */
type Fetched =
  | { type: 'webpage'; title?: string; markdown: string }
  | { type: 'youtube'; title?: string; markdown: string }
  | { type: 'wikipedia'; title?: string; markdown: string; revid?: number }
  | { type: 'rss' }
  | { type: 'pdf'; data: string; filename: string; title?: string }

/**
 * The content type to file it under.
 *
 * `classifyImport` sees the fetched type and the host, which are facts, and the
 * proposal's own answer is a judgement made from the title and the snippet. The
 * facts win where there are any — a Wikipedia article is one however it was
 * found, a Hacker News URL is a thread whatever it links to.
 *
 * 'essay' is the exception and is treated as no answer at all, because
 * `classifyImport` returns it BOTH as a positive answer (a transcript) and as
 * its default for any page it has no rule for, and the two are
 * indistinguishable from out here. Letting the default win would quietly refile
 * a paper the librarian correctly identified as a paper.
 */
function fileAs(fetchType: string, url: string, proposed: ContentType): ContentType {
  const derived = classifyImport({ fetchType, sourceUrl: url })
  if (!derived || derived === 'essay') return proposed
  return derived as ContentType
}

export default function AddProposal({ proposal, compact = false, onAsk }: {
  proposal: Proposal
  /** The dock is 22rem wide and the drawer is not. Type scale only. */
  compact?: boolean
  /** Send the librarian a message, for the card that needs a copy found. */
  onAsk?: (text: string) => void
}) {
  const [busy, setBusy] = useState<null | 'fetching' | 'importing'>(null)
  const [error, setError] = useState('')
  const [addedId, setAddedId] = useState<number | null>(null)
  /**
   * What the PDF extractor is up to, and how far through.
   *
   * Only ever set on the PDF branch. The other shapes are one request and one
   * insert and are over in a second or two, where a progress bar would be
   * noise; a PDF conversion runs for minutes and `booksQueries.upload` already
   * reports named stages through `onStatus`, so the card shows them rather
   * than inventing a spinner that says nothing.
   */
  const [stage, setStage] = useState('')
  const [pct, setPct] = useState(0)

  const add = async () => {
    setError('')
    setStage('')
    setPct(0)
    setBusy('fetching')
    try {
      /*
       * Plain `fetch`, matching UrlTab. /api/fetch-url identifies the caller
       * from COOKIES (`billableUser`) and not from the bearer token, so an
       * Authorization header would be decoration — and a reader who looked at
       * it would reasonably conclude the attribution depended on it.
       */
      const res = await fetch('/api/fetch-url', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: proposal.url }),
      })
      const data = await res.json() as Fetched & { error?: string }
      if (!res.ok) throw new Error(data.error ?? 'Could not fetch that page')

      if (data.type === 'rss') {
        throw new Error('That address is a feed, not a single text. Feeds belong in the '
          + 'suggested feed — add it under Settings → Feeds.')
      }
      /**
       * ── A PDF IS ADDED HERE NOW, NOT SENT TO THE UPLOAD PAGE ────────────
       *
       * This branch used to throw: "That is a PDF, which needs the extraction
       * step on the upload page. Open Upload and paste the link there." Which
       * was true in the sense that the extraction step lives there, and false
       * in every sense a reader cares about — the button was offered, they
       * pressed it, and what they got was homework. A paper is the single most
       * likely thing for a librarian asked to build a reading sequence to find,
       * so the shape that failed was the feature's main case.
       *
       * The extraction step is `booksQueries.upload` with a processing method,
       * and it is now reachable from here through the same helper the upload
       * tab uses — see components/upload/importPdf.ts for why that is a shared
       * module and not eight copied lines.
       *
       * The method is left at the default (Jina). A picker here would be the
       * upload page's PdfMethodSelector rendered inside a 22rem chat card, and
       * the reader who wants Mathpix for a maths-heavy paper is the reader who
       * already knows to go to the upload page and ask for it.
       */
      // A guest has a session, so they can reach this button, but their shelf
      // is the one in this browser. Saving to the database under a guest id
      // put the text somewhere no page ever showed them.
      const account = await hasRealAccount()

      if (data.type === 'pdf') {
        if (!account) {
          throw new Error('Adding a PDF from here needs a free account. Without one, open the '
            + 'link, save the file, and add it on the Upload page.')
        }
        setBusy('importing')
        const { id } = await importPdfAsBook({
          data: data.data,
          filename: data.filename,
          // Same precedence as the markdown path below: the fetched name beats
          // the proposed one, because the proposal's title was written before
          // anybody had seen the file.
          title: (data.title?.trim() || proposal.title).slice(0, 200),
          contentType: fileAs(data.type, proposal.url, proposal.contentType),
          source: 'librarian',
          sourceUrl: proposal.url,
          onStatus: s => setStage(STATUS_LABELS_SHORT[s] ?? 'Processing…'),
          onProgress: setPct,
        })
        setAddedId(id)
        return
      }
      /**
       * ── A FAILED EXTRACTION IS NOT A BOOK ───────────────────────────────
       *
       * This button is the one import nobody SEES before it happens. The
       * upload page prints "14,706 characters extracted" above its own Add
       * button, so a reader there can tell a whole article from a cookie
       * notice and simply not press it. From a chat card there is nothing to
       * look at: press, and whatever came back is on the shelf under a
       * plausible title.
       *
       * That is how book 697 happened. 257 characters of a hidden navigation
       * menu passed every check in the chain — the route answered 200, the
       * classifier gave it a type, the upload wrote it, `total_pages` came
       * out as 1 — and the reader opened a book whose entire text was
       * "184 communities for the curious". Nothing was broken; nothing had
       * asked whether this was a text.
       *
       * The floors in /api/fetch-url were raised for the two paths that
       * produced it, but this is the layer that should refuse ANYWAY: it is
       * the one that cannot be inspected first, it is downstream of all three
       * extractors, and it does not have to guess which one ran.
       *
       * 500 characters is about two paragraphs. The message says what was
       * found and where to look, because "that didn't work" leaves a reader
       * with nothing to do and the page itself is one click away.
       */
      const MIN_IMPORTABLE = 500
      const extracted = data.markdown?.trim() ?? ''
      if (!extracted) throw new Error('Nothing readable came back from that page')
      if (extracted.length < MIN_IMPORTABLE) {
        throw new Error(
          `Only ${extracted.length} characters came back from that page, which is a failed `
          + 'read rather than a short text — adding it would put a navigation menu on your '
          + 'shelf. Open the link to check, or try it on the Upload page, which can parse it '
          + 'a different way.',
        )
      }

      setBusy('importing')
      const { id } = await importMarkdownAsBook({
        markdown: data.markdown,
        // The fetched title beats the proposed one: it is the page's own, and
        // the proposal's was written before anybody had read the page. Falls
        // back when the fetch returns none.
        title: (data.title?.trim() || proposal.title).slice(0, 200),
        contentType: fileAs(data.type, proposal.url, proposal.contentType),
        useLocalStorage: !account,
        source: 'librarian',
        sourceUrl: proposal.url,
        wikiRevid: data.type === 'wikipedia' && data.revid ? String(data.revid) : undefined,
      })
      setAddedId(id)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not add that')
    } finally {
      setBusy(null)
    }
  }

  const text = compact ? 'text-[11px]' : 'text-xs'

  return (
    <div className="mt-1.5 rounded-xl border border-indigo-200 dark:border-indigo-900/60 bg-indigo-50/60 dark:bg-indigo-950/30 px-2.5 py-2">
      <p className={`font-semibold text-gray-800 dark:text-gray-100 ${compact ? 'text-xs' : 'text-sm'} leading-snug`}>
        {proposal.title}
        {proposal.author && <span className="font-normal text-gray-500 dark:text-gray-400"> · {proposal.author}</span>}
      </p>
      {proposal.why && (
        <p className={`${text} text-gray-600 dark:text-gray-300 mt-0.5 leading-relaxed`}>{proposal.why}</p>
      )}
      {/* The source, shown and clickable before anything is spent. A reader who
          recognises the host can decline without paying for the fetch, and one
          who does not can go and look. */}
      {proposal.url && <a
        href={proposal.url}
        target="_blank"
        rel="noopener noreferrer"
        className={`${text} text-indigo-600 dark:text-indigo-400 hover:underline inline-flex items-center gap-1 mt-1 break-all`}
      >
        {proposal.url.replace(/^https?:\/\/(www\.)?/, '').slice(0, 60)}
        <ExternalLink size={10} className="flex-shrink-0" />
      </a>}

      {addedId !== null ? (
        <div className="mt-2 flex items-center gap-2">
          <span className={`${text} text-green-700 dark:text-green-400 inline-flex items-center gap-1`}>
            <Check size={12} /> Added
          </span>
          <Link
            href={`/books/${addedId}`}
            className={`${text} font-medium text-indigo-600 dark:text-indigo-400 hover:underline`}
          >
            Open it →
          </Link>
        </div>
      ) : !proposal.url ? (
        <div className="mt-1.5">
          <p className={`${text} text-gray-500 dark:text-gray-400`}>No free copy found.</p>
          <div className="mt-1.5 flex flex-wrap gap-2">
            {onAsk && (
              <button
                onClick={() => onAsk(`Search the web for a full copy of "${proposal.title}"${proposal.author ? ` by ${proposal.author}` : ''} that I can add.`)}
                className={`tap-sm ${text}`}
              >
                <Search size={12} /> Search the web
              </button>
            )}
            <Link href="/upload" className={`tap-sm ${text}`}>
              <Upload size={12} /> Upload yours
            </Link>
          </div>
        </div>
      ) : (
        <button
          onClick={add}
          disabled={!!busy}
          className={`mt-2 inline-flex items-center gap-1.5 ${text} font-medium px-2.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white disabled:opacity-50 transition-colors`}
        >
          {busy ? <Loader2 size={12} className="animate-spin" /> : <BookPlus size={12} />}
          {/* Named steps rather than one spinner. The fetch can take twenty
              seconds on a JS-heavy page and the import is quick, so "Reading
              the page…" is the difference between waiting and wondering.
              `stage` overrides both on the PDF branch, where the extractor
              reports where it has got to and the whole thing runs for
              minutes — see `onStatus` above. */}
          {busy === 'importing' && stage
            ? stage
            : busy === 'fetching' ? 'Reading the page…' : busy === 'importing' ? 'Adding…' : 'Add to library'}
        </button>
      )}

      {/* The bar is for the PDF branch alone, which is the only one with a
          percentage to report. It appears once there is something true to say
          rather than sitting at zero for the first half-minute. */}
      {busy && pct > 0 && (
        <div className="mt-1.5">
          <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-1 overflow-hidden">
            <div
              className="bg-indigo-500 h-1 rounded-full transition-all duration-1000"
              style={{ width: `${Math.min(100, Math.round(pct))}%` }}
            />
          </div>
        </div>
      )}

      {error && (
        <p className={`${text} text-amber-700 dark:text-amber-400 mt-1.5 leading-relaxed`}>{error}</p>
      )}
    </div>
  )
}
