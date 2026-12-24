-- Re-price historical api_usage rows against the vendor's published prices.
--
-- READ ONLY. This file deliberately contains no UPDATE. See WHY NOT APPLIED.
--
-- Run (see the psql recipe in the project notes; needs SUPABASE_DB_PASSWORD):
--   psql "$CONN" -f scripts/reprice-audit.sql
--
-- ── WHAT IT ANSWERS ────────────────────────────────────────────────────────
--
-- Rows written before 2026-12-09 carry a hardcoded cost estimate: a flat 0.0002
-- for chat, 0.005 for a connection turn, 0.0004-0.0008 for the learn surfaces.
-- frontend/lib/apiCost.ts now bills from the provider's own figure instead. This
-- asks what the historical rows WOULD have cost under real prices, so the size
-- of the error is a measured quantity rather than an assumption.
--
-- Result as of 2026-12-09 — 1,324 of 1,701 rows re-priceable:
--
--   endpoint          rows   recorded   repriced
--   (all)            1324     1.2490     4.7076      <- under-billed 3.8x
--   chat             1052     0.1725     0.5188
--   connection-turn    207     1.0350     3.8515
--   learn-table        36     0.0288     0.2957      <- under-billed 10.3x
--   learn-socratic     18     0.0072     0.0316
--   quiz                8     0.0036     0.0036
--   learn-probe-ask     2     0.0012     0.0056
--
-- The remaining 377 rows cannot be re-priced at all and carry most of the
-- spend ($19.2 of $20.46): image generation, hyperbeam browser sessions, tts,
-- mathpix and site-extract are per-unit providers that never recorded tokens.
-- Nothing can recover what they cost; only an operator price applied to their
-- unit counts could, and those were not recorded either.
--
-- ── WHY NOT APPLIED ────────────────────────────────────────────────────────
--
-- Three reasons, any one of which is sufficient:
--
--  1. `charged_cost` is GENERATED over `base_cost`, so an UPDATE here rewrites
--     what users owe — upward, by 3.8x on average. Overage for past months has
--     already been invoiced through Stripe (scripts/reconcile-overages.sh), so
--     rewriting history desynchronises the table from what was actually
--     charged, and anything that later reconciles from the table could bill
--     people a second time for usage they already paid for.
--  2. `get_user_quota` reads this table for `spend_this_month`, and `checkQuota`
--     gates free-tier users on it. Re-pricing the CURRENT month would
--     instantly push users over a limit they are nowhere near, cutting off
--     service with no warning and no act of theirs.
--  3. The mapping below is a judgement, not a fact. Historical rows recorded
--     whatever model string the route used — the bare `gpt-4o-mini` (1,064
--     rows) and `anthropic/claude-haiku-4-5` with a DASH, where OpenRouter's
--     canonical ids are `openai/gpt-4o-mini` and `anthropic/claude-haiku-4.5`.
--     The alias mapping is almost certainly right, and "almost certainly" is
--     not a basis for changing a bill.
--
-- If a correction is wanted, the safe shape is additive: write the re-priced
-- figure into `request_metadata` under a new key and leave `base_cost` alone,
-- so the error is auditable without any invoice moving. A decision to change
-- real charges belongs to a human, not to this file.
--
-- ── PRICES ─────────────────────────────────────────────────────────────────
--
-- USD per token, from GET https://openrouter.ai/api/v1/models (keyless) on
-- 2026-12-09. They are inline rather than fetched because this is an audit of a
-- fixed past against a known price list: a query whose answer silently changed
-- when a vendor repriced would be useless for deciding anything.
-- frontend/lib/openrouterPricing.ts is the live path for new calls.

with price(recorded_model, prompt_usd, completion_usd, cache_read_usd) as (values
  -- Bare OpenAI names: what the routes recorded before they moved to OpenRouter.
  ('gpt-4o-mini',                0.00000015::numeric, 0.0000006::numeric, 0.000000075::numeric),
  ('openai/gpt-4o-mini',         0.00000015::numeric, 0.0000006::numeric, 0.000000075::numeric),
  ('gpt-4o',                     0.0000025::numeric,  0.00001::numeric,   0.00000125::numeric),
  ('openai/gpt-4o',              0.0000025::numeric,  0.00001::numeric,   0.00000125::numeric),
  ('anthropic/claude-sonnet-5',  0.000002::numeric,   0.00001::numeric,   0.0000002::numeric),
  -- DASH, as recorded. The canonical id is `anthropic/claude-haiku-4.5`.
  ('anthropic/claude-haiku-4-5', 0.000001::numeric,   0.000005::numeric,  0.0000001::numeric),
  ('anthropic/claude-haiku-4.5', 0.000001::numeric,   0.000005::numeric,  0.0000001::numeric)
)
select
  coalesce(u.endpoint_type, '(all)')              as endpoint,
  count(*)                                        as rows,
  round(sum(u.base_cost)::numeric, 4)             as recorded,
  round(sum(
    -- Cached tokens are SUBTRACTED from input before the full rate applies:
    -- `prompt_tokens` is the total prompt including whatever came from cache,
    -- so charging input in full and adding the cached part double-bills it.
    greatest(0, u.input_tokens - coalesce((u.request_metadata->>'cache_read_tokens')::int, 0)) * p.prompt_usd
    + coalesce((u.request_metadata->>'cache_read_tokens')::int, 0) * p.cache_read_usd
    + u.output_tokens * p.completion_usd
  )::numeric, 4)                                  as repriced
from bza_public.api_usage u
join price p on p.recorded_model = u.model
-- Rows with no token counts cannot be re-priced by any means; they are counted
-- in the header above rather than silently dropped from a total.
where u.input_tokens > 0
group by rollup(u.endpoint_type)
order by rows desc;
