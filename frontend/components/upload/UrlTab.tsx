'use client'

import { aiFetch } from '@/lib/aiFetch'
import { useState, useRef, useEffect, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import { Youtube, Rss, Globe, Check, FileText, BookOpen } from 'lucide-react'
import { authedFetch } from '@/lib/authedFetch'
import { classifyImport } from '@/lib/classifyImport'
import { supabase } from '@/lib/supabase'
import { isSupadataUrl } from '@/lib/supadata'
import { importMarkdownAsBook } from './importMarkdown'
import { base64ToPdfFile, importPdfAsBook } from './importPdf'
/* `saveLocalBook`/`saveBookContent` went with the extracted body — the
   anonymous path lives in ./importMarkdown now, and this file no longer
   touches localStorage at all. `booksQueries`, `maybeAutoCover`,
   `maybeAutoScore` and `track` went the same way when the PDF branch moved to
   ./importPdf: between the two helpers, nothing in this file creates a book
   itself any more. */
import { PdfMethodSelector } from './PdfMethodSelector'
import {
  ContentType,
  CONTENT_TYPE_OPTIONS,
  FetchResult,
  ProcessingMethod,
  STATUS_LABELS_SHORT,
  STATUS_PROGRESS,
} from './types'

/**
 * A YouTube channel, as opposed to a single video.
 *
 * Both halves matter. Every youtube.com URL used to be forced down the
 * Supadata path, so pasting a channel asked for the transcript of a channel
 * and there was no way to follow one. But a *video* still belongs to Supadata,
 * so this has to exclude watch?v=, youtu.be, shorts, live and embed rather
 * than just matching the host.
 *
 * The server resolves such a URL to the channel's Atom feed; see
 * youtubeChannelFeedUrl in app/api/fetch-url/route.ts.
 */
export function isYouTubeChannelUrl(raw: string): boolean {
  let u: URL
  try { u = new URL(raw) } catch { return false }
  const host = u.hostname.replace(/^www\./, '')
  if (host !== 'youtube.com' && host !== 'm.youtube.com') return false
  if (u.searchParams.has('v')) return false
  if (/^\/(shorts|live|embed)\//.test(u.pathname)) return false
  return /^\/(@[^/]+|c\/[^/]+|user\/[^/]+|channel\/[^/]+)\/?$/.test(u.pathname)
}

interface UrlTabProps {
  useLocalStorage: boolean
  isPro: boolean
  title: string
  onTitleChange: (t: string) => void
  contentType: ContentType
  onContentTypeChange: (t: ContentType) => void
  onError: (msg: string | null) => void
  onSuccess?: () => void
}

export function UrlTab({
  useLocalStorage, isPro, title, onTitleChange, contentType, onContentTypeChange,
  onError, onSuccess,
}: UrlTabProps) {
  const router = useRouter()
  const [urlInput, setUrlInput] = useState('')
  const [isFetching, setIsFetching] = useState(false)
  const [isUploading, setIsUploading] = useState(false)
  const [uploadLabel, setUploadLabel] = useState('Uploading...')
  const [progress, setProgress] = useState(0)
  const [processingMethod, setProcessingMethod] = useState<ProcessingMethod>('jina')
  const [fetchResult, setFetchResult] = useState<FetchResult | null>(null)
  // Memoised: the selector re-reads the page count whenever this changes identity.
  const pdfFile = useMemo(
    () => fetchResult?.type === 'pdf' ? base64ToPdfFile(fetchResult.data, fetchResult.filename) : null,
    [fetchResult],
  )
  const [selectedRssItems, setSelectedRssItems] = useState<Set<number>>(new Set())
  const [urlMethod, setUrlMethod] = useState<'jina' | 'mathpix' | 'supadata'>('jina')
  // No `userId` here any more. /api/mathpix-status used to take one in the
  // query string and bill it unauthenticated; it reads the bearer token now.
  const [mathpixJob, setMathpixJob] = useState<{ pdfId: string } | null>(null)
  const [mathpixProgress, setMathpixProgress] = useState(0)
  const [mathpixMarkdown, setMathpixMarkdown] = useState<string | null>(null)
  const mathpixTimerRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const progressTimerRef = useRef<ReturnType<typeof setInterval> | null>(null)

  useEffect(() => {
    return () => {
      if (progressTimerRef.current) clearInterval(progressTimerRef.current)
      if (mathpixTimerRef.current) clearInterval(mathpixTimerRef.current)
    }
  }, [])

  const advanceProgress = (status: string) => {
    const target = STATUS_PROGRESS[status] ?? 0
    setProgress(prev => Math.max(prev, target))

    if (status === 'processing') {
      if (!progressTimerRef.current) {
        progressTimerRef.current = setInterval(() => {
          setProgress(prev => prev >= 70 ? prev : prev + (70 - prev) * 0.015)
        }, 1000)
      }
    } else {
      if (progressTimerRef.current) { clearInterval(progressTimerRef.current); progressTimerRef.current = null }
    }
  }

  const startMathpixPoll = (pdfId: string) => {
    if (mathpixTimerRef.current) clearInterval(mathpixTimerRef.current)
    mathpixTimerRef.current = setInterval(async () => {
      try {
        /*
         * `authedFetch`, which reads the session per call rather than closing
         * over a token. This poll can run for half an hour — longer than an
         * access token lives — so a captured one would start 401ing partway
         * through a conversion that is still going fine.
         */
        const res = await authedFetch(`/api/mathpix-status?pdfId=${encodeURIComponent(pdfId)}`)
        const data = await res.json()
        if (data.error) throw new Error(data.error)
        if (typeof data.progressPct === 'number' && data.progressPct > 0) setMathpixProgress(data.progressPct)
        if (data.status === 'completed') {
          clearInterval(mathpixTimerRef.current!)
          mathpixTimerRef.current = null
          setMathpixMarkdown(data.markdown)
          setMathpixProgress(100)
        }
      } catch (err: any) {
        clearInterval(mathpixTimerRef.current!)
        mathpixTimerRef.current = null
        onError(err.message)
        setMathpixJob(null)
      }
    }, 5_000)
  }

  const handleMathpixUrl = async () => {
    setIsFetching(true)
    onError(null)
    setMathpixJob(null)
    setMathpixMarkdown(null)
    setMathpixProgress(0)
    try {
      const { data: { session } } = await supabase.auth.getSession()
      if (!session) throw new Error('Sign in required for Mathpix processing')
      const res = await fetch('/api/mathpix-url', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: urlInput.trim(), authToken: session.access_token }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error ?? 'Mathpix submission failed')
      onTitleChange(data.title ?? 'Document')
      setMathpixJob({ pdfId: data.mathpixPdfId })
      startMathpixPoll(data.mathpixPdfId)
    } catch (err: any) {
      onError(err.message)
    } finally {
      setIsFetching(false)
    }
  }

  const handleFetchUrl = async () => {
    if (!urlInput.trim()) return
    if (urlMethod === 'mathpix') { handleMathpixUrl(); return }
    setIsFetching(true)
    setFetchResult(null)
    onError(null)
    try {
      const res = await aiFetch('/api/fetch-url', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: urlInput.trim(), method: urlMethod === 'supadata' ? 'supadata' : undefined }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error ?? 'Fetch failed')
      setFetchResult(data)
      if (data.type === 'rss') onTitleChange(data.feedTitle ?? '')
      else onTitleChange(data.title ?? '')
      /**
       * One classifier, shared with /api/extension/import.
       *
       * This used to branch on the fetch type alone — pdf, wikipedia, youtube
       * — and three of the six types /api/fetch-url can return had no branch
       * at all, so they kept the picker's initial 'fiction'. `webpage` is the
       * common case, which is how 61 of the library's 79 fiction books came to
       * have a source_url.
       *
       * It also knew nothing about the URL, while the extension route decided
       * on the URL and knew nothing about the fetch type. The same Hacker News
       * link became a forum_thread one way and a novel the other. Both now ask
       * lib/classifyImport, which sees both signals.
       */
      const derived = classifyImport({ fetchType: data.type, sourceUrl: urlInput.trim() })
      if (derived) onContentTypeChange(derived as ContentType)
      setSelectedRssItems(new Set())
    } catch (err: any) {
      onError(err.message)
    } finally {
      setIsFetching(false)
    }
  }

  const handleImportMarkdown = async (
    markdown: string,
    importTitle: string,
    extra?: { wikiRevid?: string; sourceUrl?: string }
  ) => {
    if (!importTitle.trim()) { onError('Please enter a title'); return }
    onError(null)
    setIsUploading(true)
    try {
      /*
       * The body of this moved to ./importMarkdown when the Paste tab wanted
       * it too. What stayed is the part that is genuinely this component's:
       * the error surface, the busy flag and where to go next. The analytics
       * source stays `import` so the existing `import-local` / `import-remote`
       * events keep their names and the history before this refactor is still
       * one series.
       */
      const { id } = await importMarkdownAsBook({
        markdown,
        title: importTitle,
        contentType,
        useLocalStorage,
        source: 'import',
        sourceUrl: extra?.sourceUrl,
        wikiRevid: extra?.wikiRevid,
      })
      onSuccess ? onSuccess() : (router.push(`/books/${id}`), router.refresh())
    } catch (err: any) {
      onError(err.message || 'Import failed')
    } finally {
      setIsUploading(false)
    }
  }

  const handleImportPdf = async () => {
    if (!fetchResult || fetchResult.type !== 'pdf') return
    if (!title.trim()) { onError('Please enter a title'); return }
    onError(null)
    setIsUploading(true)
    setProgress(0)
    try {
      /*
       * The body of this moved to ./importPdf when the librarian's proposal
       * card wanted it too — the same move `handleImportMarkdown` made to
       * ./importMarkdown, for the same reason and with the same split. What
       * stayed is this component's own: the two progress displays, the error
       * surface and where to go next.
       *
       * `sourceUrl` is new and was simply missing. Every other import path in
       * this file records where the text came from; the PDF one did not, so a
       * paper imported by URL had no `source_url` — which is the column the
       * librarian's duplicate check reads, so it would cheerfully offer the
       * reader a paper they already had.
       */
      const { id } = await importPdfAsBook({
        data: fetchResult.data,
        filename: fetchResult.filename,
        title: title.trim(),
        contentType,
        processingMethod,
        sourceUrl: urlInput.trim() || undefined,
        source: 'pdf',
        onStatus: s => { setUploadLabel(STATUS_LABELS_SHORT[s] ?? 'Processing...'); advanceProgress(s) },
        onProgress: pct => {
          if (progressTimerRef.current) { clearInterval(progressTimerRef.current); progressTimerRef.current = null }
          setProgress(prev => Math.max(prev, 15 + Math.round(pct * 55 / 100)))
        },
      })
      onSuccess ? onSuccess() : (router.push(`/books/${id}`), router.refresh())
    } catch (err: any) {
      onError(err.message || 'Import failed')
    } finally {
      if (progressTimerRef.current) { clearInterval(progressTimerRef.current); progressTimerRef.current = null }
      setIsUploading(false)
    }
  }

  const handleImportRss = async () => {
    if (!fetchResult || fetchResult.type !== 'rss') return
    const items = fetchResult.items.filter((_, i) => selectedRssItems.has(i))
    if (items.length === 0) { onError('Select at least one article'); return }
    const combined = items.map(item => `# ${item.title}\n\n${item.content}`).join('\n\n---\n\n')
    await handleImportMarkdown(combined, title.trim() || fetchResult.feedTitle, { sourceUrl: urlInput.trim() })
  }

  return (
    <div className="space-y-4">
      <div>
        {/* The social hosts are named because they already WORKED and nobody
            could tell. `isSupadataUrl` has matched tiktok/twitter/x/instagram
            since the Supadata integration landed, /api/fetch-url routes them,
            and the key is set — but this label stopped at "or YouTube", so the
            only way to discover it was to paste a link on a hunch.

            VERIFIED, so the label is a claim I checked rather than one I read
            off the host list: x.com/jack/status/20 comes back with the tweet,
            the author, the timestamp and the reply thread. It arrives noisy —
            two duplicated Log in/Sign up blocks and raw engagement counts —
            which is why the wording promises the post rather than a clean
            read.

            NOT verified: TikTok and Instagram. Both need a real public post
            URL to test and I could not obtain one without an account — the
            TikTok profile page serves no video list to a non-browser client.
            They are routed and they are named here because a failure is
            legible (fetch-url throws "No readable content found at this URL"),
            but if either is ever reported broken, start by believing it. */}
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
          URL <span className="font-normal text-gray-400 dark:text-gray-500">(PDF, Wikipedia, webpage, RSS feed, YouTube, or an X / TikTok / Instagram post)</span>
        </label>
        <div className="flex gap-2">
          <input
            type="url"
            value={urlInput}
            onChange={e => {
              const v = e.target.value
              setUrlInput(v); setFetchResult(null); setMathpixJob(null); setMathpixMarkdown(null)
              /* Auto-switch to Supadata for YouTube/social URLs — except a
                 YouTube channel, which is a feed rather than a transcript.

                 `isSupadataUrl` rather than a literal host list, and that is
                 the point of touching this at all: the same six hosts were
                 written out HERE, again thirty lines below, and a third time
                 as SUPADATA_HOSTS in lib/supadata.ts — which is the list the
                 SERVER actually routes on. Adding a platform meant editing
                 three places, and missing one of the two here would hand the
                 server a url the client did not mark, which fails as a
                 webpage parse rather than as anything legible. The label
                 above would have been a fourth copy. */
              if (!isYouTubeChannelUrl(v) && isSupadataUrl(v)) setUrlMethod('supadata')
            }}
            onKeyDown={e => e.key === 'Enter' && handleFetchUrl()}
            placeholder="https://…"
            className="input flex-1"
            disabled={isFetching || isUploading}
          />
          <button
            type="button"
            onClick={handleFetchUrl}
            disabled={!urlInput.trim() || isFetching || isUploading}
            className="btn btn-primary px-4 disabled:opacity-50"
          >
            {isFetching ? <span className="spinner" /> : 'Fetch'}
          </button>
        </div>
        {(() => {
          // Second copy of the same question, now asking the same function.
          const requiresSupadata = !isYouTubeChannelUrl(urlInput) && isSupadataUrl(urlInput)
          return (
        <div className="mt-2 flex items-center gap-2">
          <span className="text-xs text-gray-500 dark:text-gray-400">Parse with:</span>
          <div className="flex rounded-md overflow-hidden border border-gray-200 dark:border-gray-600 text-xs">
            <button
              type="button"
              disabled={requiresSupadata}
              onClick={() => setUrlMethod('jina')}
              className={`px-2.5 py-1 transition-colors ${requiresSupadata ? 'opacity-40 cursor-not-allowed bg-white dark:bg-gray-700 text-gray-400' : urlMethod === 'jina' ? 'bg-indigo-500 text-white' : 'bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-600'}`}
            >
              Jina
            </button>
            <button
              type="button"
              onClick={() => setUrlMethod('supadata')}
              className={`px-2.5 py-1 border-l border-gray-200 dark:border-gray-600 transition-colors ${urlMethod === 'supadata' || requiresSupadata ? 'bg-indigo-500 text-white' : 'bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-600'}`}
            >
              Supadata {requiresSupadata && '(required)'}
            </button>
            <button
              type="button"
              disabled={requiresSupadata}
              onClick={() => setUrlMethod('mathpix')}
              className={`px-2.5 py-1 border-l border-gray-200 dark:border-gray-600 transition-colors ${requiresSupadata ? 'opacity-40 cursor-not-allowed bg-white dark:bg-gray-700 text-gray-400' : urlMethod === 'mathpix' ? 'bg-indigo-500 text-white' : 'bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-600'}`}
            >
              Mathpix
            </button>
          </div>
          {(urlMethod === 'supadata' || requiresSupadata) && (
            <span className="text-xs text-amber-600 dark:text-amber-400">{requiresSupadata ? 'This URL requires Supadata' : 'For YouTube transcripts & paywalled content'}</span>
          )}
          {urlMethod === 'mathpix' && !requiresSupadata && (
            <span className="text-xs text-amber-600 dark:text-amber-400">Best for math-heavy PDF URLs (arxiv, textbooks)</span>
          )}
        </div>
          )
        })()}
      </div>

      {/* PDF result preview */}
      {fetchResult && fetchResult.type === 'pdf' && (
        <div className="border border-gray-200 dark:border-gray-600 rounded-lg p-4 space-y-3">
          <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
            <FileText size={15} className="text-red-500" />
            <span>PDF · {fetchResult.filename}</span>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Title</label>
            <input type="text" value={title} onChange={e => onTitleChange(e.target.value)} className="input" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Content Type</label>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2">
              {CONTENT_TYPE_OPTIONS.map(({ value, label, desc }) => (
                <button key={value} type="button" onClick={() => onContentTypeChange(value)}
                  className={`p-2.5 rounded-lg border-2 text-left transition-colors text-sm ${contentType === value ? 'border-primary-500 bg-primary-50 text-primary-700 dark:bg-primary-900/20 dark:text-primary-300' : 'border-gray-200 dark:border-gray-600 hover:border-gray-300 text-gray-700 dark:text-gray-300'}`}>
                  <div className="font-medium text-xs">{label}</div>
                  <div className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{desc}</div>
                </button>
              ))}
            </div>
          </div>
          {pdfFile && <PdfMethodSelector
            method={processingMethod}
            onChange={setProcessingMethod}
            isPro={isPro}
            file={pdfFile}
          />}
          <button
            type="button"
            onClick={handleImportPdf}
            disabled={isUploading || !title.trim()}
            className="btn btn-primary w-full disabled:opacity-50"
          >
            {isUploading ? <><span className="spinner mr-2" />{uploadLabel}</> : 'Add to Library'}
          </button>
          {isUploading && (
            <div>
              <div className="flex justify-between text-xs text-gray-500 mb-1">
                <span>{uploadLabel}</span><span>{Math.round(progress)}%</span>
              </div>
              <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-1.5 overflow-hidden">
                <div className="bg-primary-500 h-1.5 rounded-full transition-all duration-1000" style={{ width: `${progress}%` }} />
              </div>
            </div>
          )}
        </div>
      )}

      {/* Wikipedia result preview */}
      {fetchResult && fetchResult.type === 'wikipedia' && (
        <div className="border border-blue-200 dark:border-blue-700 rounded-lg p-4 space-y-3">
          <div className="flex items-center gap-2 text-sm">
            <BookOpen size={15} className="text-blue-600 dark:text-blue-400" />
            <span className="text-blue-700 dark:text-blue-300 font-medium">Wikipedia</span>
            <span className="text-gray-400 dark:text-gray-500">· {fetchResult.lang.toUpperCase()} · rev {fetchResult.revid}</span>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Title</label>
            <input type="text" value={title} onChange={e => onTitleChange(e.target.value)} className="input" />
          </div>
          {fetchResult.summary && (
            <p className="text-sm text-gray-500 dark:text-gray-400 italic line-clamp-3">{fetchResult.summary}</p>
          )}
          <p className="text-xs text-gray-400 dark:text-gray-500">{fetchResult.markdown.length.toLocaleString()} characters · revision tracked for update alerts</p>
          <button
            type="button"
            onClick={() => handleImportMarkdown(
              fetchResult.markdown, title,
              { wikiRevid: String(fetchResult.revid), sourceUrl: `https://${fetchResult.lang}.wikipedia.org/wiki/${fetchResult.articleKey}` }
            )}
            disabled={isUploading}
            className="btn btn-primary w-full"
          >
            {isUploading ? <><span className="spinner mr-2" />Importing…</> : 'Add to Library'}
          </button>
        </div>
      )}

      {/* Webpage / YouTube result preview */}
      {fetchResult && (fetchResult.type === 'youtube' || fetchResult.type === 'webpage') && (
        <div className="border border-gray-200 dark:border-gray-600 rounded-lg p-4 space-y-3">
          <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
            {fetchResult.type === 'youtube' ? <Youtube size={15} className="text-red-500" /> : <Globe size={15} className="text-blue-500" />}
            {fetchResult.type === 'youtube' ? `YouTube · ${fetchResult.channelName}` : 'Webpage'}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Title</label>
            <input type="text" value={title} onChange={e => onTitleChange(e.target.value)} className="input" />
          </div>
          {fetchResult.type === 'webpage' && fetchResult.description && (
            <p className="text-sm text-gray-500 dark:text-gray-400 italic line-clamp-2">{fetchResult.description}</p>
          )}
          <p className="text-xs text-gray-400 dark:text-gray-500">{fetchResult.markdown.length.toLocaleString()} characters extracted</p>
          <button
            type="button"
            onClick={() => handleImportMarkdown(fetchResult.markdown, title, { sourceUrl: urlInput.trim() })}
            disabled={isUploading}
            className="btn btn-primary w-full"
          >
            {isUploading ? <><span className="spinner mr-2" />Importing…</> : 'Add to Library'}
          </button>
        </div>
      )}

      {/* RSS feed results */}
      {fetchResult && fetchResult.type === 'rss' && (
        <div className="border border-gray-200 dark:border-gray-600 rounded-lg overflow-hidden">
          <div className="flex items-center gap-2 px-4 py-3 bg-gray-50 dark:bg-gray-700 border-b border-gray-200 dark:border-gray-600">
            <Rss size={15} className="text-orange-500" />
            <span className="font-medium text-sm text-gray-900 dark:text-gray-100">{fetchResult.feedTitle}</span>
            <span className="ml-auto text-xs text-gray-400">{fetchResult.items.length} articles</span>
          </div>
          <div className="max-h-64 overflow-y-auto divide-y divide-gray-100 dark:divide-gray-700">
            {fetchResult.items.map((item, i) => (
              <label key={i} className="flex items-start gap-3 px-4 py-2.5 hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer">
                <input
                  type="checkbox"
                  className="mt-0.5 shrink-0"
                  checked={selectedRssItems.has(i)}
                  onChange={e => {
                    const next = new Set(selectedRssItems)
                    e.target.checked ? next.add(i) : next.delete(i)
                    setSelectedRssItems(next)
                  }}
                />
                <div className="min-w-0">
                  <p className="text-sm font-medium text-gray-900 dark:text-gray-100 break-words">{item.title}</p>
                  {item.date && <p className="text-xs text-gray-400 dark:text-gray-500">{new Date(item.date).toLocaleDateString()}</p>}
                </div>
                {selectedRssItems.has(i) && <Check size={14} className="text-primary-500 shrink-0 mt-0.5 ml-auto" />}
              </label>
            ))}
          </div>
          <div className="px-4 py-3 border-t border-gray-200 dark:border-gray-600 space-y-2">
            <div className="flex gap-2 text-xs text-gray-400">
              <button type="button" onClick={() => setSelectedRssItems(new Set(fetchResult.items.map((_, i) => i)))} className="hover:text-gray-600">Select all</button>
              <span>·</span>
              <button type="button" onClick={() => setSelectedRssItems(new Set())} className="hover:text-gray-600">Clear</button>
              <span className="ml-auto">{selectedRssItems.size} selected</span>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Book title</label>
              <input type="text" value={title} onChange={e => onTitleChange(e.target.value)} className="input text-sm py-1.5" />
            </div>
            <button
              type="button"
              onClick={handleImportRss}
              disabled={isUploading || selectedRssItems.size === 0}
              className="btn btn-primary w-full disabled:opacity-50"
            >
              {isUploading ? <><span className="spinner mr-2" />Importing…</> : `Import ${selectedRssItems.size || ''} Article${selectedRssItems.size !== 1 ? 's' : ''}`}
            </button>
          </div>
        </div>
      )}

      {/* Mathpix URL — processing */}
      {mathpixJob && !mathpixMarkdown && (
        <div className="border border-gray-200 dark:border-gray-600 rounded-lg p-4 space-y-3">
          <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300">
            <span className="spinner" />
            {mathpixProgress > 0
              ? `Processing with Mathpix… ${mathpixProgress}%`
              : 'Submitted to Mathpix — processing usually takes 1–3 min…'}
          </div>
          {mathpixProgress > 0 && (
            <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-1.5 overflow-hidden">
              <div className="bg-indigo-500 h-1.5 rounded-full transition-all duration-500" style={{ width: `${mathpixProgress}%` }} />
            </div>
          )}
        </div>
      )}

      {/* Mathpix URL — done */}
      {mathpixMarkdown && (
        <div className="border border-green-200 dark:border-green-800 rounded-lg p-4 space-y-3">
          <div className="flex items-center gap-2 text-sm text-green-700 dark:text-green-400">
            <Check size={15} />
            Mathpix done · {mathpixMarkdown.length.toLocaleString()} characters extracted
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Title</label>
            <input type="text" value={title} onChange={e => onTitleChange(e.target.value)} className="input" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Content Type</label>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2">
              {CONTENT_TYPE_OPTIONS.map(({ value, label, desc }) => (
                <button key={value} type="button" onClick={() => onContentTypeChange(value)}
                  className={`p-2.5 rounded-lg border-2 text-left transition-colors text-sm ${contentType === value ? 'border-primary-500 bg-primary-50 text-primary-700 dark:bg-primary-900/20 dark:text-primary-300' : 'border-gray-200 dark:border-gray-600 hover:border-gray-300 text-gray-700 dark:text-gray-300'}`}>
                  <div className="font-medium text-xs">{label}</div>
                  <div className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{desc}</div>
                </button>
              ))}
            </div>
          </div>
          <button
            type="button"
            onClick={() => handleImportMarkdown(mathpixMarkdown, title, { sourceUrl: urlInput.trim() })}
            disabled={isUploading || !title.trim()}
            className="btn btn-primary w-full disabled:opacity-50"
          >
            {isUploading ? <><span className="spinner mr-2" />Importing…</> : 'Add to Library'}
          </button>
        </div>
      )}
    </div>
  )
}
