'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { picturebookQueries, PICTUREBOOK_PRESETS, PicturebookPreset, PicturebookProvider, PicturebookRun } from '@/lib/supabase-queries'
import { supabase } from '@/lib/supabase'
import { authedFetch } from '@/lib/authedFetch'

export interface PbRunStatus {
  status: string
  done: number
  total: number
  error?: string
}

export interface UsePicturebookReturn {
  // State
  preset: PicturebookPreset
  contentFilter: string
  provider: PicturebookProvider
  imageModel: string
  analysisModel: string
  guidance: string
  showAdvanced: boolean
  runStatus: PbRunStatus | null
  isGenerating: boolean

  // Setters
  setPreset: (p: PicturebookPreset) => void
  setContentFilter: (f: string) => void
  setProvider: (p: PicturebookProvider) => void
  setImageModel: (m: string) => void
  setAnalysisModel: (m: string) => void
  setGuidance: (g: string) => void
  setShowAdvanced: (v: boolean) => void

  // Actions
  generate: () => Promise<{ result?: string; reload?: boolean }>
  retryFailed: () => Promise<void>
  cancel: () => Promise<void>

  // WebGPU
  generateWebGPU: () => Promise<{ result?: string; reload?: boolean }>
}

const MAX_RETRIES = 10

export function usePicturebook(bookId: number): UsePicturebookReturn {
  const [preset, setPreset] = useState<PicturebookPreset>('literary')
  const [contentFilter, setContentFilter] = useState('moderate')
  const [provider, setProvider] = useState<PicturebookProvider>('openrouter')
  const [imageModel, setImageModel] = useState('black-forest-labs/flux.2-pro')
  const [analysisModel, setAnalysisModel] = useState('deepseek/deepseek-chat-v3')
  const [guidance, setGuidance] = useState('')
  const [showAdvanced, setShowAdvanced] = useState(false)
  const [runStatus, setRunStatus] = useState<PbRunStatus | null>(null)
  const [isGenerating, setIsGenerating] = useState(false)

  // Auto-switch analysis model and content filter when preset changes
  const handleSetPreset = useCallback((p: PicturebookPreset) => {
    setPreset(p)
    const presetInfo = PICTUREBOOK_PRESETS[p]
    if (presetInfo) setContentFilter(presetInfo.contentFilter)
    /*
     * Use an uncensored model for permissive presets.
     *
     * THIRD id in this one line. `nousresearch/hermes-3-llama-3.1-405b` went
     * 404, was replaced by `anthracite-org/magnum-v4-72b`, and that went 404
     * too on 2026-12-13. Each time, choosing Romantic or Horror silently
     * selected a model that could not be called, and the failure arrived at
     * generation time rather than at the click — which is why nobody noticed
     * until somebody ran scripts/check-models.mjs.
     *
     * Dolphin Venice is the current one, confirmed by a live translation call.
     * It is first in TRANSLATE_MODELS' uncensored group, which now carries two
     * entries precisely so this line has somewhere to go next time.
     *
     * If you are here because this 404'd again: the fix is the id below AND
     * the group in lib/supabase-queries.ts, which a reader of either file
     * alone will miss.
     */
    if (p === 'romantic' || p === 'horror') setAnalysisModel('cognitivecomputations/dolphin-mistral-24b-venice-edition')
    else if (p === 'custom') { /* keep current model selection */ }
    /* Still V3 rather than the V4 now offered elsewhere: this is a default
       that runs without anyone choosing it, and V4's ~40 tokens of preamble
       return `content: null` instead of partial text if a caller's max_tokens
       is tight. Worth moving deliberately, with the picturebook path's budgets
       checked, rather than as part of a list update. */
    else setAnalysisModel('deepseek/deepseek-chat-v3')
  }, [])

  // Refs for latest values — avoids stale closures in callbacks
  const latestRef = useRef({ preset, contentFilter, provider, imageModel, analysisModel, guidance })
  useEffect(() => {
    latestRef.current = { preset, contentFilter, provider, imageModel, analysisModel, guidance }
  })

  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null)

  /**
   * Declared BEFORE the mount effect that calls it, and that order is load-bearing.
   *
   * The effect below needs `startPolling` in its dependency array. A dependency
   * array is an ordinary array literal evaluated during render, so naming a
   * `const` declared further down the component body throws
   * "Cannot access 'startPolling' before initialization" on mount — the
   * component would not render at all. Calling it from inside the effect's
   * `.then()` was always fine, because that runs long after the body; it is only
   * naming it as a dependency that forces the move.
   *
   * Worth stating because the obvious fix for the warning — adding the missing
   * dependency and leaving the declaration where it was — replaces a warning
   * with a crash.
   */
  const startPolling = useCallback(() => {
    if (pollRef.current) clearInterval(pollRef.current)
    pollRef.current = setInterval(async () => {
      try {
        const run = await picturebookQueries.getLatestRun(bookId)
        if (!run) return
        setRunStatus({ status: run.status, done: run.completed_moments, total: run.total_moments, error: run.error || undefined })
        if (run.status === 'completed' || run.status === 'failed' || run.status === 'cancelled') {
          clearInterval(pollRef.current!)
          pollRef.current = null
        }
      } catch {}
    }, 3000)
  }, [bookId])

  // Check for active/unfinished run on mount
  //
  // `startPolling` is listed and changes on exactly the same cadence as `bookId`
  // — it is a useCallback over `[bookId]` — so this effect re-runs no more often
  // than it did before, and the function it calls is guaranteed to be the one
  // built for the book it is polling.
  useEffect(() => {
    picturebookQueries.getLatestRun(bookId).then(run => {
      if (!run) return
      const isActive = run.status === 'analyzing' || run.status === 'generating'
      const isStale = isActive && Date.now() - new Date(run.started_at).getTime() > 300_000
      if (isActive && !isStale) {
        setRunStatus({ status: run.status, done: run.completed_moments, total: run.total_moments })
        setIsGenerating(true)
        startPolling()
      } else if (isStale || run.status === 'failed' || (run.status === 'completed' && run.completed_moments < run.total_moments)) {
        setRunStatus({ status: 'failed', done: run.completed_moments, total: run.total_moments, error: isStale ? 'Timed out' : run.error || undefined })
      }
    }).catch(() => {})
    return () => { if (pollRef.current) clearInterval(pollRef.current) }
  }, [bookId, startPolling])

  const generate = useCallback(async (): Promise<{ result?: string; reload?: boolean }> => {
    if (isGenerating) return { result: 'Already generating' }
    setIsGenerating(true)
    setRunStatus({ status: 'analyzing', done: 0, total: 0 })

    try {
      // Read latest values from ref to avoid stale closures
      const { preset: p, contentFilter: cf, provider: prov, imageModel: im, analysisModel: am, guidance: g } = latestRef.current

      // Route through Cloud Run worker via /api/convert — no timeout limits
      const res = await authedFetch('/api/convert', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          book_id: bookId,
          mode: 'picturebook',
          preset: p,
          content_filter: cf,
          image_model: prov === 'openrouter' ? im : undefined,
          translate_model: am, // reused field for analysis LLM
          images_per_1000_words: 3.0,
          prompt: g.trim() || undefined,
        }),
      })
      const { job_id, error } = await res.json()
      if (error || !job_id) {
        setIsGenerating(false)
        setRunStatus(null)
        return { result: `Failed to start: ${error || 'No job ID'}` }
      }

      // Poll the convert job for progress
      const poll = async (): Promise<{ result?: string; reload?: boolean }> => {
        for (let i = 0; i < 600; i++) { // up to 30 minutes
          await new Promise(r => setTimeout(r, 3000))
          try {
            const statusRes = await authedFetch(`/api/convert?jobId=${job_id}`)
            const status = await statusRes.json()
            if (status.progress || status.total) {
              setRunStatus({ status: 'generating', done: status.progress ?? 0, total: status.total ?? 0 })
            }
            if (status.status === 'done') {
              setIsGenerating(false)
              setRunStatus(null)
              return {
                result: `Picturebook created with ${status.result?.images ?? '?'} illustrations!`,
                reload: !!status.result?.book_id,
              }
            }
            if (status.status === 'error') {
              setIsGenerating(false)
              setRunStatus({ status: 'failed', done: status.progress ?? 0, total: status.total ?? 0, error: status.error })
              return { result: `Error: ${status.error || 'Unknown'}` }
            }
          } catch {}
        }
        setIsGenerating(false)
        setRunStatus({ status: 'failed', done: 0, total: 0, error: 'Timed out waiting' })
        return { result: 'Generation timed out' }
      }

      return await poll()
    } catch (err: any) {
      setIsGenerating(false)
      setRunStatus(null)
      return { result: err.message || 'Generation failed' }
    }
    // Only what the body actually reads. The six settings — preset,
    // contentFilter, provider, imageModel, analysisModel, guidance — are read
    // through `latestRef.current`, not from this closure, which is the entire
    // reason `latestRef` exists. Listing them as well asked React to rebuild
    // this callback on every settings keystroke to produce a function that
    // behaves identically, and it read as though the closure depended on them
    // when the ref had been introduced to make sure it did not.
  }, [bookId, isGenerating])

  const generateWebGPU = useCallback(async (): Promise<{ result?: string; reload?: boolean }> => {
    if (isGenerating) return { result: 'Already generating' }
    setIsGenerating(true)
    setRunStatus({ status: 'analyzing', done: 0, total: 0 })

    try {
      // Step 1: Analyze only (server-side LLM)
      const { preset: p, contentFilter: cf, analysisModel: am, guidance: g } = latestRef.current
      const result = await picturebookQueries.generate(bookId, {
        preset: p, contentFilter: cf, analysisModel: am,
        ...(g.trim() && { analysisGuidance: g.trim() }),
        analyzeOnly: true, regenerate: true,
      })
      const moments = result.moments || []
      if (!moments.length) {
        setIsGenerating(false)
        setRunStatus(null)
        return { result: 'No illustration moments found' }
      }

      // Step 2: Check WebGPU support
      setRunStatus({ status: 'generating', done: 0, total: moments.length })
      const { generateImageWebGPU, checkWebGPUSupport } = await import(
        /* webpackChunkName: "webgpu-imagegen" */ '@/lib/webgpuImageGen'
      )
      const { supported, error: gpuErr } = await checkWebGPUSupport()
      if (!supported) {
        setIsGenerating(false)
        setRunStatus(null)
        return { result: `WebGPU not available: ${gpuErr}` }
      }

      // Step 3: Generate images client-side
      let done = 0
      for (const m of moments) {
        try {
          setRunStatus({ status: 'generating', done, total: moments.length })
          const blob = await generateImageWebGPU(m.imagePrompt, {
            model: 'schirrmacher/sd-turbo-onnx',
            steps: 4, width: 512, height: 512,
          })
          // Upload to storage
          const { data: { user } } = await supabase.auth.getUser()
          if (!user) throw new Error('Not authenticated')
          const path = `${user.id}/picturebook_${bookId}_m${m.momentIndex}_${Date.now()}.png`
          await supabase.storage.from('page-images').upload(path, blob, { contentType: 'image/png' })
          await supabase.from('picturebook_moments').update({
            image_url: path, image_model: 'sd-turbo-webgpu',
            generation_status: 'completed',
          }).eq('book_id', bookId).eq('moment_index', m.momentIndex)
          done++
        } catch (err) {
          console.error(`WebGPU image ${m.momentIndex} failed:`, err)
        }
      }

      setIsGenerating(false)
      if (done > 0) {
        setRunStatus(null)
        return { result: `Picturebook created with ${done} illustrations (local WebGPU, free)!`, reload: true }
      } else {
        setRunStatus({ status: 'failed', done: 0, total: moments.length })
        return { result: 'All WebGPU image generations failed' }
      }
    } catch (err: any) {
      setIsGenerating(false)
      setRunStatus(null)
      return { result: err.message || 'WebGPU generation failed' }
    }
    // Same as `generate` above: the settings arrive via `latestRef.current`.
  }, [bookId, isGenerating])

  const retryFailed = useCallback(async () => {
    setIsGenerating(true)
    setRunStatus(prev => prev ? { ...prev, status: 'generating' } : { status: 'generating', done: 0, total: 0 })
    try {
      await picturebookQueries.retryFailed(bookId, { imageModel: provider === 'openrouter' ? imageModel : undefined })
      const finalRun = await picturebookQueries.getLatestRun(bookId)
      setRunStatus(null)
      setIsGenerating(false)
    } catch {
      const finalRun = await picturebookQueries.getLatestRun(bookId)
      setIsGenerating(false)
      setRunStatus({ status: 'failed', done: finalRun?.completed_moments ?? 0, total: finalRun?.total_moments ?? 0 })
    }
  }, [bookId, provider, imageModel])

  const cancel = useCallback(async () => {
    await picturebookQueries.cancel(bookId)
    if (pollRef.current) clearInterval(pollRef.current)
    setRunStatus(null)
    setIsGenerating(false)
  }, [bookId])

  return {
    preset, contentFilter, provider, imageModel, analysisModel, guidance, showAdvanced, runStatus, isGenerating,
    setPreset: handleSetPreset, setContentFilter, setProvider, setImageModel, setAnalysisModel, setGuidance, setShowAdvanced,
    generate, generateWebGPU, retryFailed, cancel,
  }
}
