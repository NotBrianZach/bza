-- 82_reading_plans.sql — a goal, and an ordered list of things to read for it.
--
-- "I want to learn maths for 3D modelling" in, a curriculum out. An alternative
-- to the Add button rather than a replacement: the plan PROPOSES sources and the
-- reader adopts the ones they want, one at a time, through the import path that
-- already exists.
--
-- ── WHY A PLAN IS A ROW AND NOT A CHAT MESSAGE ────────────────────────────
--
-- Two measured reasons, neither of them tidiness.
--
-- 1. It is SLOW. The only web search this app has is s.jina.ai, measured at
--    23.5s for a first query and 9.9s for a second. A plan needs several, so it
--    cannot live inside a request a person is waiting on. Stored state is what
--    lets the work happen behind them and be looked at later.
-- 2. It is EXPENSIVE, per search, so a plan that cannot be re-read is a plan
--    somebody will rebuild — and pay for again. `status` exists so a half-built
--    plan is resumable rather than restarted.
--
-- ── AND WHY ITEMS ARE PROPOSED, NEVER IMPORTED ────────────────────────────
--
-- `status` on an item starts at 'proposed' and only a reader's action moves it
-- to 'adopted'. That is a product decision taken deliberately: /terms says you
-- must have the right to what you upload and prohibits importing a paywalled or
-- licence-restricted source, and a builder that silently bulk-imported whatever
-- a search returned would drive straight at it. It is also the honest shape
-- given the next paragraph.
--
-- ── THE SEARCH PROVIDER NEVER MISSES, WHICH SHAPES THE WHOLE TABLE ────────
--
-- Probed 2026-12-09: s.jina.ai answered the deliberate nonsense query
-- "zzqx glorbnax treatise on wimbulation 7741" with HTTP 200 and TEN results,
-- led by "A Treatise on the Astrolabe". It latched onto the one real word and
-- filled the rest.
--
-- So the presence of search results is NOT evidence that a source exists, and a
-- plan builder that trusted the result count would quietly produce
-- plausible-looking rubbish for any niche goal. Hence:
--
--   * `reading_plan_items.relevance` — what the gate decided, per item, so a
--     weak item is visible rather than averaged away.
--   * `reading_plans.searched`/`kept` — how many results were seen against how
--     many survived. A plan with searched=40, kept=0 is a SUCCESSFUL run that
--     found nothing, and it must be possible to tell that from a crash.
--   * `reading_plans.status = 'empty'` is a legitimate terminal state.
--
-- An empty plan is the thing the rest of this codebase already insists on: a
-- bridge below 0.15 is withheld, a short bucket is reported rather than filled,
-- an unrulable answer stays inconclusive.
--
-- ── WHAT THE ATLAS CONTRIBUTES ────────────────────────────────────────────
--
-- `kind = 'concept'` items carry no url. Where a goal lands on ground the
-- concept map already covers, the plan cites a real /learn route instead of
-- searching the web for a worse explanation of the same thing — the atlas is an
-- ordered prerequisite graph, which is to say a curriculum, for the subjects it
-- covers. `ref` holds the concept id and the route is derived, never stored:
-- a stored URL would go stale the first time a route moved, and
-- lib/librarian/surfaces.ts already records what a stale path costs.

-- ── Plans ─────────────────────────────────────────────────────────────────

create table if not exists bza_public.reading_plans (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  -- The reader's own words. Never parsed, for the same reason
  -- librarian_tasks.instructions is not: the platform does not need to know
  -- what 3D modelling is.
  goal text not null,
  -- A short title the builder writes, so a list of plans is readable.
  title text,
  status text not null default 'building'
    check (status in ('building', 'ready', 'empty', 'failed')),
  -- Why it failed or came back empty, in one sentence, for the reader.
  note text,
  -- Honesty counters. See the header: `kept` far below `searched` is the
  -- expected shape for a niche goal and must not look like a malfunction.
  searched integer not null default 0,
  kept integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint reading_plans_goal_not_blank check (length(btrim(goal)) > 0)
);

create index if not exists reading_plans_user_idx
  on bza_public.reading_plans (user_id, created_at desc);

alter table bza_public.reading_plans enable row level security;

do $$ begin
  create policy "own reading plans" on bza_public.reading_plans
    for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
exception when duplicate_object then null; end $$;

grant select, insert, update, delete on bza_public.reading_plans to authenticated;

-- ── Items ─────────────────────────────────────────────────────────────────

create table if not exists bza_public.reading_plan_items (
  id uuid primary key default gen_random_uuid(),
  plan_id uuid not null references bza_public.reading_plans(id) on delete cascade,
  -- Denormalised so RLS and every server-side filter can scope on one column
  -- without a join. Every server route here uses a SERVICE-ROLE client where
  -- RLS is bypassed and `auth.uid()` is null, so the explicit user_id filter is
  -- the access control and the policy is the second layer — the whole subject
  -- of migration 81.
  user_id uuid not null references auth.users(id) on delete cascade,
  -- Reading order. Not unique: a rebuild may renumber, and two items sharing a
  -- position is a cosmetic problem where a failed write is a real one.
  position integer not null,
  kind text not null check (kind in ('source', 'concept')),
  title text not null,
  -- Null for `concept` items, which derive their /learn route from `ref`.
  url text,
  -- The concept id for `kind = 'concept'`. Resolved at render time.
  ref text,
  -- One sentence on what this is for, from the builder. The reader's actual
  -- question is "why is this in my plan", which is the question the suggested
  -- feed also had to answer and answers from stored reasons rather than
  -- regenerated ones.
  why text,
  -- What the relevance gate decided. Recorded per item because an average
  -- hides the thing worth seeing: one strong source among nine weak ones.
  relevance real,
  status text not null default 'proposed'
    check (status in ('proposed', 'adopted', 'rejected', 'failed')),
  -- Set when adoption succeeds, so a plan can link to what it produced.
  book_id bigint references bza_public.books(id) on delete set null,
  created_at timestamptz not null default now(),
  constraint reading_plan_items_title_not_blank check (length(btrim(title)) > 0),
  -- A source needs somewhere to go; a concept must NOT carry a url. Enforced
  -- rather than documented, because the render path branches on `kind` and a
  -- row that satisfies neither branch would render as a dead link.
  constraint reading_plan_items_shape check (
    (kind = 'source' and url is not null and length(btrim(url)) > 0)
    or (kind = 'concept' and ref is not null and url is null)
  )
);

create index if not exists reading_plan_items_plan_idx
  on bza_public.reading_plan_items (plan_id, position);

create index if not exists reading_plan_items_user_idx
  on bza_public.reading_plan_items (user_id, created_at desc);

-- Adopting the same url twice into one plan is a no-op, not an error. The
-- builder dedupes, but a retry after a partial write must not double the list.
create unique index if not exists reading_plan_items_url_uniq
  on bza_public.reading_plan_items (plan_id, url)
  where url is not null;

alter table bza_public.reading_plan_items enable row level security;

do $$ begin
  create policy "own reading plan items" on bza_public.reading_plan_items
    for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
exception when duplicate_object then null; end $$;

grant select, insert, update, delete on bza_public.reading_plan_items to authenticated;
