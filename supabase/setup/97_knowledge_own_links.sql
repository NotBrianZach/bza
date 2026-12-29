-- 97_knowledge_own_links.sql — connections the reader draws themselves.
--
-- A connection used to start as a suggestion from a reading, with a passage. One
-- the reader draws has proposed_by = 'reader' and needs no passage: it is theirs,
-- and no text has to say it.
--
-- Needs 90 to 92. Safe to run twice.

create or replace function bza_public.knowledge_connect(p_from uuid, p_to uuid, p_predicate text, p_note text default null)
returns uuid language plpgsql security invoker set search_path = '' as $$
declare
  uid uuid := auth.uid();
  id_ uuid;
begin
  if uid is null then raise exception 'Not signed in'; end if;
  if p_from = p_to then raise exception 'Pick a different idea'; end if;
  if (select count(*) from bza_public.knowledge_entities e
       where e.id in (p_from, p_to) and e.user_id = uid and e.kind not in ('work', 'activity')) <> 2 then
    raise exception 'That idea is not on your map any more';
  end if;
  if p_predicate is null or p_predicate not in ('assumes','applies','supports','demonstrates','proves','refines','generalizes','distinguished_from','contradicts','analogous_to') then
    raise exception 'Unknown connection';
  end if;
  insert into bza_public.knowledge_assertions (user_id, subject_id, predicate, object_id, note, proposed_by)
    values (uid, p_from, p_predicate, p_to, nullif(left(btrim(p_note), 1000), ''), 'reader')
    on conflict (user_id, subject_id, predicate, object_id) do nothing returning id into id_;
  if id_ is null then raise exception 'That connection is already on your map'; end if;
  return id_;
end $$;

-- Only one they drew. If a passage they kept says it too, the connection stays as that suggestion.
create or replace function bza_public.knowledge_disconnect(p_id uuid)
returns void language plpgsql security invoker set search_path = '' as $$
declare uid uuid := auth.uid();
begin
  if uid is null then raise exception 'Not signed in'; end if;
  update bza_public.knowledge_assertions x
     set note = null, proposed_by = coalesce((select i.model from bza_public.knowledge_evidence v
           join bza_public.knowledge_proposals p on p.id = v.proposal_id
           join bza_public.knowledge_ingestions i on i.id = p.ingestion_id where v.assertion_id = x.id limit 1), 'model')
   where x.id = p_id and x.user_id = uid and x.proposed_by = 'reader'
     and exists (select 1 from bza_public.knowledge_evidence v where v.assertion_id = x.id);
  delete from bza_public.knowledge_assertions x where x.id = p_id and x.user_id = uid and x.proposed_by = 'reader';
end $$;

-- As in 90, except that taking back a suggestion leaves a connection the reader also drew.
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
   where x.id = any(asserted) and x.proposed_by <> 'reader'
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

revoke execute on function bza_public.knowledge_connect(uuid, uuid, text, text) from public, anon;
revoke execute on function bza_public.knowledge_disconnect(uuid) from public, anon;
revoke execute on function bza_public.knowledge_undo(uuid[]) from public, anon;
grant execute on function bza_public.knowledge_connect(uuid, uuid, text, text) to authenticated;
grant execute on function bza_public.knowledge_disconnect(uuid) to authenticated;
grant execute on function bza_public.knowledge_undo(uuid[]) to authenticated;

notify pgrst, 'reload schema';
