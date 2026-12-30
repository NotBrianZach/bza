-- 99_exercise.sql — what a reader did for exercise, one row each time.
--
-- The weekly goal is `exercise_goal` in profiles.prefs. The browser reads and
-- writes its own reader's rows directly. The id is made in the browser, so
-- sending the same one twice changes a row and does not add another.
--
-- Needs nothing before it but profiles. Safe to run twice.

create table if not exists bza_public.exercise_entries (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  id text not null check (length(id) between 1 and 64),
  -- The day where the reader was, not an instant.
  day date not null,
  activity text not null check (length(activity) between 1 and 40),
  minutes integer not null check (minutes between 1 and 1440),
  km numeric check (km > 0 and km <= 2000),
  note text check (length(note) <= 300),
  created_at timestamptz not null default now(),
  primary key (user_id, id)
);

alter table bza_public.exercise_entries enable row level security;
drop policy if exists "own rows" on bza_public.exercise_entries;
create policy "own rows" on bza_public.exercise_entries for all to authenticated
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
revoke all on bza_public.exercise_entries from public, anon, authenticated;
grant select, insert, update, delete on bza_public.exercise_entries to authenticated;
grant all on bza_public.exercise_entries to service_role;

notify pgrst, 'reload schema';
