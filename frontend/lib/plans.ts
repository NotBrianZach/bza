/**
 * What each plan is told it includes. The database decides what is enforced:
 * get_user_quota in supabase/setup/99c_hard_limits.sql, whose Pro allowance is
 * app_config 'billing.included_cents'. tests/plan-limits.mjs holds these to the
 * setup files, because three pages once promised three amounts.
 */

/** Dollars of AI a month, at 2x what a call costs us. */
export const AI_A_MONTH = { anonymous: 2, free: 5, pro: 10 } as const

export const BOOKS = { anonymous: 50, free: 100, pro: 2000 } as const

/** Megabytes of files. Pro can buy more. */
export const FILES_MB = { anonymous: 250, free: 500, pro: 2048 } as const
