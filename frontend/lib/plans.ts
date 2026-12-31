/**
 * What each plan is told it includes, in dollars of AI a month (2x what a call
 * costs us). The database decides what is enforced: get_user_quota, whose Pro
 * figure is app_config 'billing.included_cents'. tests/plan-limits.mjs holds
 * these to the setup files, because three pages once promised three amounts.
 */
export const AI_A_MONTH = { anonymous: 2, free: 5, pro: 5 } as const
