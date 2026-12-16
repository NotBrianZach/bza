import { booksQueries } from '@/lib/queries'
import { maybeAutoCover } from '@/lib/queries/images'
import { maybeAutoScore } from '@/lib/queries/scores'
import { track } from '@/lib/analytics'
import { emitBookAdded } from '@/lib/libraryEvents'
import type { ContentType, ProcessingMethod } from './types'

/**
 * A fetched PDF, on the shelf.
 *
 * ── WHY THIS IS A MODULE AND NOT A METHOD ON UrlTab ───────────────────────
 *
 * The same reason `./importMarkdown.ts` is one. It was the body of
 * `UrlTab.handleImportPdf` and it had to stop living there the moment a second
 * surface wanted it: the librarian's proposal cards
 * (`components/librarian/AddProposal.tsx`) could offer a PDF and then had
 * nothing to do with it, so the button said "That is a PDF, which needs the
 * extraction step on the upload page" and sent the reader off to paste the URL
 * into a form by hand. The extraction step is right here — it is
 * `booksQueries.upload` with a `processingMethod` — and the only thing the
 * card was missing was this function.
 *
 * Copying the eight lines into AddProposal was the alternative, and a second
 * way into the library always starts out looking like eight lines: the cover,
 * the compression score, the analytics name and the base64 decode all have to
 * agree with the upload tab's version, or a book added from a chat card
 * differs from the same book added from the upload page. They would have
 * drifted on the first of them to change.
 *
 * ── THE DECODE IS NOT A ONE-LINER WORTH INLINING ──────────────────────────
 *
 * `/api/fetch-url` returns a PDF as base64 because a JSON body cannot carry
 * bytes, and `booksQueries.upload` takes a `File` because every other way into
 * the library is one. The loop below is the join between those two facts, and
 * it is the part most likely to be written subtly differently a second time —
 * `atob` gives a binary string, and anything that treats it as text loses the
 * high bytes and produces a corrupt PDF that only fails at the extractor.
 */
export function base64ToPdfFile(base64: string, filename: string): File {
  const binary = atob(base64)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i)
  return new File([new Blob([bytes], { type: 'application/pdf' })], filename, {
    type: 'application/pdf',
  })
}

/** Bytes in a base64 string, without decoding it, for the size-based advice. */
export function base64ByteLength(base64: string): number {
  return Math.round(base64.length * 3 / 4)
}

export async function importPdfAsBook(opts: {
  /** The base64 payload from /api/fetch-url's `pdf` shape. */
  data: string
  filename: string
  title: string
  contentType: ContentType
  /**
   * Which extractor. Defaults to `jina`, matching the upload tab's own default
   * rather than being chosen here — a reader who picked Mathpix on the upload
   * page and got Jina from a chat card would have no way to know why the maths
   * came out differently.
   */
  processingMethod?: ProcessingMethod
  sourceUrl?: string
  /**
   * Analytics only — which surface the PDF came from.
   *
   * Used VERBATIM as the `source` dimension rather than having a suffix added,
   * so `'pdf'` from the URL tab keeps the series it has always written and the
   * history either side of this refactor is still one line on a chart. The
   * markdown helper suffixes because it genuinely has two destinations
   * (`-local` / `-remote`); this one has only the signed-in path.
   */
  source: string
  /** Named extraction steps. A PDF conversion runs for minutes, not seconds. */
  onStatus?: (status: string) => void
  onProgress?: (pct: number) => void
}): Promise<{ id: number }> {
  const title = opts.title.trim()
  if (!title) throw new Error('Please enter a title')

  const file = base64ToPdfFile(opts.data, opts.filename)

  const book = await booksQueries.upload(file, {
    title,
    articleType: opts.contentType,
    processingMethod: opts.processingMethod ?? 'jina',
    sourceUrl: opts.sourceUrl,
    onStatus: opts.onStatus,
    onProgress: opts.onProgress,
  })

  /*
   * Fired and not awaited, exactly as `importMarkdownAsBook` does. A book with
   * no cover is a book, and after a conversion that may have taken two minutes
   * the last thing to do is hold the reader for a thumbnail.
   */
  maybeAutoCover(book.id, title)
  booksQueries.getContent(book.file_path).then(c => maybeAutoScore(book.id, c)).catch(() => {})
  track('book_upload', { source: opts.source, content_type: opts.contentType })
  emitBookAdded(book.id)
  return { id: book.id }
}
