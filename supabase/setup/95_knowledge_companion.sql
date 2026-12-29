-- 95_knowledge_companion.sql — a companion that reads along and keeps its own notes.
--
-- The reader and the companion each say what they took from a chapter. The
-- companion writes before it is shown the reader's. What it thinks is kept HERE
-- and never among knowledge_entities, which are the reader's: the one way across
-- is companion_review(…, 'keep'), which the reader calls.
--
-- A belief is never edited. Changing its mind is a new row that replaces the old
-- one and says what changed it, in the reader's own words or the text's.
--
-- Needs 90 to 94. Safe to run twice.

create table if not exists bza_public.companion_moments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  book_id bigint references bza_public.books(id) on delete set null,
  book_title text not null,
  section_title text not null,
  start_offset integer not null,
  start_page integer not null,
  content_hash text not null,
  -- Written first, and not changed once the companion has answered.
  reader_take text not null check (length(btrim(reader_take)) between 1 and 4000),
  status text not null default 'running' check (status in ('running','ready','failed')),
  run_token uuid not null,
  -- The companion's side, saved as soon as it is written, so a retry cannot
  -- rewrite it after seeing the reader's.
  blind jsonb,
  shared text,
  difference text,
  question text,
  recall text,
  model text not null,
  prompt_version text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, book_id, start_offset, content_hash)
);

create table if not exists bza_public.companion_beliefs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  moment_id uuid not null references bza_public.companion_moments(id) on delete cascade,
  statement text not null check (length(btrim(statement)) between 1 and 600),
  because text not null,
  -- What would change its mind.
  doubt text not null,
  page integer not null,
  char_offset integer not null,
  content_hash text not null,
  excerpt text not null,
  state text not null default 'held' check (state in ('held','revised','withdrawn')),
  replaces uuid unique references bza_public.companion_beliefs(id) on delete cascade,
  -- Who changed its mind, and with what words. Set when it replaces something or is withdrawn.
  credit text check (credit in ('reader','text')),
  credit_words text,
  -- What the reader made of it.
  response text check (response in ('agree','dispute')),
  reader_words text check (length(reader_words) <= 2000),
  reply text,
  -- The idea on the reader's map, once they have kept it.
  entity_id uuid references bza_public.knowledge_entities(id) on delete set null,
  created_at timestamptz not null default now(),
  check (replaces is null or (credit is not null and credit_words is not null))
);
create index if not exists companion_beliefs_user_idx on bza_public.companion_beliefs (user_id, state, created_at desc);
create index if not exists companion_beliefs_moment_idx on bza_public.companion_beliefs (moment_id);
create index if not exists companion_beliefs_entity_idx on bza_public.companion_beliefs (entity_id);
create index if not exists companion_moments_book_idx on bza_public.companion_moments (book_id);

do $$
declare t text;
begin
  foreach t in array array['companion_moments','companion_beliefs'] loop
    execute format('alter table bza_public.%I enable row level security', t);
    execute format('drop policy if exists "own rows" on bza_public.%I', t);
    execute format('create policy "own rows" on bza_public.%I for all to authenticated
                      using (auth.uid() = user_id) with check (auth.uid() = user_id)', t);
    execute format('revoke all on bza_public.%I from public, anon, authenticated', t);
    execute format('grant select on bza_public.%I to authenticated', t);
    execute format('grant all on bza_public.%I to service_role', t);
  end loop;
end $$;
-- What it said is not the reader's to rewrite. What they made of it is.
grant update (response, entity_id) on bza_public.companion_beliefs to authenticated;

-- ── Changing its mind ─────────────────────────────────────────────────────
--
-- Null if the old belief is not this reader's or is no longer held, so two
-- answers at once cannot both replace it.
create or replace function bza_public.companion_revise(p_user uuid, p_old uuid, p_moment uuid, p_new jsonb)
returns uuid language plpgsql security invoker set search_path = '' as $$
declare
  o record;
  id_ uuid;
begin
  update bza_public.companion_beliefs b set state = 'revised'
   where b.id = p_old and b.user_id = p_user and b.state = 'held' returning b.* into o;
  if o.id is null then return null; end if;
  insert into bza_public.companion_beliefs (user_id, moment_id, statement, because, doubt, page, char_offset, content_hash, excerpt, replaces, credit, credit_words)
    values (p_user, p_moment, p_new ->> 'statement', p_new ->> 'because', p_new ->> 'doubt',
      coalesce((p_new -> 'evidence' ->> 'page')::int, o.page), coalesce((p_new -> 'evidence' ->> 'offset')::int, o.char_offset),
      coalesce(p_new -> 'evidence' ->> 'hash', o.content_hash), coalesce(p_new -> 'evidence' ->> 'excerpt', o.excerpt),
      o.id, p_new ->> 'credit', p_new ->> 'words')
    returning id into id_;
  return id_;
end $$;

-- Everything from one chapter, at once. False if another run has it now.
-- p_thoughts:  [{id, statement, because, doubt, evidence}]
-- p_revisions: [{old, statement, because, doubt, credit, words, evidence?}]
create or replace function bza_public.companion_publish(p_moment uuid, p_token uuid, p_thoughts jsonb, p_revisions jsonb, p_said jsonb)
returns boolean language plpgsql security invoker set search_path = '' as $$
declare
  m record;
  r jsonb;
begin
  select x.* into m from bza_public.companion_moments x where x.id = p_moment for update;
  if m.id is null or m.run_token <> p_token then return false; end if;
  if m.status = 'ready' then return true; end if;
  for r in select * from jsonb_array_elements(p_thoughts) loop
    insert into bza_public.companion_beliefs (id, user_id, moment_id, statement, because, doubt, page, char_offset, content_hash, excerpt)
      values ((r ->> 'id')::uuid, m.user_id, m.id, r ->> 'statement', r ->> 'because', r ->> 'doubt',
        (r -> 'evidence' ->> 'page')::int, (r -> 'evidence' ->> 'offset')::int, r -> 'evidence' ->> 'hash', r -> 'evidence' ->> 'excerpt');
  end loop;
  for r in select * from jsonb_array_elements(p_revisions) loop
    perform bza_public.companion_revise(m.user_id, (r ->> 'old')::uuid, m.id, r);
  end loop;
  update bza_public.companion_moments x set status = 'ready', updated_at = now(), shared = p_said ->> 'shared',
         difference = p_said ->> 'difference', question = p_said ->> 'question', recall = p_said ->> 'recall'
   where x.id = m.id;
  return true;
end $$;

-- What it says when the reader disagrees: it holds, changes its mind, or gives it up.
-- False if the belief is no longer held.
create or replace function bza_public.companion_answer(p_user uuid, p_belief uuid, p_words text, p_verdict text, p_reply text, p_new jsonb)
returns boolean language plpgsql security invoker set search_path = '' as $$
declare b record;
begin
  select x.* into b from bza_public.companion_beliefs x where x.id = p_belief and x.user_id = p_user and x.state = 'held' for update;
  if b.id is null then return false; end if;
  update bza_public.companion_beliefs x set response = 'dispute', reader_words = p_words, reply = p_reply where x.id = b.id;
  if p_verdict = 'revise' then
    perform bza_public.companion_revise(p_user, b.id, b.moment_id, p_new);
  elsif p_verdict = 'withdraw' then
    update bza_public.companion_beliefs x set state = 'withdrawn', credit = 'reader', credit_words = p_new ->> 'words' where x.id = b.id;
  elsif p_verdict <> 'hold' then
    raise exception 'Unknown verdict';
  end if;
  return true;
end $$;

-- ── The reader's side ─────────────────────────────────────────────────────
--
--   agree   they see it the same way. Nothing goes on their map.
--   keep    onto their map as a claim, marked as the companion's idea.
--   undo    takes back either. The idea goes too, if nothing else rests on it.
create or replace function bza_public.companion_review(p_id uuid, p_action text)
returns void language plpgsql security invoker set search_path = '' as $$
declare
  uid uuid := auth.uid();
  b record;
  e_ uuid;
begin
  if uid is null then raise exception 'Not signed in'; end if;
  select x.*, m.book_title into b from bza_public.companion_beliefs x join bza_public.companion_moments m on m.id = x.moment_id
   where x.id = p_id and x.user_id = uid for update of x;
  if b.id is null then raise exception 'That note is no longer there'; end if;
  if p_action = 'agree' then
    update bza_public.companion_beliefs x set response = 'agree' where x.id = b.id;
  elsif p_action = 'keep' then
    if b.entity_id is not null then return; end if;
    insert into bza_public.knowledge_entities as e (user_id, kind, title, title_key, description, metadata)
      values (uid, 'claim', left(b.statement, 300), lower(regexp_replace(btrim(left(b.statement, 300)), '\s+', ' ', 'g')),
              'Your companion''s idea, from reading ' || b.book_title || '. ' || b.because, jsonb_build_object('companion', b.id))
      on conflict (user_id, kind, title_key) do update set title = e.title returning e.id into e_;
    update bza_public.companion_beliefs x set entity_id = e_ where x.id = b.id;
  elsif p_action = 'undo' then
    update bza_public.companion_beliefs x set response = case when x.response = 'agree' then null else x.response end, entity_id = null where x.id = b.id;
    delete from bza_public.knowledge_entities e
     where e.id = b.entity_id and e.user_id = uid and e.metadata ->> 'companion' = b.id::text
       and not exists (select 1 from bza_public.knowledge_assertions x where x.subject_id = e.id or x.object_id = e.id);
  else
    raise exception 'Unknown action';
  end if;
end $$;

revoke execute on function bza_public.companion_revise(uuid, uuid, uuid, jsonb) from public, anon, authenticated;
revoke execute on function bza_public.companion_publish(uuid, uuid, jsonb, jsonb, jsonb) from public, anon, authenticated;
revoke execute on function bza_public.companion_answer(uuid, uuid, text, text, text, jsonb) from public, anon, authenticated;
revoke execute on function bza_public.companion_review(uuid, text) from public, anon;
grant execute on function bza_public.companion_revise(uuid, uuid, uuid, jsonb) to service_role;
grant execute on function bza_public.companion_publish(uuid, uuid, jsonb, jsonb, jsonb) to service_role;
grant execute on function bza_public.companion_answer(uuid, uuid, text, text, text, jsonb) to service_role;
grant execute on function bza_public.companion_review(uuid, text) to authenticated;

notify pgrst, 'reload schema';
