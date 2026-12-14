import { buildGraph, pathTo, worldAlong } from './graph'
import { activeBranch } from './switching'
import type { CorrelationSession, CorrelationTurn } from './types'

// Call with the complete log. A missing pre-delta history cannot be inferred.
export function auditSession(session: CorrelationSession, rows: CorrelationTurn[]) {
  const graph = buildGraph(rows)
  const patch: { turn_count?: number; world_state?: Record<string, unknown> } = {}
  if (session.turn_count !== rows.length) patch.turn_count = rows.length
  const head = [...graph.order].reverse().find((t) => t.legal && t.move_by !== 'station')
  if (!head) return { patch, reason: 'No world-changing turn' }
  const path = pathTo(graph, head.id)
  if (
    path.some((t) => t.session_id !== session.id || (t.parent_turn_id && !graph.nodes.has(t.parent_turn_id)))
  )
    throw Error('Incomplete history')
  const branch = activeBranch(path, session.mode)
  if (!branch.game || branch.since.some((t) => t.legal && t.move_by !== 'station' && t.world_delta == null))
    return { patch, reason: 'Legacy history requires review' }
  const world = worldAlong(branch.game.seedWorld, branch.since)
  if (JSON.stringify(world) !== JSON.stringify(session.world_state)) patch.world_state = world
  return { patch, reason: null }
}
