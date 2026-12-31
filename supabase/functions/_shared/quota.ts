import { quotaExceededMessage } from './defaults.ts'

/**
 * What to tell somebody who has used this month's AI allowance, or null to go on.
 *
 * Every function that calls a model asks this first, and every plan stops at its
 * limit. Naming the plans that do once left guests with none, and later Pro.
 * The site's own copy of the rule is checkQuota in frontend/lib/apiQuota.ts.
 */
export async function overLimit(db: any, userId: string): Promise<string | null> {
  const { data } = await db.rpc('get_user_quota', { user_uuid: userId })
  const q = data?.[0]
  if (!q) return null
  return Number(q.spend_this_month) >= Number(q.spend_limit) ? quotaExceededMessage(q.tier, Number(q.spend_limit)) : null
}

/**
 * The same for documents converted on our own server. That time has no price on
 * file, so they are counted instead, with the same numbers as PDFS_A_MONTH in
 * frontend/lib/apiQuota.ts.
 */
export const JOBS_A_MONTH: Record<string, number> = { anonymous: 5, free: 30 }

export async function overJobs(db: any, userId: string): Promise<string | null> {
  const { data } = await db.rpc('get_user_quota', { user_uuid: userId })
  const most = JOBS_A_MONTH[data?.[0]?.tier ?? '']
  if (!most) return null
  const now = new Date()
  const { count } = await db.from('document_jobs').select('id', { count: 'exact', head: true })
    .eq('user_id', userId).gte('created_at', new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1)).toISOString())
  return (count ?? 0) >= most ? `You have converted ${most} documents this month, which is the most this account can.` : null
}
