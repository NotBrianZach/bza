-- 83_reading_plan_claims.sql — make a `building` plan claimable by a timer.
--
-- 82 created the table and the API built the plan inside the POST request. That
-- does not work on this platform, and the failure was measured rather than
-- predicted:
--
--   * `void buildPlan(...)` after the response NEVER RAN. Not one stage, not
--     even the query writer — zero `plan-%` rows in api_usage. The isolate is
--     torn down when the response completes and unregistered work is dropped.
--   * `ctx.waitUntil(buildPlan(...))` made it start and bill correctly, then
--     killed it after ONE ~25s cycle of a job that needs four. The row never
--     advanced again.
--
-- So `waitUntil` buys tens of seconds, not minutes, and a plan is minutes:
-- s.jina.ai was measured at 23.5s for a first query and 9.9s after, and a plan
-- makes several plus two model calls. Anything over ~20s of wall clock cannot
-- live in a request here. It needs the pattern this project already has for
-- exactly that — a host timer calling a route with a shared secret, claiming
-- work from a table, as librarian_tasks and the suggested feed both do. There
-- is no pg_cron on this project, so that is not one option among several.
--
-- ── WHY TWO COLUMNS AND NOT A QUEUE TABLE ─────────────────────────────────
--
-- `reading_plans.status = 'building'` is ALREADY the queue: a row in that state
-- is, by definition, work that has not been done. A separate queue table would
-- be a second place for the same fact and the two would disagree the first time
-- a build died between them. What the row is missing is not state, it is the
-- two things a claim needs:
--
--   * `claimed_at` — WHO HAS IT NOW, so an overlapping tick finds nothing. The
--     claim is a conditional UPDATE (`where claimed_at is null or claimed_at <
--     cutoff`), which is atomic in one statement, so two ticks racing for the
--     same row produce exactly one winner. The route claims BEFORE the work for
--     the same reason /api/librarian/cron advances next_run_at first: a build is
--     a minute of PAID searches, and billing the same goal twice is the failure
--     mode worth designing against.
--
--   * `attempts` — HOW MANY TIMES IT HAS BEEN TRIED. Without it the stale
--     reclaim below is an infinite loop: a plan that reliably kills the worker
--     gets picked up every ten minutes forever, and each pickup spends money
--     before it dies. The cap turns that into a `failed` row a person can read.
--
-- ── WHY claimed_at EXPIRES RATHER THAN BEING RELEASED ─────────────────────
--
-- A worker that dies mid-build cannot clear its own claim — that is what dying
-- means, and it is the exact case this feature keeps hitting. So the claim is a
-- LEASE: `claimed_at` older than the staleness window is treated as abandoned
-- and the row becomes claimable again. The window has to exceed the longest
-- honest build (minutes, not seconds) or a slow plan gets a second worker while
-- the first is still running; the route uses ten minutes against a build that
-- has never taken more than two.
--
-- Note what makes a double-claim survivable even so: buildPlan writes its items
-- in ONE batch at the end, and the unique index on (plan_id, url) from 82 makes
-- the second write a no-op. The lease prevents the waste; the index prevents the
-- duplicate. Neither alone would be enough.

alter table bza_public.reading_plans
  add column if not exists claimed_at timestamptz;

alter table bza_public.reading_plans
  add column if not exists attempts integer not null default 0;

comment on column bza_public.reading_plans.claimed_at is
  'When a cron tick took this row. A LEASE, not a lock: an entry older than the '
  'runner''s staleness window is treated as abandoned and reclaimed, because a '
  'worker killed mid-build cannot clear its own claim.';

comment on column bza_public.reading_plans.attempts is
  'How many times a tick has claimed this row. Bounded by the runner so a plan '
  'that kills the worker every time fails loudly instead of being retried — and '
  'paid for — forever.';

-- The runner's query is `status = 'building'` ordered by age, which is the whole
-- of it; a partial index is both smaller and the shape actually asked for,
-- because every OTHER status is a terminal state the runner never selects.
create index if not exists reading_plans_claimable_idx
  on bza_public.reading_plans (created_at)
  where status = 'building';

-- `attempts` is reset by a rebuild, not by a successful build. A plan that
-- succeeded on its third try keeps the 3, because that is the only remaining
-- evidence that the first two cost something.
