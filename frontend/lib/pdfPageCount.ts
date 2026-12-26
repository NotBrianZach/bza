/**
 * How many pages a PDF really has, read in the browser with pdfjs-dist.
 *
 * File size is no substitute: a scanned page can be a megabyte and a page of
 * text ten kilobytes, so a guess from bytes is wrong by a factor of ten in
 * both directions. Good enough for a rough price, not for deciding whether an
 * extractor is offered at all.
 *
 * Returns null when the file cannot be opened (encrypted, damaged, or the
 * worker script failed to load).
 */
export async function countPdfPages(file: Blob): Promise<number | null> {
  if (typeof window === 'undefined') return null
  try {
    const pdfjsLib = await import('pdfjs-dist')
    // Same CDN worker as lib/pdfImageExtractor.ts, for the same reason.
    pdfjsLib.GlobalWorkerOptions.workerSrc =
      `https://unpkg.com/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.mjs`
    const task = pdfjsLib.getDocument({ data: new Uint8Array(await file.arrayBuffer()) })
    const pages = (await task.promise).numPages
    void task.destroy()
    return pages
  } catch {
    return null
  }
}
