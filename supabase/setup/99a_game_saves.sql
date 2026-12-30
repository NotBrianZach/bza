-- 99a_game_saves.sql — saved games from /games, so they follow a player between devices.
--
-- One row for each save slot. `data` is what the game keeps in the browser, as
-- text, and is null once the save is erased. `mark` identifies its contents, so
-- a browser can tell whether it has them without fetching them. A browser
-- writes only over the `rev` it last saw; see frontend/lib/games/arcade.ts.
--
-- Needs nothing before it but the schema. Safe to run twice.

create table if not exists bza_public.game_saves (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  game text not null check (game in ('sequencebreaker', 'the-manifold')),
  slot smallint not null check (slot between 0 and 9),
  rev integer not null check (rev > 0),
  mark text check (length(mark) <= 40),
  data text check (length(data) <= 1000000),
  updated_at timestamptz not null default now(),
  primary key (user_id, game, slot),
  check ((mark is null) = (data is null))
);

alter table bza_public.game_saves enable row level security;
drop policy if exists "own rows" on bza_public.game_saves;
create policy "own rows" on bza_public.game_saves for all to authenticated
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
revoke all on bza_public.game_saves from public, anon, authenticated;
grant select, insert, update, delete on bza_public.game_saves to authenticated;
grant all on bza_public.game_saves to service_role;

notify pgrst, 'reload schema';
