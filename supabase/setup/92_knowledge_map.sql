-- 92_knowledge_map.sql — telling ideas apart, remembering a no, and finding the old ones.
--
-- Replaces knowledge_accept from 90, so run this again after ever re-running 90.
-- Needs 91. Safe to run twice.

-- ── One title, two ideas ──────────────────────────────────────────────────
--
-- Unchanged from 90 except where an idea is new: two ideas may share a title.
-- They are kept apart when the reader says so (payload.sense), and always when
-- they are linked to different atlas concepts. A link is never overwritten.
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
  key text;
  held record;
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
        key := lower(regexp_replace(btrim(p.payload ->> 'title'), '\s+', ' ', 'g'));
        select e.id, e.canonical_concept_id into held from bza_public.knowledge_entities e
         where e.user_id = uid and e.kind = coalesce(p.payload ->> 'kind', 'concept') and e.title_key = key;
        if held.id is not null and (p.payload ->> 'sense' = 'separate'
             or held.canonical_concept_id <> ref ->> 'canonical') then
          -- Another sense of the title. Use the one already set apart for this
          -- concept, or set one apart, under a key that is the same every time.
          select e.id into ent from bza_public.knowledge_entities e
           where e.user_id = uid and e.kind = coalesce(p.payload ->> 'kind', 'concept')
             and left(e.title_key, length(key) + 2) = key || ' #'
             and e.canonical_concept_id = ref ->> 'canonical'
           order by e.created_at limit 1;
          key := key || ' #' || left(p.id::text, 8);
        end if;
        if ent is null then
          insert into bza_public.knowledge_entities as e
            (user_id, kind, title, title_key, description, canonical_concept_id, metadata)
          values (uid, coalesce(p.payload ->> 'kind', 'concept'), p.payload ->> 'title', key,
            p.payload ->> 'description', ref ->> 'canonical', coalesce(p.payload -> 'metadata', '{}'))
          on conflict (user_id, kind, title_key) do update
            set canonical_concept_id = coalesce(e.canonical_concept_id, excluded.canonical_concept_id)
          returning e.id into ent;
        end if;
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

-- ── Remembering a no ──────────────────────────────────────────────────────
--
-- What was proposed, from which passage: see fingerprint() in proposals.ts. The
-- same suggestion from the same words is not made twice. The same idea found in
-- other words is a new suggestion. Restoring one lifts it, because only rejected
-- rows are looked up.
alter table bza_public.knowledge_proposals add column if not exists fingerprint text;
create index if not exists knowledge_proposals_fingerprint_idx
  on bza_public.knowledge_proposals (user_id, fingerprint) where status = 'rejected';

-- ── Finding ideas in the whole map ────────────────────────────────────────
--
-- Nearest first: named in the text or linked to a concept asked for (0), sharing
-- words with it (1), from the book in hand (2), joined to one of the named ones
-- (3), then the rest, newest first (4). Ranked before it is cut, so age never
-- hides an exact match. `total` says how many there were.
create or replace function bza_public.knowledge_candidates(
  p_user uuid, p_text text, p_concepts text[] default '{}', p_book bigint default null, p_max integer default 120)
returns table (id uuid, kind text, title text, description text, aliases text[], canonical_concept_id text, tier integer, total bigint)
language sql stable security invoker set search_path = '' as $$
  with body as (
    select ' ' || btrim(regexp_replace(lower(left(p_text, 40000)), '[^[:alnum:]]+', ' ', 'g')) || ' ' as t
  ), asked as (
    select t, replace(plainto_tsquery('pg_catalog.english', t)::text, '&', '|')::tsquery as q from body
  ), pool as (
    select e.*, to_tsvector('pg_catalog.english', e.title || ' ' || array_to_string(e.aliases, ' ')) as v
      from bza_public.knowledge_entities e
     where e.user_id = p_user and e.kind not in ('work', 'activity')
  ), named as (
    select p.id from pool p, asked
     where p.canonical_concept_id = any (p_concepts)
        or exists (select 1 from unnest(p.title || p.aliases) n,
                     lateral (select btrim(regexp_replace(lower(n), '[^[:alnum:]]+', ' ', 'g')) as w) x
                    where length(x.w) > 2 and position(' ' || x.w || ' ' in asked.t) > 0)
  ), joined as (
    select case when x.subject_id = n.id then x.object_id else x.subject_id end as id
      from named n join bza_public.knowledge_assertions x on x.subject_id = n.id or x.object_id = n.id
  ), here as (
    select x.object_id as id from bza_public.knowledge_entities w
      join bza_public.knowledge_assertions x on x.subject_id = w.id
     where w.user_id = p_user and w.kind = 'work' and w.book_id = p_book
  )
  select p.id, p.kind, p.title, p.description, p.aliases, p.canonical_concept_id,
         case when p.id in (select n.id from named n) then 0 when p.v @@ asked.q then 1
              when p.id in (select h.id from here h) then 2 when p.id in (select j.id from joined j) then 3 else 4 end as tier,
         count(*) over () as total
    from pool p, asked
   order by tier, ts_rank(p.v, asked.q) desc, p.created_at desc, p.id
   limit greatest(1, least(p_max, 500))
$$;
revoke execute on function bza_public.knowledge_candidates(uuid, text, text[], bigint, integer) from public, anon;
grant execute on function bza_public.knowledge_candidates(uuid, text, text[], bigint, integer) to authenticated, service_role;

-- ── The page of all of them ───────────────────────────────────────────────
create or replace view bza_public.knowledge_ideas with (security_invoker = true) as
select e.user_id, e.id, e.kind, e.title, e.description, e.aliases, e.canonical_concept_id, e.stance, e.created_at,
       lower(e.title || ' ' || array_to_string(e.aliases, ' ') || ' ' || coalesce(e.description, '')) as search,
       (e.stance = 'disagree' or exists (select 1 from bza_public.knowledge_assertions x
          where x.predicate = 'contradicts' and (x.subject_id = e.id or x.object_id = e.id))) as disputed,
       (e.kind = 'question' and not exists (select 1 from bza_public.knowledge_assertions x
          where x.predicate <> 'raises' and (x.subject_id = e.id or x.object_id = e.id))) as unanswered
  from bza_public.knowledge_entities e
 where e.kind not in ('work', 'activity');
revoke all on bza_public.knowledge_ideas from public, anon, authenticated;
grant select on bza_public.knowledge_ideas to authenticated, service_role;

-- ── Saying yes to a link after the fact ───────────────────────────────────
--
-- A passage accepted before its idea was linked is not counted as reading on that
-- concept. This is the reader saying that it is.
create or replace function bza_public.knowledge_confirm_anchor(p_proposal uuid, p_concept text)
returns void language plpgsql security invoker set search_path = '' as $$
declare uid uuid := auth.uid();
begin
  if uid is null then raise exception 'Not signed in'; end if;
  insert into bza_public.knowledge_anchor_reviews (user_id, proposal_id, entity_id, canonical_concept_id)
  select uid, p.id, e.id, p_concept
    from bza_public.knowledge_proposals p
    join bza_public.knowledge_entities e on e.id = p.result_entity and e.user_id = uid
   where p.id = p_proposal and p.user_id = uid and p.status = 'accepted' and e.canonical_concept_id = p_concept
  on conflict do nothing;
  if not exists (select 1 from bza_public.knowledge_anchor_reviews r
                  where r.user_id = uid and r.proposal_id = p_proposal and r.canonical_concept_id = p_concept) then
    raise exception 'What this idea is linked to has changed. Look at it again';
  end if;
end $$;
revoke execute on function bza_public.knowledge_confirm_anchor(uuid, text) from public, anon;
grant execute on function bza_public.knowledge_confirm_anchor(uuid, text) to authenticated;

notify pgrst, 'reload schema';
