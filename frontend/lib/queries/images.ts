import { supabase } from '../supabase'
import type { PageImage } from './types'
import { buildCoverPrompt, isContentRefusal } from '../coverPrompt'
import { emitCoverReady, setCoverPending } from '../libraryEvents'

const FUNCTIONS_BASE =
  (process.env.NEXT_PUBLIC_FUNCTIONS_URL || process.env.NEXT_PUBLIC_SUPABASE_URL) +
  '/functions/v1'

// ===========================================

/** Convert a Supabase Storage URL or bare path to our CDN-cached /api/img/ proxy URL. */
export function toImgProxyUrl(url: string): string {
  // Already a proxy URL or local static URL
  if (url.startsWith('/api/img/') || url.startsWith('/classics/')) return url

  // Full Supabase storage URL (public, signed, or authenticated) → extract the bare path
  const supabaseMatch = url.match(/\/storage\/v1\/object\/(?:public|sign|authenticated)\/page-images\/([^?]+)/)
  if (supabaseMatch) return `/api/img/page-images/${supabaseMatch[1]}`

  // External URL (DALL-E, etc.) that isn't Supabase — pass through
  if (url.startsWith('http')) return url

  // Bare storage path (e.g. "user-uuid/123_page0_1234567890.png") — the edge function stores just the path
  return `/api/img/page-images/${url}`
}

/** What a cover is drawn from. A `Book` row satisfies it. */
export interface CoverSubject {
  id: number
  title: string
  summary?: string | null
  file_path?: string
}

export const imageQueries = {
  /**
   * List images for a book
   */
  async list(bookId: number): Promise<PageImage[]> {
    const { data, error } = await supabase
      .from('page_images')
      .select('*')
      .eq('book_id', bookId)
      .order('created_at', { ascending: false })

    if (error) throw error
    const images = data || []

    // Convert stored URLs to CDN-cached proxy URLs (bucket is private)
    for (const img of images) {
      if (img.image_url) img.image_url = toImgProxyUrl(img.image_url)
    }

    return images
  },

  /**
   * Generate an image for a page (calls Edge Function)
   */
  async generate(
    bookId: number,
    pageNum: number,
    prompt?: string
  ): Promise<PageImage> {
    const { data: { session } } = await supabase.auth.getSession()
    if (!session) throw new Error('Not authenticated')

    const response = await fetch(`${FUNCTIONS_BASE}/generate-image`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${session.access_token}`
      },
      body: JSON.stringify({
        bookId,
        pageNum,
        prompt,
        customStylePrompt: (() => { try { const p = JSON.parse(localStorage.getItem('bza-custom-prompts') ?? '{}'); return p['image'] || undefined } catch { return undefined } })(),
      })
    })

    if (!response.ok) {
      // The edge function answers { error }, never { message }. Reading only the
      // latter hid every reason, including "monthly quota reached".
      const error = await response.json().catch(() => ({}))
      throw new Error(error.error || error.message || 'Failed to generate image')
    }

    const result = await response.json()
    // Edge function wraps in { image, usage } — unwrap
    return result.image ?? result
  },

  /**
   * Delete an image
   */
  async delete(imageId: number): Promise<void> {
    // Get image to find URL
    const { data: image } = await supabase
      .from('page_images')
      .select('*')
      .eq('id', imageId)
      .single()

    if (!image) throw new Error('Image not found')

    // Delete from database
    const { error: dbError } = await supabase
      .from('page_images')
      .delete()
      .eq('id', imageId)

    if (dbError) throw dbError

    // Extract bare storage path and delete from storage
    const supabaseMatch = image.image_url.match(/\/storage\/v1\/object\/(?:public|sign|authenticated)\/page-images\/([^?]+)/)
    const storagePath = supabaseMatch ? supabaseMatch[1] : (
      // Bare path (no URL prefix) — use directly
      !image.image_url.startsWith('http') && !image.image_url.startsWith('/') ? image.image_url : null
    )

    if (storagePath) {
      await supabase.storage.from('page-images').remove([storagePath])
    }
  },

  /** Fetch the cover image URL for a book (page_num = 0), or null if none. */
  async getCover(bookId: number): Promise<string | null> {
    const { data } = await supabase
      .from('page_images')
      .select('image_url, source')
      .eq('book_id', bookId)
      .eq('page_num', 0)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle()
    if (!data?.image_url) return null
    return toImgProxyUrl(data.image_url)
  },

  /** The cover prompt for a book, built from its own text when that can be read. */
  async coverPromptFor(book: CoverSubject): Promise<string> {
    let content: string | null = null
    if (book.file_path && book.file_path !== 'local') {
      const { data } = await supabase.storage.from('books').download(book.file_path)
      content = data ? await data.text() : null
    }
    return buildCoverPrompt(book.title, book.summary, content)
  },

  /**
   * Generate a cover image for a book (stored as page_num = 0).
   *
   * When the image service refuses a prompt built from the text — a war memoir
   * or a murder can open in a way it will not draw — one more try is made from
   * the title alone. A refusal costs nothing, and a plain cover beats none.
   */
  async generateCover(book: CoverSubject, customPrompt?: string): Promise<PageImage> {
    setCoverPending(book.id, true)
    try {
      return await this.drawCover(book, customPrompt)
    } finally {
      setCoverPending(book.id, false)
    }
  },

  async drawCover(book: CoverSubject, customPrompt?: string): Promise<PageImage> {
    if (customPrompt) return this.generate(book.id, 0, customPrompt)
    const prompt = await this.coverPromptFor(book).catch(() => buildCoverPrompt(book.title, book.summary))
    try {
      return await this.generate(book.id, 0, prompt)
    } catch (err: any) {
      if (!isContentRefusal(err?.message ?? '')) throw err
      return this.generate(book.id, 0, buildCoverPrompt(book.title))
    }
  },
}

// ===========================================

export const AUTO_COVER_KEY = 'bza-auto-cover'

/**
 * On unless switched off. Both settings screens call this too: they used to
 * read "on unless 'false'" while the generator required 'true', so the switch
 * showed on and no cover was ever drawn for anybody who had not toggled it.
 */
export function autoCoverEnabled(): boolean {
  try { return localStorage.getItem(AUTO_COVER_KEY) !== 'false' } catch { return true }
}

/** Fire-and-forget: draw a cover for a text that was just added. */
export function maybeAutoCover(book: CoverSubject): void {
  if (typeof window === 'undefined' || !autoCoverEnabled()) return
  imageQueries.generateCover(book)
    .then(img => { if (img?.image_url) emitCoverReady(book.id, toImgProxyUrl(img.image_url)) })
    // Not shown to the reader: a text with no cover is still a text. Logged,
    // because an empty catch here once hid a retired image model for weeks.
    .catch(err => console.warn('[cover]', err?.message ?? err))
}

// ===========================================
