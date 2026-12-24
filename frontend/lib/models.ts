/**
 * The default model for the mechanical surfaces, in one place.
 *
 * ── WHAT IT IS ────────────────────────────────────────────────────────────
 *
 * DeepSeek V4.1 Flash, PINNED to a dated id rather than followed through an
 * alias. Two ids exist and the difference matters:
 *
 *   ~deepseek/deepseek-flash-latest      a routing alias (the LEADING TILDE is
 *                                        part of the id, not a typo — it is how
 *                                        OpenRouter marks an alias)
 *   deepseek/deepseek-v4.1-flash-1017    what that alias resolved to, 2026-12-09
 *
 * Both confirmed against GET /api/v1/models. The alias carries
 * `alias_target: {slug: "deepseek/deepseek-v4.1-flash-1017"}` and the
 * description "always redirects to the latest model in the DeepSeek Flash
 * family". 1M context, `text+image->text`, so it is not a downgrade on either
 * axis that normally forces a dearer model.
 *
 * ── WHY PINNED, NOT "LATEST" ──────────────────────────────────────────────
 *
 * Two reasons, and the second was measured rather than assumed.
 *
 * 1. An alias that always redirects is a moving target: the model underneath
 *    can change with no deploy, no commit and no signal, and a prompt tuned to
 *    one then runs on another. That cuts against how the rest of this project
 *    works — flake inputs carry explicit `?rev=`, the game registry refuses
 *    lists that cannot be re-derived, and lib/concepts/narratorCall.ts holds a
 *    table of reasoning-token measurements taken against a named model.
 *
 * 2. THE ALIAS COSTS ABOUT TWICE THE DATED ID. Probed in production at two
 *    prompt sizes, 2026-12-09, and solved for the per-token rates:
 *
 *      id                                 prompt rate   vs list   vs dated
 *      deepseek/deepseek-v4.1-flash-1017    5.25e-08      2.62x       —
 *      ~deepseek/deepseek-flash-latest      1.02e-07      5.11x     1.95x
 *
 *    Same model reported back by both (`modelReported` was the dated id in
 *    every case, so the alias IS transparently resolved). The alias route is
 *    simply billed differently.
 *
 * ── AND WHY NEITHER MATCHES THE PUBLISHED PRICE ───────────────────────────
 *
 * The pricing block says prompt 2.0e-08, completion 2.0e-07. Neither id bills
 * at that. The answer is in the response: `cost_details.upstream_inference_cost`
 * equals the entire charge on these calls, so what is billed is the UPSTREAM
 * provider's actual inference cost passed through, not OpenRouter's advertised
 * rate for the model.
 *
 * It is specific to this family, not a general rule — the same probe found the
 * Anthropic models billing their list price to the cent (haiku-4.5: 9 in, 4 out,
 * reported 0.000029, list 0.000029). That asymmetry is why lib/apiCost.ts
 * removed its `price-list` branch: a source exact for some models and 2.6-5x low
 * for others, with nothing to tell them apart, is an estimate.
 *
 * So quote the MEASURED saving, not the list one. A 986-token call cost
 * 0.00018 here against 0.001001 on claude-haiku-4.5 — about 5.6x cheaper, not
 * the 50x the price tables imply.
 *
 * ── WHERE IT IS NOT USED ──────────────────────────────────────────────────
 *
 * `/api/learn/*` rulings are not model calls at all — a syntactic check and an
 * exact computation — and nothing here touches them.
 */

/**
 * The dated id, and the default.
 *
 * Named separately from `CHAT_MODEL` because it is also the answer to "what
 * should I pin to" for any OTHER surface that wants to stop following an alias,
 * including `CONNECTION_MODEL` if it is moved here.
 */
export const MODEL_PIN = 'deepseek/deepseek-v4.1-flash-1017'

/**
 * The model for mechanical chat-shaped work. Override with `CHAT_MODEL`.
 *
 * Env-overridable for the same reason the unit prices in lib/apiCost.ts are:
 * the right value belongs to whoever is paying and watching quality, and
 * changing it should not need a deploy. Set it to
 * `~deepseek/deepseek-flash-latest` to deliberately follow the family forward,
 * accepting both costs above.
 */
export const CHAT_MODEL = process.env.CHAT_MODEL || MODEL_PIN
