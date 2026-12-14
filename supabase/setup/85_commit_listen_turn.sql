-- Apply before deploying the turn handlers. Receipts hold response extras only.
create table if not exists bza_public.turn_receipts (
  session_id uuid references bza_public.listen_sessions(id) on delete cascade,
  request_id uuid,
  fingerprint text not null,
  turn_id uuid not null references bza_public.listen_turns(id) on delete cascade,
  extras jsonb not null,
  primary key (session_id, request_id)
);
alter table bza_public.turn_receipts enable row level security;
revoke all on bza_public.turn_receipts from public, anon, authenticated;
grant select, insert on bza_public.turn_receipts to service_role;

-- A null proposed row probes for a retry before any billable work.
create or replace function bza_public.commit_listen_turn(
  sid uuid, actor uuid, rid uuid, digest text, expected timestamptz,
  proposed jsonb, patch jsonb, extras jsonb
) returns jsonb language plpgsql security invoker set search_path = bza_public, pg_temp as $$
declare
  s listen_sessions;
  t listen_turns;
  receipt turn_receipts;
  n integer;
  idx integer;
begin
  select * into s from listen_sessions
    where id=sid and user_id=actor and deleted_at is null for update;
  if not found then return '{"status":404}'::jsonb; end if;
  select * into receipt from turn_receipts where session_id=sid and request_id=rid;
  if found then
    if receipt.fingerprint <> digest then return '{"status":409}'::jsonb; end if;
    select * into strict t from listen_turns where id=receipt.turn_id;
    return receipt.extras || jsonb_build_object('turn',t,'session',s,'replayed',true);
  end if;
  if proposed is null then return null; end if;

  select count(*), coalesce(max(turn_index)+1,0) into n,idx from listen_turns where session_id=sid;
  if s.status <> 'active' or s.updated_at is distinct from expected
    or n >= s.turn_limit or idx is distinct from (proposed->>'turn_index')::int
    then return '{"status":409}'::jsonb; end if;

  t := jsonb_populate_record(null::listen_turns, proposed);
  if exists (select 1 from unnest(array[t.parent_turn_id,t.link_turn_id]) x
    where x is not null and not exists (select 1 from listen_turns
      where id=x and session_id=sid and legal)) then return '{"status":409}'::jsonb; end if;
  insert into listen_turns(session_id,user_id,turn_index,parent_turn_id,move_by,mode,
    move_offering,reply_offering,reply_query,relation,claimed_relation,reading,narration,
    carried,lost,facts,prediction,prediction_called,world_delta,link_turn_id,link_note,tuning,legal)
  values(sid,actor,idx,t.parent_turn_id,t.move_by,t.mode,t.move_offering,t.reply_offering,
    t.reply_query,t.relation,t.claimed_relation,t.reading,t.narration,t.carried,t.lost,
    t.facts,t.prediction,t.prediction_called,t.world_delta,t.link_turn_id,t.link_note,t.tuning,t.legal)
    returning * into t;
  update listen_sessions set turn_count=n+1, updated_at=clock_timestamp(),
    title=coalesce(patch->>'title',title), tuning=coalesce(patch->'tuning',tuning),
    world_state=coalesce(patch->'world_state',world_state)
    where id=sid returning * into s;
  insert into turn_receipts values (sid,rid,digest,t.id,extras);
  return extras || jsonb_build_object('turn',t,'session',s);
end $$;
revoke all on function bza_public.commit_listen_turn(uuid,uuid,uuid,text,timestamptz,jsonb,jsonb,jsonb) from public,anon,authenticated;
grant execute on function bza_public.commit_listen_turn(uuid,uuid,uuid,text,timestamptz,jsonb,jsonb,jsonb) to service_role;
