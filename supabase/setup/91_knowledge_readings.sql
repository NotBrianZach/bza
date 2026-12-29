-- 91_knowledge_readings.sql — which passages a reader kept about an atlas concept.
--
-- The way from a concept back to a page: "Read Chapter 3", under a game or on a
-- blocked road. Read-only over 90, plus the two things 90 had nowhere to put.
--
-- An entity POINTING at a concept is not enough to recommend a passage. Accepting
-- one can fill in the pointer on an idea that older books already mention, and
-- undoing never clears it. So a passage counts only if the reader accepted a
-- proposal that named that concept, or was shown the concept and accepted then.
-- The second is knowledge_anchor_reviews.
--
-- Safe to run twice.

create table if not exists bza_public.knowledge_anchor_reviews (
  user_id uuid not null references auth.users(id) on delete cascade,
  proposal_id uuid not null references bza_public.knowledge_proposals(id) on delete cascade,
  entity_id uuid not null references bza_public.knowledge_entities(id) on delete cascade,
  canonical_concept_id text not null,
  created_at timestamptz not null default now(),
  primary key (user_id, proposal_id, canonical_concept_id)
);
alter table bza_public.knowledge_anchor_reviews enable row level security;
drop policy if exists "own rows" on bza_public.knowledge_anchor_reviews;
create policy "own rows" on bza_public.knowledge_anchor_reviews for all to authenticated
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
revoke all on bza_public.knowledge_anchor_reviews from public, anon, authenticated;
grant select, insert, delete on bza_public.knowledge_anchor_reviews to authenticated;
grant all on bza_public.knowledge_anchor_reviews to service_role;

-- Set by the reader's own page when the passage is no longer in the text.
alter table bza_public.knowledge_evidence add column if not exists stale_at timestamptz;

create index if not exists knowledge_entities_canonical_idx
  on bza_public.knowledge_entities (user_id, canonical_concept_id) where canonical_concept_id is not null;
create index if not exists knowledge_anchor_reviews_proposal_idx
  on bza_public.knowledge_anchor_reviews (proposal_id);
create index if not exists knowledge_anchor_reviews_entity_idx
  on bza_public.knowledge_anchor_reviews (entity_id);

-- Runs as whoever asks, so RLS applies. The service role bypasses RLS: a server
-- reading with it must filter on user_id.
create or replace view bza_public.knowledge_readings with (security_invoker = true) as
select v.user_id, o.canonical_concept_id as concept_id, v.book_id, b.title as book_title,
       x.id as assertion_id, v.id as evidence_id, x.predicate,
       i.section_title as section, i.start_offset as section_start,
       v.page, v.char_offset, v.excerpt
  from bza_public.knowledge_evidence v
  join bza_public.knowledge_proposals p
    on p.id = v.proposal_id and p.user_id = v.user_id
   and p.status = 'accepted' and p.result_assertion = v.assertion_id
  join bza_public.knowledge_ingestions i
    on i.id = p.ingestion_id and i.user_id = v.user_id and i.book_id = v.book_id
  join bza_public.knowledge_assertions x on x.id = v.assertion_id and x.user_id = v.user_id
  join bza_public.knowledge_entities s
    on s.id = x.subject_id and s.user_id = v.user_id and s.kind = 'work' and s.book_id = v.book_id
  join bza_public.knowledge_entities o on o.id = x.object_id and o.user_id = v.user_id
  join bza_public.books b on b.id = v.book_id and b.user_id = v.user_id and b.deleted_at is null
 where o.canonical_concept_id is not null
   and v.stale_at is null
   and v.char_offset is not null
   and x.predicate in ('introduces','explains','demonstrates','proves','applies','exercises','assesses')
   and (p.payload #>> '{target,canonical}' = o.canonical_concept_id
     or exists (select 1 from bza_public.knowledge_anchor_reviews r
                 where r.proposal_id = p.id and r.user_id = v.user_id
                   and r.entity_id = o.id and r.canonical_concept_id = o.canonical_concept_id));
revoke all on bza_public.knowledge_readings from public, anon, authenticated;
grant select on bza_public.knowledge_readings to authenticated, service_role;

-- Accept, and record which atlas concepts the reader was shown while doing it.
-- p_anchors: [{"proposal": uuid, "concept": text}]. One transaction with the accept.
create or replace function bza_public.knowledge_accept_linked(p_ids uuid[], p_anchors jsonb)
returns integer language plpgsql security invoker set search_path = '' as $$
declare
  uid uuid := auth.uid();
  n integer;
  a record;
begin
  n := bza_public.knowledge_accept(p_ids);
  for a in select (v ->> 'proposal')::uuid as proposal, v ->> 'concept' as concept
             from jsonb_array_elements(coalesce(p_anchors, '[]')) v
  loop
    if not a.proposal = any(p_ids) then raise exception 'Only something being accepted can be linked'; end if;
    insert into bza_public.knowledge_anchor_reviews (user_id, proposal_id, entity_id, canonical_concept_id)
    select uid, p.id, e.id, a.concept
      from bza_public.knowledge_proposals p
      join bza_public.knowledge_entities e on e.id = p.result_entity and e.user_id = uid
     where p.id = a.proposal and p.user_id = uid and p.status = 'accepted'
       and e.canonical_concept_id = a.concept
    on conflict do nothing;
    if not exists (select 1 from bza_public.knowledge_anchor_reviews r
                    where r.user_id = uid and r.proposal_id = a.proposal and r.canonical_concept_id = a.concept) then
      raise exception 'What this idea is linked to has changed. Look at it again before accepting';
    end if;
  end loop;
  return n;
end $$;
revoke execute on function bza_public.knowledge_accept_linked(uuid[], jsonb) from public, anon;
grant execute on function bza_public.knowledge_accept_linked(uuid[], jsonb) to authenticated;

-- Taking a proposal back takes back what was confirmed with it. Accepting it
-- again has to ask again.
create or replace function bza_public.knowledge_forget_anchor()
returns trigger language plpgsql security invoker set search_path = '' as $$
begin
  delete from bza_public.knowledge_anchor_reviews r where r.proposal_id = new.id and r.user_id = new.user_id;
  return new;
end $$;
revoke execute on function bza_public.knowledge_forget_anchor() from public, anon;
drop trigger if exists knowledge_forget_anchor on bza_public.knowledge_proposals;
create trigger knowledge_forget_anchor after update of status on bza_public.knowledge_proposals
  for each row when (old.status = 'accepted' and new.status <> 'accepted')
  execute function bza_public.knowledge_forget_anchor();

notify pgrst, 'reload schema';
