/**
 * About what reading some text costs, for saying so beforehand and for setting
 * money aside. NEVER for charging: that is only ever what the provider reported.
 *
 * Measured at $0.007 per 18,000 characters (docs/KNOWLEDGE.md), charged at twice that.
 */
const PER_CHARACTER = (0.007 / 18_000) * 2

export const about = (characters: number) => characters * PER_CHARACTER
/** Set aside for a chapter before it starts: twice the usual, so few go over. */
export const RESERVE_RATE = PER_CHARACTER * 2
/** Enough for every one of them to be started. */
export const suggestedBudget = (characters: number) => Math.max(0.05, Math.ceil(characters * RESERVE_RATE * 100) / 100)
export const MAX_BUDGET = 50
