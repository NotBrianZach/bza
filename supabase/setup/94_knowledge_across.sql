-- 94_knowledge_across.sql — connections between books that neither book makes.
--
-- "This chapter on scheduling and that note on grooming have the same shape" is
-- nobody's claim but the reader's. It is kept apart from knowledge_assertions,
-- which hold what a text says, so it cannot be mistaken for that, count as
-- reading on a concept, or stand as a prerequisite.
--
-- Each one rests on a kept passage from each side. Whether those are still there
-- is worked out every time it is looked at, so taking one back shows at once.
--
-- Needs 90 to 93. Safe to run twice.

create table if not exists bza_public.knowledge_across_runs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  books bigint[] not null check (cardinality(books) between 2 and 6),
  model text not null,
  prompt_version text not null,
  state text not null default 'running' check (state in ('running','ready','failed')),
  created_at timestamptz not null default now()
);
create unique index if not exists knowledge_across_runs_one
  on bza_public.knowledge_across_runs (user_id) where state = 'running';

create table if not exists bza_public.knowledge_across (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  run_id uuid references bza_public.knowledge_across_runs(id) on delete set null,
  -- 'reader' once they have taken it on as their own, whatever it rested on.
  origin text not null default 'model' check (origin in ('model','reader')),
  predicate text not null check (predicate in ('analogous_to','contradicts','refines','generalizes')),
  from_entity uuid references bza_public.knowledge_entities(id) on delete set null,
  to_entity uuid references bza_public.knowledge_entities(id) on delete set null,
  from_title text not null,
  to_title text not null,
  statement text not null,
  -- What stands for what: [{"from": "dogs", "to": "jobs"}]
  mapping jsonb not null default '[]',
  preserves text not null,
  -- Where it stops holding. Never empty: one without a limit is not offered.
  limits text not null check (length(btrim(limits)) > 0),
  question text not null check (length(btrim(question)) > 0),
  -- The reader's own words. The suggestion's are never edited.
  comment text check (length(comment) <= 2000),
  status text not null default 'pending' check (status in ('pending','kept','rejected')),
  question_entity uuid references bza_public.knowledge_entities(id) on delete set null,
  fingerprint text not null,
  created_at timestamptz not null default now(),
  reviewed_at timestamptz,
  -- The same two ideas joined the same way are suggested once, whatever was decided.
  unique (user_id, fingerprint)
);
create index if not exists knowledge_across_from_idx on bza_public.knowledge_across (from_entity);
create index if not exists knowledge_across_to_idx on bza_public.knowledge_across (to_entity);
create index if not exists knowledge_across_question_idx on bza_public.knowledge_across (question_entity);
create index if not exists knowledge_across_run_idx on bza_public.knowledge_across (run_id);

create table if not exists bza_public.knowledge_across_support (
  across_id uuid not null references bza_public.knowledge_across(id) on delete cascade,
  side text not null check (side in ('from','to')),
  user_id uuid not null references auth.users(id) on delete cascade,
  assertion_id uuid references bza_public.knowledge_assertions(id) on delete set null,
  evidence_id uuid references bza_public.knowledge_evidence(id) on delete set null,
  book_id bigint references bza_public.books(id) on delete set null,
  primary key (across_id, side)
);
create index if not exists knowledge_across_support_assertion_idx on bza_public.knowledge_across_support (assertion_id);
create index if not exists knowledge_across_support_evidence_idx on bza_public.knowledge_across_support (evidence_id);
create index if not exists knowledge_across_support_book_idx on bza_public.knowledge_across_support (book_id);

do $$
declare t text;
begin
  foreach t in array array['knowledge_across_runs','knowledge_across','knowledge_across_support'] loop
    execute format('alter table bza_public.%I enable row level security', t);
    execute format('drop policy if exists "own rows" on bza_public.%I', t);
    execute format('create policy "own rows" on bza_public.%I for all to authenticated
                      using (auth.uid() = user_id) with check (auth.uid() = user_id)', t);
    execute format('revoke all on bza_public.%I from public, anon, authenticated', t);
    execute format('grant select on bza_public.%I to authenticated', t);
    execute format('grant all on bza_public.%I to service_role', t);
  end loop;
end $$;
-- What was suggested, and what it rests on, are not theirs to rewrite.
grant update (status, origin, comment, question_entity, reviewed_at) on bza_public.knowledge_across to authenticated;

-- ── Looking at them ───────────────────────────────────────────────────────
create or replace view bza_public.knowledge_across_view with (security_invoker = true) as
select a.id, a.user_id, a.status, a.origin, a.predicate, a.from_entity, a.to_entity,
       coalesce(f.title, a.from_title) as from_title, coalesce(t.title, a.to_title) as to_title,
       a.statement, a.mapping, a.preserves, a.limits, a.question, a.comment, a.question_entity, a.created_at,
       (f.id is not null and t.id is not null and s.standing = 2) as supported,
       coalesce(s.passages, '[]') as passages
  from bza_public.knowledge_across a
  left join bza_public.knowledge_entities f on f.id = a.from_entity
  left join bza_public.knowledge_entities t on t.id = a.to_entity
  left join lateral (
    select count(*) filter (where v.id is not null and v.stale_at is null and b.id is not null and b.deleted_at is null) as standing,
           jsonb_agg(jsonb_build_object('side', u.side, 'evidence', v.id, 'book', b.id, 'source', b.title, 'page', v.page,
             'excerpt', v.excerpt, 'stale', v.stale_at is not null, 'gone', b.deleted_at is not null) order by u.side) as passages
      from bza_public.knowledge_across_support u
      left join bza_public.knowledge_evidence v on v.id = u.evidence_id
      left join bza_public.books b on b.id = u.book_id
     where u.across_id = a.id) s on true;
revoke all on bza_public.knowledge_across_view from public, anon, authenticated;
grant select on bza_public.knowledge_across_view to authenticated, service_role;

-- ── What there is to connect ──────────────────────────────────────────────
--
-- Each kept idea in each of these books with its latest passage there. The newest
-- p_each a book.
create or replace function bza_public.knowledge_across_sources(p_user uuid, p_books bigint[], p_each integer default 40)
returns table (book_id bigint, book_title text, entity_id uuid, kind text, title text, description text, assertion_id uuid, evidence_id uuid, excerpt text)
language sql stable security invoker set search_path = '' as $$
  with one as (
    select distinct on (v.book_id, e.id) v.book_id, b.title as book_title, e.id as entity_id, e.kind, e.title, e.description,
           x.id as assertion_id, v.id as evidence_id, v.excerpt, v.created_at
      from bza_public.knowledge_evidence v
      join bza_public.knowledge_assertions x on x.id = v.assertion_id
      join bza_public.knowledge_entities w on w.id = x.subject_id and w.kind = 'work' and w.book_id = v.book_id
      join bza_public.knowledge_entities e on e.id = x.object_id and e.kind not in ('work','activity')
      join bza_public.books b on b.id = v.book_id and b.user_id = p_user and b.deleted_at is null
     where v.user_id = p_user and v.book_id = any (p_books) and v.stale_at is null
     order by v.book_id, e.id, v.created_at desc, v.id
  ), ranked as (
    select one.*, row_number() over (partition by one.book_id order by one.created_at desc, one.entity_id) as n from one
  )
  select r.book_id, r.book_title, r.entity_id, r.kind, r.title, r.description, r.assertion_id, r.evidence_id, r.excerpt
    from ranked r where r.n <= p_each order by r.book_id, r.n
$$;

-- ── Saving what was found ─────────────────────────────────────────────────
--
-- Every passage is looked up again here, as the reader may have taken one back
-- meanwhile. A suggestion that has lost one is left out. Null if this run is over.
create or replace function bza_public.knowledge_across_publish(p_run uuid, p_rows jsonb)
returns integer language plpgsql security invoker set search_path = '' as $$
declare
  g record;
  r record;
  l record;
  t record;
  id_ uuid;
  n integer := 0;
begin
  select x.* into g from bza_public.knowledge_across_runs x where x.id = p_run for update;
  if g.id is null or g.state = 'failed' then return null; end if;
  if g.state = 'ready' then return (select count(*) from bza_public.knowledge_across a where a.run_id = p_run); end if;
  for r in select * from jsonb_to_recordset(p_rows) as z(predicate text, from_entity uuid, from_evidence uuid, to_entity uuid, to_evidence uuid,
             statement text, mapping jsonb, preserves text, limits text, question text, fingerprint text)
  loop
    select * into l from bza_public.knowledge_across_sources_of(g.user_id, g.books, r.from_entity, r.from_evidence);
    select * into t from bza_public.knowledge_across_sources_of(g.user_id, g.books, r.to_entity, r.to_evidence);
    if l.book_id is null or t.book_id is null or l.book_id = t.book_id or r.from_entity = r.to_entity then continue; end if;
    id_ := null;
    insert into bza_public.knowledge_across (user_id, run_id, predicate, from_entity, to_entity, from_title, to_title,
        statement, mapping, preserves, limits, question, fingerprint)
      values (g.user_id, g.id, r.predicate, r.from_entity, r.to_entity, l.title, t.title,
        r.statement, coalesce(r.mapping, '[]'), r.preserves, r.limits, r.question, r.fingerprint)
      on conflict (user_id, fingerprint) do nothing returning id into id_;
    if id_ is null then continue; end if;
    insert into bza_public.knowledge_across_support (across_id, side, user_id, assertion_id, evidence_id, book_id)
      values (id_, 'from', g.user_id, l.assertion_id, r.from_evidence, l.book_id), (id_, 'to', g.user_id, t.assertion_id, r.to_evidence, t.book_id);
    n := n + 1;
  end loop;
  update bza_public.knowledge_across_runs x set state = 'ready' where x.id = p_run;
  return n;
end $$;

-- Where one passage really is from, if it is this reader's and about this idea.
create or replace function bza_public.knowledge_across_sources_of(p_user uuid, p_books bigint[], p_entity uuid, p_evidence uuid)
returns table (book_id bigint, assertion_id uuid, title text)
language sql stable security invoker set search_path = '' as $$
  select v.book_id, x.id, e.title
    from bza_public.knowledge_evidence v
    join bza_public.knowledge_assertions x on x.id = v.assertion_id and x.object_id = p_entity
    join bza_public.knowledge_entities e on e.id = p_entity and e.user_id = p_user
    join bza_public.books b on b.id = v.book_id and b.user_id = p_user and b.deleted_at is null
   where v.id = p_evidence and v.user_id = p_user and v.stale_at is null and v.book_id = any (p_books)
$$;

-- ── Deciding ──────────────────────────────────────────────────────────────
--
--   keep     onto the map, as something suggested and kept. Its passages must be there.
--   own      the same, as the reader's own view, which needs no passage.
--   reject   not suggested again.
--   undo     back to undecided. Takes back the question it raised, if nothing else uses it.
-- p_ask: also put its question among their open questions.
create or replace function bza_public.knowledge_across_review(p_id uuid, p_action text, p_ask boolean default false)
returns void language plpgsql security invoker set search_path = '' as $$
declare
  uid uuid := auth.uid();
  a record;
  q uuid;
begin
  if uid is null then raise exception 'Not signed in'; end if;
  select x.* into a from bza_public.knowledge_across x where x.id = p_id and x.user_id = uid for update;
  if a.id is null then raise exception 'That connection is no longer there'; end if;
  if p_action in ('keep','own') then
    if p_action = 'keep' and not (select v.supported from bza_public.knowledge_across_view v where v.id = p_id) then
      raise exception 'A passage this rests on is no longer on your map';
    end if;
    if p_ask and a.question_entity is null then
      insert into bza_public.knowledge_entities as e (user_id, kind, title, title_key, description, metadata)
        values (uid, 'question', left(a.question, 300), lower(regexp_replace(btrim(left(a.question, 300)), '\s+', ' ', 'g')), a.limits,
                jsonb_build_object('across', a.id))
        on conflict (user_id, kind, title_key) do update set title = e.title returning e.id into q;
    end if;
    update bza_public.knowledge_across x set status = 'kept', reviewed_at = now(), question_entity = coalesce(q, x.question_entity),
           origin = case when p_action = 'own' then 'reader' else x.origin end where x.id = p_id;
  elsif p_action in ('reject','undo') then
    update bza_public.knowledge_across x set status = case p_action when 'reject' then 'rejected' else 'pending' end,
           reviewed_at = case p_action when 'reject' then now() end, question_entity = null, origin = 'model' where x.id = p_id;
    delete from bza_public.knowledge_entities e
     where e.id = a.question_entity and e.user_id = uid and e.metadata ->> 'across' = a.id::text
       and not exists (select 1 from bza_public.knowledge_assertions x where x.subject_id = e.id or x.object_id = e.id);
  else
    raise exception 'Unknown action';
  end if;
end $$;

revoke execute on function bza_public.knowledge_across_sources(uuid, bigint[], integer) from public, anon, authenticated;
revoke execute on function bza_public.knowledge_across_sources_of(uuid, bigint[], uuid, uuid) from public, anon, authenticated;
revoke execute on function bza_public.knowledge_across_publish(uuid, jsonb) from public, anon, authenticated;
revoke execute on function bza_public.knowledge_across_review(uuid, text, boolean) from public, anon;
grant execute on function bza_public.knowledge_across_sources(uuid, bigint[], integer) to service_role;
grant execute on function bza_public.knowledge_across_sources_of(uuid, bigint[], uuid, uuid) to service_role;
grant execute on function bza_public.knowledge_across_publish(uuid, jsonb) to service_role;
grant execute on function bza_public.knowledge_across_review(uuid, text, boolean) to authenticated;

notify pgrst, 'reload schema';
