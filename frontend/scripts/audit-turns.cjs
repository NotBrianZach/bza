// Read a complete snapshot from stdin. No database connection.
const fs = require('node:fs')
const ts = require('typescript')
const { isDeepStrictEqual } = require('node:util')
require.extensions['.ts'] = (m, f) =>
  m._compile(
    ts.transpileModule(fs.readFileSync(f, 'utf8'), {
      compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS },
    }).outputText,
    f,
  )
const { auditSession } = require('../lib/correlate/recovery')
const { session, turns } = JSON.parse(fs.readFileSync(0, 'utf8'))
if (!session?.id || !session.user_id || !session.updated_at || !Array.isArray(turns))
  throw Error('Missing session or log')
const ids = new Set()
for (const [i, t] of turns.entries()) {
  if (
    t.session_id !== session.id ||
    t.user_id !== session.user_id ||
    t.turn_index !== i ||
    !t.id ||
    ids.has(t.id) ||
    (t.parent_turn_id && !ids.has(t.parent_turn_id))
  )
    throw Error('Invalid or unordered log at ' + i)
  ids.add(t.id)
}
const { patch, reason } = auditSession(session, turns)
if (isDeepStrictEqual(patch.world_state, session.world_state)) delete patch.world_state
console.log(
  JSON.stringify(
    { id: session.id, expected: session.updated_at, count: turns.length, patch, reason },
    null,
    2,
  ),
)
