-- 93_knowledge_queue.sql — reading a whole book, a chapter at a time, without paying twice.
--
-- A reading makes about six model calls over a minute, on a platform that may stop
-- it at any of them. Three rules make that safe:
--
--   * Every reply is saved as it arrives, under a digest of its prompt
--     (knowledge_checkpoint). Starting over replays the saved ones and pays only
--     for the rest. If the prompt has changed, because the map has, it is a
--     different digest and is asked again.
--   * Every run holds a token. Whoever took over last has the only one that works,
--     so a run that was thought dead cannot write over its successor.
--   * Suggestions and "ready" are written together (knowledge_publish), once.
--
-- A queued chapter is held on a LEASE, as reading_plans are (83): a worker that was
-- killed cannot let go of anything. Only the service role runs these. A reader sees
-- their own rows and changes them through /api/knowledge/batches.
--
-- Needs 90 to 92. Safe to run twice.

alter table bza_public.knowledge_ingestions add column if not exists run_token uuid;
alter table bza_public.knowledge_ingestions add column if not exists replies jsonb not null default '{}';

create table if not exists bza_public.knowledge_batches (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  book_id bigint not null references bza_public.books(id) on delete cascade,
  -- Of the whole text when it was queued.
  source_hash text not null,
  -- 'local' chapters are never given to an online model.
  provider text not null check (provider in ('cloud','local')),
  prompt_version text not null,
  -- What the reader is charged, in dollars. Null for local, which costs nothing.
  budget numeric(10,4) check (budget > 0),
  state text not null default 'active' check (state in ('active','paused','cancelled','done')),
  note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (provider = 'local' or budget is not null)
);
create unique index if not exists knowledge_batches_one_open
  on bza_public.knowledge_batches (user_id, book_id) where state in ('active','paused');

create table if not exists bza_public.knowledge_batch_items (
  id uuid primary key default gen_random_uuid(),
  batch_id uuid not null references bza_public.knowledge_batches(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  position integer not null,
  section_title text not null,
  start_page integer not null,
  start_offset integer not null,
  end_offset integer not null check (end_offset > start_offset),
  section_hash text not null,
  state text not null default 'queued' check (state in ('queued','running','ready','failed','cancelled')),
  attempt integer not null default 0,
  lease_token uuid,
  lease_until timestamptz,
  next_try_at timestamptz not null default now(),
  reserved numeric(10,6) not null default 0,
  spent numeric(10,6) not null default 0,
  ingestion_id uuid references bza_public.knowledge_ingestions(id) on delete set null,
  error text,
  unique (batch_id, start_offset)
);
create index if not exists knowledge_batch_items_waiting
  on bza_public.knowledge_batch_items (next_try_at) where state in ('queued','running');

-- A reader's own computer. The token is shown once and only its digest is kept.
create table if not exists bza_public.knowledge_workers (
  user_id uuid primary key references auth.users(id) on delete cascade,
  token_hash text not null unique,
  model text,
  last_seen_at timestamptz,
  created_at timestamptz not null default now()
);

do $$
declare t text;
begin
  foreach t in array array['knowledge_batches','knowledge_batch_items','knowledge_workers'] loop
    execute format('alter table bza_public.%I enable row level security', t);
    execute format('drop policy if exists "own rows" on bza_public.%I', t);
    execute format('create policy "own rows" on bza_public.%I for select to authenticated using (auth.uid() = user_id)', t);
    execute format('revoke all on bza_public.%I from public, anon, authenticated', t);
    execute format('grant all on bza_public.%I to service_role', t);
  end loop;
end $$;
grant select on bza_public.knowledge_batches to authenticated;
grant select (id, batch_id, user_id, position, section_title, start_page, start_offset, state, attempt, next_try_at, spent, ingestion_id, error)
  on bza_public.knowledge_batch_items to authenticated;
grant select (user_id, model, last_seen_at, created_at) on bza_public.knowledge_workers to authenticated;

-- ── Asking for a book ─────────────────────────────────────────────────────

create or replace function bza_public.knowledge_batch_create(
  p_user uuid, p_book bigint, p_source_hash text, p_provider text, p_prompt_version text, p_budget numeric, p_items jsonb)
returns uuid language plpgsql security invoker set search_path = '' as $$
declare b uuid;
begin
  insert into bza_public.knowledge_batches (user_id, book_id, source_hash, provider, prompt_version, budget)
  select p_user, bk.id, p_source_hash, p_provider, p_prompt_version, p_budget
    from bza_public.books bk where bk.id = p_book and bk.user_id = p_user and bk.deleted_at is null
  returning id into b;
  if b is null then raise exception 'That book is not in your library'; end if;
  insert into bza_public.knowledge_batch_items (batch_id, user_id, position, section_title, start_page, start_offset, end_offset, section_hash)
  select b, p_user, i.position, i.title, i.page, i.start, i."end", i.hash
    from jsonb_to_recordset(p_items) as i(position integer, title text, page integer, start integer, "end" integer, hash text);
  if not found then raise exception 'There is nothing left to read'; end if;
  return b;
end $$;

-- Items first and then the batch, here and everywhere, so two of these cannot
-- each hold what the other is waiting for.
create or replace function bza_public.knowledge_batch_act(p_user uuid, p_batch uuid, p_action text, p_budget numeric default null)
returns text language plpgsql security invoker set search_path = '' as $$
declare s text;
begin
  select b.state into s from bza_public.knowledge_batches b where b.id = p_batch and b.user_id = p_user;
  if s is null then return null; end if;
  if p_action = 'cancel' and s in ('active','paused') then
    update bza_public.knowledge_batch_items set state = 'cancelled', lease_until = null, reserved = 0
     where batch_id = p_batch and state in ('queued','running');
    update bza_public.knowledge_batches set state = 'cancelled', note = null, updated_at = now() where id = p_batch;
  elsif p_action = 'pause' and s = 'active' then
    update bza_public.knowledge_batches set state = 'paused', note = null, updated_at = now() where id = p_batch;
  elsif p_action = 'resume' and s = 'paused' then
    update bza_public.knowledge_batches set state = 'active', note = null, updated_at = now(),
           budget = greatest(budget, p_budget) where id = p_batch;
  elsif p_action = 'retry' and s <> 'cancelled' then
    update bza_public.knowledge_batch_items set state = 'queued', attempt = 0, next_try_at = now(), error = null
     where batch_id = p_batch and state = 'failed';
    if found then
      update bza_public.knowledge_batches set state = 'active', note = null, updated_at = now() where id = p_batch;
    end if;
  end if;
  return (select b.state from bza_public.knowledge_batches b where b.id = p_batch);
end $$;

create or replace function bza_public.knowledge_batch_settle(p_batch uuid)
returns void language sql security invoker set search_path = '' as $$
  update bza_public.knowledge_batches b set state = 'done', note = null, updated_at = now()
   where b.id = p_batch and b.state in ('active','paused')
     and not exists (select 1 from bza_public.knowledge_batch_items i where i.batch_id = b.id and i.state in ('queued','running'))
$$;

-- ── Taking one chapter ────────────────────────────────────────────────────
--
-- p_rate is dollars a character, to set money aside. What is charged is only ever
-- what the provider said a call cost.
create or replace function bza_public.knowledge_batch_claim(p_provider text, p_rate numeric, p_seconds integer, p_user uuid default null)
returns table (item uuid, lease uuid, user_id uuid, book_id bigint, start_offset integer, end_offset integer, section_hash text, section_title text)
language plpgsql security invoker set search_path = '' as $$
declare
  i record;
  b record;
  q record;
  need numeric;
  used numeric;
  held numeric;
  token uuid;
begin
  loop
    select x.* into i from bza_public.knowledge_batch_items x
      join bza_public.knowledge_batches y on y.id = x.batch_id
     where y.state = 'active' and y.provider = p_provider and (p_user is null or y.user_id = p_user)
       and ((x.state = 'queued' and x.next_try_at <= now()) or (x.state = 'running' and x.lease_until < now()))
     -- By place in the book first, so one long book does not hold up everyone else's.
     order by x.position, y.created_at
     limit 1 for update of x skip locked;
    if i.id is null then return; end if;
    -- Again under a lock: it may have been paused, or its money spent, since.
    select y.* into b from bza_public.knowledge_batches y where y.id = i.batch_id for update;
    if b.state <> 'active' then continue; end if;

    if not exists (select 1 from bza_public.books k where k.id = b.book_id and k.user_id = b.user_id and k.deleted_at is null) then
      perform bza_public.knowledge_batch_act(b.user_id, b.id, 'cancel');
      update bza_public.knowledge_batches y set note = 'That book is no longer in your library.' where y.id = b.id;
      continue;
    end if;
    if i.attempt >= 3 then
      update bza_public.knowledge_batch_items x set state = 'failed', reserved = 0, lease_until = null,
             error = coalesce(x.error, 'It stopped partway three times.') where x.id = i.id;
      perform bza_public.knowledge_batch_settle(b.id);
      continue;
    end if;

    need := 0;
    if b.provider = 'cloud' then
      -- Every tier's limit, not only the free one's.
      select * into q from bza_public.get_user_quota(b.user_id);
      if q.spend_this_month >= q.spend_limit then
        update bza_public.knowledge_batches y set state = 'paused', note = 'You have reached this month''s AI limit.', updated_at = now() where y.id = b.id;
        continue;
      end if;
      need := round(p_rate * (i.end_offset - i.start_offset), 6);
      select coalesce(sum(x.spent), 0), coalesce(sum(x.reserved) filter (where x.id <> i.id and x.state = 'running'), 0)
        into used, held from bza_public.knowledge_batch_items x where x.batch_id = b.id;
      if used + need > b.budget then
        update bza_public.knowledge_batches y set state = 'paused', note = 'The next chapter could go over what you set aside.', updated_at = now() where y.id = b.id;
        continue;
      elsif used + held + need > b.budget then
        -- What is being read now may cost less than was set aside for it.
        update bza_public.knowledge_batch_items x set next_try_at = now() + interval '1 minute', state = 'queued' where x.id = i.id;
        continue;
      end if;
    end if;

    token := gen_random_uuid();
    update bza_public.knowledge_batch_items x
       set state = 'running', attempt = x.attempt + 1, lease_token = token, reserved = need,
           lease_until = now() + make_interval(secs => p_seconds)
     where x.id = i.id;
    return query select i.id, token, b.user_id, b.book_id, i.start_offset, i.end_offset, i.section_hash, i.section_title;
    return;
  end loop;
end $$;

-- Still ours? Extends the lease and records what was spent, which is recorded
-- either way: the money has gone.
create or replace function bza_public.knowledge_batch_beat(p_item uuid, p_lease uuid, p_seconds integer, p_spent numeric default 0)
returns boolean language plpgsql security invoker set search_path = '' as $$
begin
  if p_spent > 0 then
    update bza_public.knowledge_batch_items x set spent = x.spent + p_spent, reserved = greatest(0, x.reserved - p_spent) where x.id = p_item;
  end if;
  update bza_public.knowledge_batch_items x set lease_until = now() + make_interval(secs => p_seconds)
   where x.id = p_item and x.lease_token = p_lease and x.state = 'running' and x.lease_until > now();
  return found;
end $$;

-- Save one reply. False means stop: someone else has this reading, or it was
-- called off. Safe to ask twice: a reply already saved is not counted again.
create or replace function bza_public.knowledge_checkpoint(
  p_ingestion uuid, p_token uuid, p_key text, p_reply jsonb,
  p_item uuid default null, p_seconds integer default 300, p_spent numeric default 0)
returns boolean language plpgsql security invoker set search_path = '' as $$
begin
  if exists (select 1 from bza_public.knowledge_ingestions g where g.id = p_ingestion and g.run_token = p_token and g.replies ? p_key) then
    p_spent := 0;
  end if;
  if p_item is not null and not bza_public.knowledge_batch_beat(p_item, p_token, p_seconds, p_spent) then return false; end if;
  update bza_public.knowledge_ingestions g
     set replies = case when p_key is null then g.replies else g.replies || jsonb_build_object(p_key, p_reply) end, updated_at = now()
   where g.id = p_ingestion and g.run_token = p_token and g.status = 'running';
  return found;
end $$;

-- ── Finishing ─────────────────────────────────────────────────────────────
--
-- 'ready' if it is published, now or by an earlier call whose answer was lost.
-- Anything else published nothing.
create or replace function bza_public.knowledge_publish(
  p_ingestion uuid, p_token uuid, p_file_path text, p_rows jsonb, p_observation text, p_note text, p_item uuid default null)
returns text language plpgsql security invoker set search_path = '' as $$
declare
  g record;
  i record;
begin
  if p_item is not null then
    select x.* into i from bza_public.knowledge_batch_items x where x.id = p_item for update;
  end if;
  select x.* into g from bza_public.knowledge_ingestions x where x.id = p_ingestion for update;
  if g.id is null or g.run_token is distinct from p_token then return 'superseded'; end if;
  if g.status = 'ready' then return 'ready'; end if;
  if g.status <> 'running' then return 'superseded'; end if;
  -- Two ifs: "i" has no fields to look at until it has been read into.
  if p_item is not null then
    if i.id is null or i.lease_token is distinct from p_token or i.state <> 'running' or i.lease_until <= now() then return 'lapsed'; end if;
  end if;
  if not exists (select 1 from bza_public.books k where k.id = g.book_id and k.user_id = g.user_id
                    and k.deleted_at is null and k.file_path = p_file_path) then
    return 'book gone';
  end if;

  insert into bza_public.knowledge_proposals
    (id, user_id, ingestion_id, position, section, operation, payload, evidence, rationale, confidence, subject_key, fingerprint)
  select r.id, g.user_id, g.id, r.position, r.section, r.operation, r.payload, r.evidence, r.rationale, r.confidence, r.subject_key, r.fingerprint
    from jsonb_to_recordset(p_rows) as r(id uuid, position integer, section text, operation text, payload jsonb, evidence jsonb,
                                         rationale text, confidence real, subject_key text, fingerprint text);
  update bza_public.knowledge_ingestions x
     set status = 'ready', observation = p_observation, note = p_note, replies = '{}', updated_at = now() where x.id = g.id;
  if p_item is not null then perform bza_public.knowledge_batch_done(p_item, p_token, g.id); end if;
  return 'ready';
end $$;

create or replace function bza_public.knowledge_batch_done(p_item uuid, p_lease uuid, p_ingestion uuid)
returns boolean language plpgsql security invoker set search_path = '' as $$
declare b uuid;
begin
  update bza_public.knowledge_batch_items x set state = 'ready', ingestion_id = p_ingestion, reserved = 0, lease_until = null, error = null
   where x.id = p_item and x.lease_token = p_lease and x.state = 'running' returning x.batch_id into b;
  if b is null then return false; end if;
  perform bza_public.knowledge_batch_settle(b);
  return true;
end $$;

-- The reading itself, so whoever is next need not wait for it to look abandoned.
create or replace function bza_public.knowledge_batch_let_go(p_user uuid, p_token uuid, p_note text)
returns void language sql security invoker set search_path = '' as $$
  update bza_public.knowledge_ingestions g set status = 'failed', note = p_note, updated_at = now()
   where g.user_id = p_user and g.run_token = p_token and g.status = 'running'
$$;

-- Put it back for later, a little longer each time, or give up on it.
create or replace function bza_public.knowledge_batch_fail(p_item uuid, p_lease uuid, p_error text, p_retry boolean)
returns text language plpgsql security invoker set search_path = '' as $$
declare i record;
begin
  update bza_public.knowledge_batch_items x
     set state = case when p_retry and x.attempt < 3 then 'queued' else 'failed' end,
         next_try_at = now() + make_interval(mins => x.attempt * x.attempt * 2),
         error = left(p_error, 300), reserved = 0, lease_until = null, lease_token = null
   where x.id = p_item and x.lease_token = p_lease and x.state = 'running' returning x.* into i;
  if i.id is null then return null; end if;
  perform bza_public.knowledge_batch_let_go(i.user_id, p_lease, i.error);
  perform bza_public.knowledge_batch_settle(i.batch_id);
  return i.state;
end $$;

-- Put it back without counting the try: nothing was wrong with the chapter.
create or replace function bza_public.knowledge_batch_release(p_item uuid, p_lease uuid, p_minutes integer)
returns boolean language plpgsql security invoker set search_path = '' as $$
declare u uuid;
begin
  update bza_public.knowledge_batch_items x
     set state = 'queued', attempt = greatest(0, x.attempt - 1), reserved = 0, lease_until = null, lease_token = null,
         next_try_at = now() + make_interval(mins => p_minutes)
   where x.id = p_item and x.lease_token = p_lease and x.state = 'running' returning x.user_id into u;
  if u is null then return false; end if;
  perform bza_public.knowledge_batch_let_go(u, p_lease, null);
  return true;
end $$;

do $$
declare f regprocedure;
begin
  for f in select p.oid from pg_proc p where p.pronamespace = 'bza_public'::regnamespace
            and (p.proname like 'knowledge\_batch\_%' or p.proname in ('knowledge_checkpoint','knowledge_publish')) loop
    execute format('revoke execute on function %s from public, anon, authenticated', f);
    execute format('grant execute on function %s to service_role', f);
  end loop;
end $$;

notify pgrst, 'reload schema';
