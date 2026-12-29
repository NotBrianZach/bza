-- 96_companion_maps.sql — how the companion connects the reader's ideas.
--
-- Drawn from the ideas alone: it is never shown how the reader connected them.
-- Kept apart from knowledge_assertions, which are the reader's. Each drawing is a
-- new row, so what it used to think is still there.
--
-- Needs 90. Safe to run twice.

create table if not exists bza_public.companion_maps (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  -- The ideas it was shown. One removed since stays listed and is passed over.
  ideas uuid[] not null,
  -- [{from, to, predicate, why}]
  links jsonb not null check (jsonb_typeof(links) = 'array'),
  model text not null,
  prompt_version text not null,
  created_at timestamptz not null default now()
);
create index if not exists companion_maps_user_idx on bza_public.companion_maps (user_id, created_at desc);

alter table bza_public.companion_maps enable row level security;
drop policy if exists "own rows" on bza_public.companion_maps;
create policy "own rows" on bza_public.companion_maps for select to authenticated using (auth.uid() = user_id);
revoke all on bza_public.companion_maps from public, anon, authenticated;
grant select on bza_public.companion_maps to authenticated;
grant all on bza_public.companion_maps to service_role;

notify pgrst, 'reload schema';
