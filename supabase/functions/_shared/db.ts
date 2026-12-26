/**
 * Where the app's tables live.
 *
 * They moved from `public` to `bza_public` on 2026-10-06 (migration 57). A
 * supabase-js client that does not say so asks `public`, finds no such table,
 * and hands back `data: null` — which reads as "Book not found" for a book that
 * exists. The website's own copy of this is frontend/lib/supabaseSchema.ts.
 *
 * Spread it into createClient's options: `{ ...dbSchema, auth: … }`.
 */
export const dbSchema = { db: { schema: 'bza_public' } } as const
