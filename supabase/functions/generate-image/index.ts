// Generate Image Edge Function
// Creates AI-generated illustrations using DALL-E 3

import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.1'
import { reportOverageIfNeeded } from '../_shared/stripe-overage.ts'
import { getDefaults } from '../_shared/defaults.ts'
import { dbSchema } from '../_shared/db.ts'

/**
 * The image model, and why this is read rather than written here.
 *
 * COVER GENERATION WAS BROKEN FOR EVERY BOOK. `gpt-image-1` was retired by
 * OpenAI, and the call came back
 *
 *   400 { "message": "The model 'gpt-image-1' does not exist." }
 *
 * which `imageQueries.generate` turns into a thrown Error and `maybeAutoCover`
 * swallows with `.catch(() => {})`. Fire-and-forget with an empty catch is the
 * right shape for an enrichment and it is also why nobody saw an error: the
 * cover simply never appeared.
 *
 * The model was hard-coded HERE while `app_config` already carried a
 * `defaults.image_model` key that nothing in this function read — so the knob
 * existed, pointed at the same dead model, and was not connected. Reading it
 * is what makes the next retirement a config update instead of an edge-function
 * redeploy.
 *
 * `openai/` is stripped because app_config stores models in OpenRouter's
 * `vendor/model` form and this function talks to api.openai.com directly,
 * which rejects the prefix.
 *
 * THE DEAD-MODEL GUARD IS DELIBERATE. A config row naming `gpt-image-1` is
 * known-broken, so it falls through to the default rather than being honoured.
 * Without it, fixing the code leaves the feature broken until somebody also
 * remembers the database — which is exactly the trap this bug was.
 */
const RETIRED_IMAGE_MODELS = new Set(['gpt-image-1', 'gpt-image-1.5', 'gpt-image-1-mini', 'dall-e-3', 'dall-e-2'])
// 1.5 was shut down on 2026-12-01. Flare is the fast variant and costs about
// 1.3 cents for a medium square, against 4 for the 2.6 family.
const FALLBACK_IMAGE_MODEL = 'gpt-image-2.5-flare'

/**
 * Dollars per million tokens, the same across OpenAI's whole current image
 * range (2, 2.5 and 2.6). The response says how many tokens it used, so the
 * reader is charged for that rather than for a per-image figure in a table that
 * has to be remembered at every model change.
 */
const IMAGE_INPUT_PER_1M = 5
const IMAGE_OUTPUT_PER_1M = 30

async function imageModelFor(db: any): Promise<string> {
  try {
    const defaults = await getDefaults(db)
    const configured = (defaults.image_model ?? '').replace(/^openai\//, '').trim()
    if (configured && !RETIRED_IMAGE_MODELS.has(configured)) return configured
  } catch { /* config unreadable is not a reason to fail the request */ }
  return FALLBACK_IMAGE_MODEL
}

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

interface ImageRequest {
  bookId: number
  pageNum: number
  prompt?: string
  customStylePrompt?: string
  size?: '1024x1024' | '1792x1024' | '1024x1792'
  /** Used once if the image service refuses `prompt` on content grounds. */
  fallbackPrompt?: string
  /**
   * Answer 202 at once and draw afterwards. For callers that cannot wait: the
   * browser extension's popup closes, and the website's Worker is stopped soon
   * after it responds. This runtime is allowed to finish.
   */
  background?: boolean
}

serve(async (req) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    // Single admin client — new Supabase key format (sb_secret_*) uses ES256;
    // forwarding user JWTs to PostgREST for RLS doesn't work with ES256.
    // We enforce data isolation explicitly via user_id filters on every query.
    const db = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
      { ...dbSchema, auth: { persistSession: false } }
    )

    // Verify caller identity from JWT
    const token = req.headers.get('Authorization')?.replace('Bearer ', '') ?? ''
    const { data: { user }, error: authError } = await db.auth.getUser(token)
    if (authError || !user) {
      throw new Error('Unauthorized')
    }

    // Hard-block free users at their $2 monthly quota; pro users get overage billing instead
    const { data: quota } = await db.rpc('get_user_quota', { user_uuid: user.id })
    if (quota?.[0] && quota[0].tier === 'free' && quota[0].spend_this_month >= quota[0].spend_limit) {
      return new Response(JSON.stringify({ error: 'Monthly AI quota reached. Upgrade to Pro for $5 included per month plus pay-as-you-go beyond that.' }), {
        status: 429,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    // Parse request
    const { bookId, pageNum, prompt, size = '1024x1024', customStylePrompt, fallbackPrompt, background }: ImageRequest = await req.json()

    // Get book — scoped to this user
    const { data: book } = await db
      .from('books')
      .select('*')
      .eq('id', bookId)
      .eq('user_id', user.id)
      .single()

    if (!book) {
      throw new Error('Book not found')
    }

    const draw = async (): Promise<Response> => {

    // Generate prompt if not provided
    let finalPrompt = prompt
    if (!finalPrompt) {
      const { data: storageData } = await db.storage
        .from('books')
        .download(book.file_path)

      if (storageData) {
        const fullContent = await storageData.text()
        const start = (pageNum - 1) * book.char_page_length
        const end = start + book.char_page_length
        const pageContent = fullContent.substring(start, end)

        const model = 'gpt-4o-mini'
        const promptResponse = await fetch('https://api.openai.com/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${Deno.env.get('OPENAI_API_KEY')}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            model,
            messages: [
              {
                role: 'system',
                content: 'You are an expert at creating visual prompts for AI image generation. Create a detailed, vivid description for an illustration based on the text provided. Focus on scene, characters, mood, and visual details. Keep it under 100 words.'
              },
              {
                role: 'user',
                content: `Create an image generation prompt for this text:\n\n${pageContent.substring(0, 2000)}`
              }
            ],
            temperature: 0.7,
            max_tokens: 150,
          }),
        })

        if (promptResponse.ok) {
          const promptData = await promptResponse.json()
          finalPrompt = promptData.choices[0].message.content

          const usage = promptData.usage
          const { data: pricing } = await db
            .from('pricing_config')
            .select('*')
            .eq('model', model)
            .eq('active', true)
            .single()

          if (pricing && usage) {
            const baseCost = (usage.prompt_tokens / 1000000) * pricing.input_cost_per_1m +
                           (usage.completion_tokens / 1000000) * pricing.output_cost_per_1m

            await db
              .from('api_usage')
              .insert({
                user_id: user.id,
                api_provider: 'openai',
                model,
                endpoint_type: 'chat',
                request_type: 'image_prompt_generation',
                input_tokens: usage.prompt_tokens,
                output_tokens: usage.completion_tokens,
                base_cost: baseCost,
                markup_multiplier: (pricing?.markup_multiplier ?? 2.0),
                book_id: bookId,
                page_num: pageNum,
              })
          }
        } else {
          finalPrompt = `Illustration for page ${pageNum} of ${book.title}`
        }
      }
    }

    if (!finalPrompt) {
      throw new Error('No prompt provided and could not generate one')
    }

    // Append user's custom style instructions
    if (customStylePrompt?.trim()) {
      finalPrompt = `${finalPrompt}. Style: ${customStylePrompt.trim()}`
    }

    // Size mapping: the gpt-image family uses slightly different dimensions
    const gptSize = size === '1792x1024' ? '1536x1024' : size === '1024x1792' ? '1024x1536' : '1024x1024'
    const imageModel = await imageModelFor(db)
    // The usage-ledger key, which has always been model-plus-size rather than
    // the bare model. Built from the resolved model so the ledger follows a
    // config change instead of recording every image under a retired name.
    const dalleModel = `${imageModel}-${gptSize}`
    const askFor = (prompt: string) => fetch('https://api.openai.com/v1/images/generations', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${Deno.env.get('OPENAI_API_KEY')}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: imageModel,
        prompt,
        n: 1,
        size: gptSize,
        quality: 'medium',
      }),
    })

    let dalleResponse = await askFor(finalPrompt)
    let error = dalleResponse.ok ? null : await dalleResponse.json()
    if (error && fallbackPrompt && /safety|moderation|content.?policy|rejected/i.test(error.error?.message ?? '')) {
      finalPrompt = fallbackPrompt
      dalleResponse = await askFor(finalPrompt)
      error = dalleResponse.ok ? null : await dalleResponse.json()
    }

    if (error) {
      throw new Error(`Image API error: ${error.error?.message || 'Unknown error'}`)
    }

    const dalleData = await dalleResponse.json()
    // gpt-image-1 returns base64, not a URL
    const b64 = dalleData.data[0].b64_json
    const byteChars = atob(b64)
    const byteArr = new Uint8Array(byteChars.length)
    for (let i = 0; i < byteChars.length; i++) byteArr[i] = byteChars.charCodeAt(i)
    const imageBlob = new Blob([byteArr], { type: 'image/png' })

    const timestamp = Date.now()
    const imagePath = `${user.id}/${bookId}_page${pageNum}_${timestamp}.png`

    const { error: uploadError } = await db.storage
      .from('page-images')
      .upload(imagePath, imageBlob, {
        contentType: 'image/png',
        cacheControl: '3600',
      })

    if (uploadError) {
      throw new Error(`Failed to upload image: ${uploadError.message}`)
    }

    // Store path — frontend signs URLs on the fly
    const publicUrl = imagePath

    // Get pricing
    const { data: imagePricing } = await db
      .from('pricing_config')
      .select('*')
      .eq('model', dalleModel)
      .eq('active', true)
      .single()

    const used = dalleData.usage
    const baseCost = imagePricing?.image_cost
      || (used?.output_tokens
        ? ((used.input_tokens ?? 0) * IMAGE_INPUT_PER_1M + used.output_tokens * IMAGE_OUTPUT_PER_1M) / 1_000_000
        : 0.04)

    // Save image record — scoped to this user
    const { data: savedImage } = await db
      .from('page_images')
      .insert({
        user_id: user.id,
        book_id: bookId,
        page_num: pageNum,
        prompt: finalPrompt,
        image_url: publicUrl,
        // The resolved model, not a literal. This row is the only record of
        // what actually drew a given image, and a hard-coded name made it a
        // record of what the code was written against instead.
        model: imageModel,
        size,
      })
      .select()
      .single()

    // Log API usage
    await db
      .from('api_usage')
      .insert({
        user_id: user.id,
        api_provider: 'openai',
        model: dalleModel,
        endpoint_type: 'image',
        request_type: 'image_generation',
        input_tokens: 0,
        output_tokens: 0,
        base_cost: baseCost,
        markup_multiplier: (imagePricing?.markup_multiplier ?? 2.0),
        book_id: bookId,
        page_num: pageNum,
        request_metadata: {
          size,
          prompt_length: finalPrompt.length,
        },
      })

    // Report overage to Stripe meter if user has exceeded $3 included quota
    await reportOverageIfNeeded(db, user.id)

    return new Response(
      JSON.stringify({
        image: savedImage,
        usage: {
          baseCost,
          chargedCost: baseCost * 2.0,
        },
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    )
    }

    if (background) {
      // @ts-ignore provided by the Supabase edge runtime
      EdgeRuntime.waitUntil(draw().catch(err => console.error('Background image failed:', bookId, err)))
      return new Response(JSON.stringify({ queued: true }), {
        status: 202,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }
    return await draw()
  } catch (error) {
    console.error('Error:', error)
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    )
  }
})
