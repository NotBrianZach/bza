import { NextResponse } from 'next/server'
import type { SupabaseClient } from '@supabase/supabase-js'
import type { serverData } from '../supabaseSchema'

type Client = SupabaseClient<any, typeof serverData.db.schema>
type Fields = Record<string, unknown>
export async function turnWriter(db: Client, req: Request, actor: string, sid: string, body: unknown) {
  const rid = req.headers.get('Idempotency-Key') ?? crypto.randomUUID()
  if (!/^[a-f\d]{8}(-[a-f\d]{4}){3}-[a-f\d]{12}$/i.test(rid))
    return NextResponse.json({ error: 'Expected a UUID idempotency key' }, { status: 400 })
  const bytes = new TextEncoder().encode(JSON.stringify([new URL(req.url).pathname, body]))
  const digest = Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', bytes)), (b) =>
    b.toString(16).padStart(2, '0'),
  ).join('')
  async function invoke(expected: string | null, proposed: Fields | null, patch: Fields, extras: Fields) {
    const { data, error } = await db.rpc('commit_listen_turn', {
      sid,
      actor,
      rid,
      digest,
      expected,
      proposed,
      patch,
      extras,
    })
    if (error) {
      console.error('commit_listen_turn', error.code)
      return NextResponse.json({ error: 'Could not record the turn' }, { status: 500 })
    }
    if (data?.status)
      return NextResponse.json(
        {
          error:
            data.status === 404
              ? 'Session not found'
              : 'Game changed or request key reused. Reload the game.',
        },
        { status: data.status },
      )
    return data ? NextResponse.json(data) : null
  }
  if (req.headers.has('Idempotency-Key')) {
    const replay = await invoke(null, null, {}, {})
    if (replay) return replay
  }
  return async (expected: string, row: Fields, patch: Fields, extras: Fields) =>
    (await invoke(expected, row, patch, extras)) ??
    NextResponse.json({ error: 'Missing receipt' }, { status: 500 })
}
