/**
 * The default model for the mechanical surfaces, in one place.
 *
 * ── WHAT IT IS AND WHY ────────────────────────────────────────────────────
 *
 * `~deepseek/deepseek-flash-latest`. Note the LEADING TILDE — it is part of the
 * id, not a typo, and OpenRouter uses it to mark a routing alias rather than a
 * concrete model. Confirmed against GET /api/v1/models on 2026-12-09:
 *
 *   "id": "~deepseek/deepseek-flash-latest",
 *   "alias_target": { "slug": "deepseek/deepseek-v4.1-flash-1017" },
 *   "description": "This model always redirects to the latest model in the
 *                   DeepSeek Flash family.",
 *   "context_length": 1048576,
 *   "pricing": { "prompt": "0.00000002", "completion": "0.0000002",
 *                "input_cache_read": "0.000000001" }
 *
 * Per million tokens that is $0.02 in and $0.20 out, against what the mechanical
 * surfaces were paying:
 *
 *   model                        $/M in   $/M out
 *   ~deepseek/deepseek-flash-…     0.02      0.20
 *   openai/gpt-4o-mini             0.15      0.60      7.5x / 3x dearer
 *   anthropic/claude-haiku-4.5     1.00      5.00       50x / 25x dearer
 *   anthropic/claude-sonnet-5      2.00     10.00      100x / 50x dearer
 *
 * It also takes images (`text+image->text`) and carries a 1M context, so it is
 * not a downgrade on either axis that normally forces a dearer model.
 *
 * ── THE TRADE THIS MAKES, STATED PLAINLY ──────────────────────────────────
 *
 * An alias that "always redirects to the latest" is a MOVING TARGET. The model
 * underneath can change with no deploy, no commit and no signal — and a prompt
 * tuned against one model silently runs on another. That cuts against how the
 * rest of this project works: flake inputs carry explicit `?rev=`, the game
 * registry refuses hardcoded lists that cannot be re-derived, and
 * lib/concepts/narratorCall.ts holds a table of REASONING-TOKEN MEASUREMENTS
 * taken against a specific model, which an alias swap would quietly invalidate.
 *
 * So the alias is the default only for surfaces where the output is mechanical
 * and a regression is visible immediately — a chat reply, a markdown edit. It
 * is deliberately NOT applied to:
 *
 *  - `CORRELATE_MODEL` (the interpreter, and the five narrating surfaces
 *    through narratorCall). Its `effort: 'low'` setting and `max_tokens` floors
 *    were measured against Claude Sonnet 5, and the file records what default
 *    reasoning did at a 500-token cap: an empty completion and a dead turn.
 *  - `/api/learn/*` rulings, which are not model calls at all.
 *
 * `MODEL_PIN` below is the escape hatch, and the thing to reach for the first
 * time a surface regresses: set `CHAT_MODEL` to the dated id the alias
 * currently points at and the moving target stops moving.
 */

/**
 * The dated id `~deepseek/deepseek-flash-latest` resolved to on 2026-12-09.
 *
 * Here as documentation rather than as the default, so that pinning is a
 * one-line env change rather than an archaeology exercise.
 */
export const MODEL_PIN = 'deepseek/deepseek-v4.1-flash-1017'

/**
 * The model for mechanical chat-shaped work. Override with `CHAT_MODEL`.
 *
 * Env-overridable for the same reason the unit prices are (lib/apiCost.ts): the
 * right value belongs to whoever is paying and watching quality, and changing
 * it should not need a deploy.
 */
export const CHAT_MODEL = process.env.CHAT_MODEL || '~deepseek/deepseek-flash-latest'
