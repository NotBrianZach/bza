-- 98_buddy_openers.sql — a question for the reader, from the companion, the tutor or the librarian.
--
-- One is asked a day when the reader comes to their home page, or about a
-- connection they drew when they ask for one. What each side said is kept.
-- The server writes here and the reader reads.
--
-- Needs 90. Safe to run twice.

create table if not exists bza_public.buddy_openers (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  voice text not null check (voice in ('companion','tutor','librarian')),
  question text not null check (length(btrim(question)) between 1 and 600),
  -- What it is about, if any of these. The words stay when the thing is gone.
  book_id bigint references bza_public.books(id) on delete set null,
  assertion_id uuid references bza_public.knowledge_assertions(id) on delete set null,
  concept_id text,
  -- [{who: 'reader'|'buddy', text}]
  turns jsonb not null default '[]' check (jsonb_typeof(turns) = 'array'),
  model text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists buddy_openers_user_idx on bza_public.buddy_openers (user_id, created_at desc);
create index if not exists buddy_openers_link_idx on bza_public.buddy_openers (assertion_id);
create index if not exists buddy_openers_book_idx on bza_public.buddy_openers (book_id);

alter table bza_public.buddy_openers enable row level security;
drop policy if exists "own rows" on bza_public.buddy_openers;
create policy "own rows" on bza_public.buddy_openers for select to authenticated using (auth.uid() = user_id);
revoke all on bza_public.buddy_openers from public, anon, authenticated;
grant select on bza_public.buddy_openers to authenticated;
grant all on bza_public.buddy_openers to service_role;

notify pgrst, 'reload schema';
