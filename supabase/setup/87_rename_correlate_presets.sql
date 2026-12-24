-- 87 — "correlation games" became "connection games": the one table that said so
--
-- Pure rename. No column changes, no data movement, no new objects.
--
-- ── WHY ONLY ONE TABLE ────────────────────────────────────────────────────
--
-- The feature's main tables are `listen_sessions`, `listen_turns` and
-- `listen_claims` — named for "AI Listen Along", which is what this was called
-- two names ago and which migration 50 created. They were already wrong before
-- this rename and they are still wrong after it; renaming them is a much larger
-- job than this one, because every one of them carries live rows, foreign keys
-- and RLS policies that the share-link path reads. They are deliberately out of
-- scope here, and the inconsistency is a known, recorded cost rather than an
-- oversight.
--
-- `correlate_presets` is the only object that took the "correlate" name, so it
-- is the only one this migration touches.
--
-- ── IDEMPOTENT, AND SAFE ON A FRESH DATABASE ──────────────────────────────
--
-- Every statement is guarded. On the live database the old names exist and get
-- renamed; run it twice and the second run is a no-op. On a database built from
-- `00_baseline_bza_public.sql` the old names also exist, because the baseline is
-- GENERATED from the live schema and therefore still describes the pre-rename
-- state — it is regenerated from the database, never hand-edited, so this
-- migration is what carries the change until the next regeneration.
--
-- ── RENAMING A TABLE DOES NOT RENAME WHAT HANGS OFF IT ────────────────────
--
-- Postgres leaves constraint and index names alone when a table is renamed, so
-- a bare `ALTER TABLE ... RENAME TO` would leave `correlate_presets_pkey` on a
-- table called `connection_presets`. That is cosmetic to the planner and
-- confusing to everyone reading `\d`, and it is exactly the kind of half-rename
-- this pass exists to remove. Each one is therefore renamed explicitly.
--
-- ── ORDERING AGAINST THE DEPLOY ───────────────────────────────────────────
--
-- The application code in this same change reads `connection_presets`. The old
-- code reads `correlate_presets`. There is no window in which both work, so this
-- migration must be applied BEFORE or WITH the deploy that ships that code —
-- not after it. Applying it early breaks preset read/write for the currently
-- deployed build; deploying without it breaks the same thing in the new build.
-- The affected surface is the preset picker only, which fails to a visible error
-- rather than silently.

begin;

-- The table.
alter table if exists bza_public.correlate_presets
  rename to connection_presets;

-- The primary key.
do $$
begin
  if exists (
    select 1 from pg_constraint
    where conname = 'correlate_presets_pkey'
      and connamespace = 'bza_public'::regnamespace
  ) then
    alter table bza_public.connection_presets
      rename constraint correlate_presets_pkey to connection_presets_pkey;
  end if;
end $$;

-- The foreign key to auth.users.
do $$
begin
  if exists (
    select 1 from pg_constraint
    where conname = 'correlate_presets_user_id_fkey'
      and connamespace = 'bza_public'::regnamespace
  ) then
    alter table bza_public.connection_presets
      rename constraint correlate_presets_user_id_fkey to connection_presets_user_id_fkey;
  end if;
end $$;

-- The two indexes: the unique (user_id, lower(name)) and the recency index.
alter index if exists bza_public.correlate_presets_user_name_idx
  rename to connection_presets_user_name_idx;

alter index if exists bza_public.correlate_presets_user_used_idx
  rename to connection_presets_user_used_idx;

-- The RLS policy. Its name is prose rather than an identifier, and it is shown
-- in the Supabase dashboard, so it is worth keeping true.
do $$
begin
  if exists (
    select 1 from pg_policies
    where schemaname = 'bza_public'
      and tablename  = 'connection_presets'
      and policyname = 'own correlate presets'
  ) then
    alter policy "own correlate presets" on bza_public.connection_presets
      rename to "own connection presets";
  end if;
end $$;

commit;

-- Verify:
--   select policyname from pg_policies
--    where schemaname='bza_public' and tablename='connection_presets';
--   \d bza_public.connection_presets
