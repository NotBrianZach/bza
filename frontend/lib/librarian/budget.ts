/**
 * How many outside requests one chat turn may spend checking things.
 *
 * The Worker is stopped dead at 50 requests per invocation, database reads and
 * model calls included, and `next dev` has no such limit. A turn's own work
 * took 23 at the most when measured, and reads the reader's map once more, so this is what is left for looking things up.
 * Running out here costs one card its copy; running out there costs the answer.
 */
export interface Budget { left: number }

export const LOOKUPS_PER_TURN = 21

/** Take `n` requests, or none and say so. */
export function spend(budget: Budget, n = 1): boolean {
  if (budget.left < n) return false
  budget.left -= n
  return true
}
