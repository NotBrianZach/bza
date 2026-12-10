-- 84_reading_plan_items_conflict_target.sql — make the upsert's ON CONFLICT usable.
--
-- Every reading plan failed at the last step with
--
--   writing items failed: there is no unique or exclusion constraint matching
--   the ON CONFLICT specification
--
-- which means NO PLAN HAS EVER PRODUCED ITEMS. Found 2026-12-10 by queueing a
-- real goal through the new timer: the query writer, four searches and four gate
-- calls all ran and billed correctly over 105 seconds, and then the single batch
-- write at the end threw and the row went to `failed`.
--
-- ── WHY A CORRECT INDEX AND A CORRECT UPSERT DID NOT FIT TOGETHER ─────────
--
-- 82 created the index as PARTIAL:
--
--   create unique index reading_plan_items_url_uniq
--     on bza_public.reading_plan_items (plan_id, url) where url is not null;
--
-- and lib/plans/build.ts writes with
--
--   .upsert(rows, { onConflict: 'plan_id,url', ignoreDuplicates: true })
--
-- Both are individually reasonable and they cannot be used together. Postgres
-- will only pick a PARTIAL index as the arbiter for `ON CONFLICT (cols)` if the
-- statement itself carries a WHERE clause implying the index predicate — and
-- PostgREST's upsert has nowhere to put one. So the arbiter lookup finds no
-- eligible index and the whole batch fails, including the rows that could never
-- have conflicted.
--
-- ── WHY DROPPING THE PREDICATE COSTS NOTHING ──────────────────────────────
--
-- The two indexes enforce exactly the same rule. Under the default NULLS
-- DISTINCT, a row with `url IS NULL` never conflicts with anything, so the
-- `where url is not null` clause excludes only rows that were already
-- unconstrained. It was an index-size optimisation, not a tighter constraint,
-- and `kind = 'concept'` rows (which carry no url by the table's own CHECK) stay
-- exactly as free to repeat as they were.
--
-- What 82's comment asked for is unchanged and is now actually enforced at the
-- point of writing: "Adopting the same url twice into one plan is a no-op, not
-- an error. The builder dedupes, but a retry after a partial write must not
-- double the list."
--
-- The alternative was to leave the index alone and split build.ts into an
-- insert for concept rows and an upsert for source rows. Rejected: it is more
-- code in the one place that must stay a SINGLE batch write — a half-written
-- plan is indistinguishable from a plan still building, which is why that
-- function writes once at the end — and it would buy an index predicate that
-- changes no behaviour.

drop index if exists bza_public.reading_plan_items_url_uniq;

create unique index if not exists reading_plan_items_url_uniq
  on bza_public.reading_plan_items (plan_id, url);

comment on index bza_public.reading_plan_items_url_uniq is
  'Arbiter for build.ts''s ON CONFLICT (plan_id, url). Deliberately NOT partial: '
  'Postgres will not use a partial index as a conflict target without a matching '
  'WHERE on the statement, which PostgREST cannot send, and `where url is not '
  'null` excluded only rows that NULLS DISTINCT already left unconstrained.';
