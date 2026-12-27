-- 90_knowledge.sql — a reader's own knowledge, built from what they read.
--
-- Three layers, and this file is two of them:
--
--   canonical   the maths atlas in lib/concepts. Code, reviewed by hand, and
--               not touched from here. An entity may POINT at a node in it.
--   candidate   knowledge_proposals. What a model suggested. Never treated as
--               something the reader knows.
--   personal    knowledge_entities + knowledge_assertions. Only ever written by
--               knowledge_accept(), which a reader's own action calls.
--
-- Four things that are easy to confuse are kept in four places:
--   how sure the model was        knowledge_proposals.confidence
--   whether the reader took it    knowledge_proposals.status
--   whether the reader AGREES     knowledge_entities.stance
--   whether the reader CAN DO IT  concept_point_strength (unchanged, and nothing
--                                 here writes to it)
--
-- So accepting "Burnyeat claims X" records that the book claims X. It does not
-- record that X is true, or that the reader thinks so.
--
-- An assertion lives exactly as long as some evidence for it does. That one rule
-- is what makes undoing a chapter safe when another chapter said the same thing.
--
-- knowledge_nodes and knowledge_edges (62) are a different, per-book feature and
-- are left alone.

create table if not exists bza_public.knowledge_entities (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  kind text not null check (kind in
    ('concept','claim','argument','definition','example','procedure','question','activity','work')),
  title text not null check (length(btrim(title)) between 1 and 300),
  -- Lowercased title, or 'book:<id>' for a work, so two books may share a title.
  title_key text not null,
  description text,
  aliases text[] not null default '{}',
  -- A node id in the maths atlas. Not a foreign key: the atlas is code.
  canonical_concept_id text,
  -- Set for a work. The entity outlives the book, because the notes should.
  book_id bigint references bza_public.books(id) on delete set null,
  stance text not null default 'undecided'
    check (stance in ('undecided','agree','disagree')),
  metadata jsonb not null default '{}',
  created_at timestamptz not null default now(),
  unique (user_id, kind, title_key)
);

create table if not exists bza_public.knowledge_ingestions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  book_id bigint references bza_public.books(id) on delete set null,
  section_title text not null,
  start_page integer not null,
  end_page integer not null,
  start_offset integer not null,
  content_hash text not null,
  model text not null,
  prompt_version text not null,
  -- The same text read the same way is the same ingestion. A deliberate
  -- "analyze again" is the next run.
  run integer not null default 1,
  status text not null default 'running' check (status in ('running','ready','failed')),
  -- The first pass, kept so a run that dies later does not pay for it twice.
  extraction jsonb,
  observation text,
  note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, book_id, start_offset, content_hash, model, prompt_version, run)
);

create table if not exists bza_public.knowledge_proposals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  ingestion_id uuid not null references bza_public.knowledge_ingestions(id) on delete cascade,
  position integer not null,
  section text not null check (section in ('known','new','connection','question','practice')),
  operation text not null check (operation in
    ('LINK','CREATE','ALIAS','RELATE','REFINE','GENERALIZE','DISTINGUISH','CONTRADICT','ANALOGIZE','SPLIT','MERGE')),
  payload jsonb not null,
  evidence jsonb not null,
  rationale text,
  confidence real,
  -- What this is about, normalised, so a rejection can be remembered.
  subject_key text not null,
  status text not null default 'pending' check (status in ('pending','accepted','rejected')),
  reject_reason text,
  result_entity uuid references bza_public.knowledge_entities(id) on delete set null,
  result_assertion uuid,
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  -- Nothing may be proposed without a passage that says it.
  constraint knowledge_proposals_has_evidence check (
    jsonb_typeof(evidence) = 'array' and jsonb_array_length(evidence) > 0)
);

create table if not exists bza_public.knowledge_assertions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  subject_id uuid not null references bza_public.knowledge_entities(id) on delete cascade,
  predicate text not null check (predicate in
    ('mentions','assumes','introduces','explains','demonstrates','applies','exercises','assesses',
     'proves','claims','raises','supports','refines','generalizes','distinguished_from',
     'contradicts','analogous_to')),
  object_id uuid not null references bza_public.knowledge_entities(id) on delete cascade,
  note text,
  proposed_by text not null default 'reader',
  confidence real,
  created_at timestamptz not null default now(),
  unique (user_id, subject_id, predicate, object_id),
  check (subject_id <> object_id)
);

create table if not exists bza_public.knowledge_evidence (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  assertion_id uuid not null references bza_public.knowledge_assertions(id) on delete cascade,
  proposal_id uuid references bza_public.knowledge_proposals(id) on delete set null,
  book_id bigint references bza_public.books(id) on delete set null,
  page integer,
  char_offset integer,
  -- Of the whole passage, so a changed text can be told from a moved one.
  content_hash text not null,
  excerpt text not null,
  created_at timestamptz not null default now()
);

create table if not exists bza_public.knowledge_revisions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  ingestion_id uuid references bza_public.knowledge_ingestions(id) on delete set null,
  action text not null check (action in ('accept','undo')),
  changes jsonb not null,
  created_at timestamptz not null default now()
);

create index if not exists knowledge_proposals_ingestion_idx on bza_public.knowledge_proposals (ingestion_id, position);
create index if not exists knowledge_proposals_rejected_idx on bza_public.knowledge_proposals (user_id, reviewed_at desc) where status = 'rejected';
create index if not exists knowledge_ingestions_book_idx on bza_public.knowledge_ingestions (book_id);
create index if not exists knowledge_entities_book_idx on bza_public.knowledge_entities (book_id);
create index if not exists knowledge_assertions_subject_idx on bza_public.knowledge_assertions (subject_id);
create index if not exists knowledge_assertions_object_idx on bza_public.knowledge_assertions (object_id);
create index if not exists knowledge_evidence_assertion_idx on bza_public.knowledge_evidence (assertion_id);
create index if not exists knowledge_evidence_proposal_idx on bza_public.knowledge_evidence (proposal_id);
create index if not exists knowledge_evidence_book_idx on bza_public.knowledge_evidence (book_id);
create index if not exists knowledge_revisions_user_idx on bza_public.knowledge_revisions (user_id, created_at desc);

do $$
declare t text;
begin
  foreach t in array array['knowledge_entities','knowledge_ingestions','knowledge_proposals',
                           'knowledge_assertions','knowledge_evidence','knowledge_revisions'] loop
    execute format('alter table bza_public.%I enable row level security', t);
    execute format('drop policy if exists "own rows" on bza_public.%I', t);
    execute format('create policy "own rows" on bza_public.%I for all to authenticated
                      using (auth.uid() = user_id) with check (auth.uid() = user_id)', t);
    execute format('revoke all on bza_public.%I from public, anon, authenticated', t);
    execute format('grant select, insert, update, delete on bza_public.%I to authenticated', t);
    execute format('grant all on bza_public.%I to service_role', t);
  end loop;
end $$;

-- ── Accepting ─────────────────────────────────────────────────────────────
--
-- One transaction, so a chapter is never half accepted. SECURITY INVOKER: it can
-- do nothing the reader's own RLS would refuse.

create or replace function bza_public.knowledge_accept(p_ids uuid[])
returns integer language plpgsql security invoker set search_path = '' as $$
declare
  uid uuid := auth.uid();
  p record;
  ing record;
  ref jsonb;
  work uuid;
  ent uuid;
  a uuid;
  b uuid;
  asr uuid;
  n integer := 0;
begin
  if uid is null then raise exception 'Not signed in'; end if;

  -- Ideas before the connections between them.
  for p in
    select * from bza_public.knowledge_proposals
     where id = any(p_ids) and user_id = uid and status <> 'accepted'
     order by (section = 'connection'), position
     for update
  loop
    select i.* into ing from bza_public.knowledge_ingestions i where i.id = p.ingestion_id;
    ent := null;

    if p.section <> 'connection' then
      insert into bza_public.knowledge_entities (user_id, kind, title, title_key, book_id)
        select uid, 'work', left(bk.title, 300), 'book:' || bk.id, bk.id
          from bza_public.books bk where bk.id = ing.book_id
        on conflict (user_id, kind, title_key) do nothing;
      select e.id into work from bza_public.knowledge_entities e
       where e.user_id = uid and e.kind = 'work' and e.title_key = 'book:' || ing.book_id;
      if work is null then raise exception 'That book is no longer in your library'; end if;

      ref := p.payload -> 'target';
      if ref ? 'entity' then
        select e.id into ent from bza_public.knowledge_entities e
         where e.id = (ref ->> 'entity')::uuid and e.user_id = uid;
        if ent is null then raise exception 'The idea this belongs to is no longer there'; end if;
        if p.operation in ('ALIAS','MERGE') and p.payload ->> 'title' is not null then
          update bza_public.knowledge_entities e
             set aliases = array_append(e.aliases, p.payload ->> 'title')
           where e.id = ent and lower(e.title) <> lower(p.payload ->> 'title')
             and not (p.payload ->> 'title' = any(e.aliases));
        end if;
      else
        insert into bza_public.knowledge_entities as e
          (user_id, kind, title, title_key, description, canonical_concept_id, metadata)
        values (
          uid,
          coalesce(p.payload ->> 'kind', 'concept'),
          p.payload ->> 'title',
          lower(regexp_replace(btrim(p.payload ->> 'title'), '\s+', ' ', 'g')),
          p.payload ->> 'description',
          ref ->> 'canonical',
          coalesce(p.payload -> 'metadata', '{}'))
        on conflict (user_id, kind, title_key) do update
          set canonical_concept_id = coalesce(e.canonical_concept_id, excluded.canonical_concept_id)
        returning e.id into ent;
      end if;
      a := work;
      b := ent;
    else
      a := bza_public.knowledge_resolve(p.payload -> 'from');
      b := bza_public.knowledge_resolve(p.payload -> 'to');
      if a is null or b is null then
        raise exception 'Accept both ideas before the connection between them';
      end if;
    end if;

    insert into bza_public.knowledge_assertions as x
      (user_id, subject_id, predicate, object_id, note, proposed_by, confidence)
    values (uid, a, p.payload ->> 'predicate', b,
            case when p.section = 'connection' then p.rationale end, ing.model, p.confidence)
    on conflict (user_id, subject_id, predicate, object_id) do update set note = coalesce(x.note, excluded.note)
    returning x.id into asr;

    insert into bza_public.knowledge_evidence
      (user_id, assertion_id, proposal_id, book_id, page, char_offset, content_hash, excerpt)
    select uid, asr, p.id, ing.book_id, (v ->> 'page')::int, (v ->> 'offset')::int, v ->> 'hash', v ->> 'excerpt'
      from jsonb_array_elements(p.evidence) v;

    update bza_public.knowledge_proposals
       set status = 'accepted', reject_reason = null, result_entity = ent,
           result_assertion = asr, reviewed_at = now()
     where id = p.id;
    n := n + 1;
  end loop;

  if n > 0 then
    insert into bza_public.knowledge_revisions (user_id, ingestion_id, action, changes)
    select uid, q.ingestion_id, 'accept', jsonb_agg(jsonb_build_object(
             'proposal', q.id, 'entity', q.result_entity, 'assertion', q.result_assertion))
      from bza_public.knowledge_proposals q
     where q.id = any(p_ids) and q.user_id = uid and q.status = 'accepted'
     group by q.ingestion_id;
  end if;
  return n;
end $$;

-- A connection names each end as something already held, something in the atlas,
-- or another proposal from the same reading.
create or replace function bza_public.knowledge_resolve(ref jsonb)
returns uuid language sql stable security invoker set search_path = '' as $$
  select case
    when ref ? 'entity' then
      (select e.id from bza_public.knowledge_entities e
        where e.id = (ref ->> 'entity')::uuid and e.user_id = auth.uid())
    when ref ? 'proposal' then
      (select p.result_entity from bza_public.knowledge_proposals p
        where p.id = (ref ->> 'proposal')::uuid and p.user_id = auth.uid() and p.status = 'accepted')
  end
$$;

-- ── Undoing ───────────────────────────────────────────────────────────────
--
-- Takes back exactly what these proposals added. Connections resting on them go
-- too. Anything another chapter also supports stays.

create or replace function bza_public.knowledge_undo(p_ids uuid[])
returns integer language plpgsql security invoker set search_path = '' as $$
declare
  uid uuid := auth.uid();
  ids uuid[];
  touched uuid[];
  asserted uuid[];
begin
  if uid is null then raise exception 'Not signed in'; end if;

  select array_agg(p.id) into ids from bza_public.knowledge_proposals p
   where p.user_id = uid and p.status = 'accepted'
     and (p.id = any(p_ids)
       or (p.section = 'connection' and (
             (p.payload #>> '{from,proposal}')::uuid = any(p_ids)
          or (p.payload #>> '{to,proposal}')::uuid = any(p_ids))));
  if ids is null then return 0; end if;

  select array_agg(distinct p.result_assertion) into asserted
    from bza_public.knowledge_proposals p where p.id = any(ids);
  select array_agg(distinct e) into touched
    from bza_public.knowledge_assertions x, unnest(array[x.subject_id, x.object_id]) e
   where x.id = any(asserted);

  insert into bza_public.knowledge_revisions (user_id, ingestion_id, action, changes)
  select uid, p.ingestion_id, 'undo', jsonb_agg(jsonb_build_object(
           'proposal', p.id, 'payload', p.payload, 'entity', p.result_entity, 'assertion', p.result_assertion))
    from bza_public.knowledge_proposals p where p.id = any(ids) group by p.ingestion_id;

  update bza_public.knowledge_entities e
     set aliases = array_remove(e.aliases, p.payload ->> 'title')
    from bza_public.knowledge_proposals p
   where p.id = any(ids) and p.operation in ('ALIAS','MERGE') and p.result_entity = e.id;

  delete from bza_public.knowledge_evidence v where v.proposal_id = any(ids) and v.user_id = uid;
  delete from bza_public.knowledge_assertions x
   where x.id = any(asserted)
     and not exists (select 1 from bza_public.knowledge_evidence v where v.assertion_id = x.id);
  delete from bza_public.knowledge_entities e
   where e.id = any(touched)
     and not exists (select 1 from bza_public.knowledge_assertions x
                      where x.subject_id = e.id or x.object_id = e.id);

  update bza_public.knowledge_proposals
     set status = 'pending', result_entity = null, result_assertion = null, reviewed_at = null
   where id = any(ids);
  return array_length(ids, 1);
end $$;

-- `from public` matters: see 69.
revoke execute on function bza_public.knowledge_accept(uuid[]) from public, anon;
revoke execute on function bza_public.knowledge_undo(uuid[]) from public, anon;
revoke execute on function bza_public.knowledge_resolve(jsonb) from public, anon;
grant execute on function bza_public.knowledge_accept(uuid[]) to authenticated;
grant execute on function bza_public.knowledge_undo(uuid[]) to authenticated;
grant execute on function bza_public.knowledge_resolve(jsonb) to authenticated;

notify pgrst, 'reload schema';
