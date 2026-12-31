-- 99c_hard_limits.sql — everything a person can use up has an end.
--
-- Four limits, each enforced here so no page or route can forget one:
--
--   AI      each account's monthly allowance (as before), and one for the whole
--           site. Guests cost nothing to create, so theirs alone is no limit.
--   Files   bytes and number of files, refused by storage itself: uploads go
--           straight from the browser, so nothing else sees them.
--   Books   by plan.
--   Rows    in every table that has a user_id, and the size of any one row.
--
-- The site's ceiling is what calls COST us, in cents a month:
--
--   update bza_public.app_config set value = '5000' where key = 'limits.site_monthly_cents';
--
-- Safe to run twice. RUN IT AGAIN after adding a table: section 4 finds tables
-- by looking, and one made later has no limit until it does.

insert into bza_public.app_config (key, value) values ('limits.site_monthly_cents', '2500')
on conflict (key) do nothing;

create index if not exists idx_api_usage_timestamp on bza_public.api_usage ("timestamp");

-- ── 1. What an account may use ───────────────────────────────────────────

-- book-content was missing: its images were stored and never counted.
create or replace function bza_public.get_storage_usage(user_uuid uuid) returns bigint
language sql stable security definer set search_path = '' as $$
  select coalesce(sum((o.metadata->>'size')::bigint), 0)::bigint
  from storage.objects o
  where o.bucket_id in ('documents', 'books', 'page-images', 'book-content')
    and (o.owner = user_uuid
      or o.name like user_uuid::text || '/%'
      or o.name like 'users/' || user_uuid::text || '/%');
$$;

-- A function's columns cannot be changed in place.
drop function if exists bza_public.get_user_quota(uuid);
create function bza_public.get_user_quota(user_uuid uuid)
returns table (tier text, books_used integer, books_limit integer,
               spend_this_month numeric, spend_limit numeric,
               storage_bytes_used bigint, storage_limit_bytes bigint, site_full boolean)
language plpgsql stable security definer set search_path = '' as $$
declare
  t text;
  bought bigint;
  setting jsonb;
  site_cost numeric;
  ai numeric;
  is_full boolean;
  this_month timestamptz := date_trunc('month', now());
begin
  select p.tier, p.storage_limit_bytes into t, bought from bza_public.profiles p where p.id = user_uuid;
  t := coalesce(t, 'free');
  -- An account with no email is a guest, whatever its flag says.
  if t = 'free' and not exists (select 1 from auth.users u where u.id = user_uuid and u.email is not null and not coalesce(u.is_anonymous, false)) then
    t := 'anonymous';
  end if;

  select c.value into setting from bza_public.app_config c where c.key = 'limits.site_monthly_cents';
  select coalesce(sum(a.base_cost), 0) into site_cost from bza_public.api_usage a where a."timestamp" >= this_month;
  is_full := site_cost >= coalesce((setting #>> '{}')::numeric / 100, 25);

  if t = 'pro' then
    select c.value into setting from bza_public.app_config c where c.key = 'billing.included_cents';
    ai := coalesce((setting #>> '{}')::numeric / 100, 5);
  else
    ai := case t when 'free' then 5 else 2 end;
  end if;

  return query select
    t,
    (select count(*)::integer from bza_public.books b where b.user_id = user_uuid and b.deleted_at is null),
    case t when 'pro' then 2000 when 'free' then 100 else 50 end,
    (select coalesce(sum(a.charged_cost), 0)::numeric(10,4) from bza_public.api_usage a
      where a.user_id = user_uuid and a."timestamp" >= this_month),
    -- Nothing left for anybody once the site is full, so whatever compares
    -- spending with the limit stops without knowing why. site_full says why.
    case when is_full then 0::numeric else ai end,
    bza_public.get_storage_usage(user_uuid),
    case t when 'pro' then greatest(coalesce(bought, 0), 2147483648) when 'free' then 524288000 else 262144000 end::bigint,
    is_full;
end $$;
grant execute on function bza_public.get_user_quota(uuid) to anon, authenticated, service_role;

-- ── 2. Files ─────────────────────────────────────────────────────────────

create or replace function bza_public.storage_has_room() returns boolean
language sql stable security definer set search_path = '' as $$
  select q.storage_bytes_used < q.storage_limit_bytes
     and (select count(*) from (
            select 1 from storage.objects o
            where o.bucket_id in ('documents', 'books', 'page-images', 'book-content') and o.owner = auth.uid()
            limit 20000) x) < 20000
  from bza_public.get_user_quota(auth.uid()) q;
$$;
revoke execute on function bza_public.storage_has_room() from public, anon;
grant execute on function bza_public.storage_has_room() to authenticated;

-- Restrictive: added to the policies that say WHERE a person may write, not
-- instead of them. Only our four buckets; another app's share this project.
drop policy if exists "bza storage limit on insert" on storage.objects;
create policy "bza storage limit on insert" on storage.objects as restrictive for insert to authenticated
  with check (bucket_id not in ('documents', 'books', 'page-images', 'book-content') or (select bza_public.storage_has_room()));
drop policy if exists "bza storage limit on update" on storage.objects;
create policy "bza storage limit on update" on storage.objects as restrictive for update to authenticated
  using (true)
  with check (bucket_id not in ('documents', 'books', 'page-images', 'book-content') or (select bza_public.storage_has_room()));

-- The other three already had one. 50 MB, like books.
update storage.buckets set file_size_limit = 52428800 where id = 'documents' and file_size_limit is null;

-- ── 3. Books ─────────────────────────────────────────────────────────────

create or replace function bza_public.limit_books() returns trigger
language plpgsql security definer set search_path = '' as $$
declare who uuid; q record;
begin
  for who in select distinct n.user_id from new_rows n where n.user_id is not null loop
    select * into q from bza_public.get_user_quota(who);
    if q.books_used > q.books_limit then
      raise exception 'Your library is full: this account can hold % books. Delete one to add another.', q.books_limit
        using errcode = 'check_violation';
    end if;
  end loop;
  return null;
end $$;
drop trigger if exists limit_books on bza_public.books;
create trigger limit_books after insert on bza_public.books
  referencing new table as new_rows for each statement execute function bza_public.limit_books();

-- ── 4. Rows ──────────────────────────────────────────────────────────────

-- Arguments: the column that says whose a row is, and how many they may have.
create or replace function bza_public.limit_rows() returns trigger
language plpgsql security definer set search_path = '' as $$
declare who text; n bigint; most bigint := tg_argv[1]::bigint;
begin
  for who in execute format('select distinct %I::text from new_rows where %1$I is not null', tg_argv[0]) loop
    execute format('select count(*) from (select 1 from %I.%I where %I = %L limit %s) x',
                   tg_table_schema, tg_table_name, tg_argv[0], who, most + 1) into n;
    if n > most then
      raise exception 'That is the most an account can keep here (%). Delete some to add more.', most
        using errcode = 'check_violation', detail = tg_table_name;
    end if;
  end loop;
  return null;
end $$;

create or replace function bza_public.limit_row_size() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  -- Characters, before compression. The largest real one is under 20,000.
  if length(new::text) > 2000000 then
    raise exception 'That is too large to save.' using errcode = 'check_violation', detail = tg_table_name;
  end if;
  return new;
end $$;

-- Events are written without an account, so theirs is a daily total. The table
-- drops what is over it quietly: counting visits must never break one.
create or replace function bza_public.limit_events() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if length(new.props::text) > 8000
     or (select count(*) from (select 1 from bza_public.analytics_events e
          where e.created_at >= date_trunc('day', now()) limit 20000) x) >= 20000 then
    return null;
  end if;
  return new;
end $$;
create index if not exists analytics_events_created_idx on bza_public.analytics_events (created_at);
drop trigger if exists limit_events on bza_public.analytics_events;
create trigger limit_events before insert on bza_public.analytics_events
  for each row execute function bza_public.limit_events();

do $$
declare
  r record;
  most integer;
begin
  for r in
    select c.relname as t, k.col
    from pg_class c
    cross join lateral (select case c.relname when 'cyoa_nodes' then 'story_id' when 'knowledge_edges' then 'from_node' else 'user_id' end as col) k
    where c.relnamespace = 'bza_public'::regnamespace and c.relkind = 'r'
      and exists (select 1 from pg_attribute a where a.attrelid = c.oid and a.attname = k.col and not a.attisdropped)
      -- Records of what was used or paid are ours to keep, and nobody can write
      -- them from a browser. Refusing one would lose the record.
      and c.relname not in ('api_usage', 'analytics_events', 'billing_customers', 'invoices', 'invoice_line_items')
  loop
    most := case r.t
      when 'newsletter_tokens' then 5
      when 'webhooks' then 10
      when 'librarian_tasks' then 20
      when 'extension_tokens' then 20
      when 'game_saves' then 100
      when 'suggest_subscriptions' then 200
      when 'suggest_interests' then 500
      when 'connection_presets' then 500
      when 'reading_plans' then 200
      when 'typst_scratchpad' then 1000
      when 'knowledge_edges' then 1000
      when 'cyoa_nodes' then 2000
      else 20000 end;
    -- The check counts by this column, so it needs an index that starts there.
    if not exists (select 1 from pg_index i join pg_attribute a on a.attrelid = i.indrelid and a.attnum = i.indkey[0]
                   where i.indrelid = format('bza_public.%I', r.t)::regclass and i.indpred is null and a.attname = r.col) then
      execute format('create index if not exists %I on bza_public.%I (%I)', 'limit_' || r.t || '_idx', r.t, r.col);
    end if;
    execute format('drop trigger if exists limit_rows on bza_public.%I', r.t);
    execute format('create trigger limit_rows after insert on bza_public.%I referencing new table as new_rows for each statement execute function bza_public.limit_rows(%L, %L)', r.t, r.col, most);
    execute format('drop trigger if exists limit_row_size on bza_public.%I', r.t);
    execute format('create trigger limit_row_size before insert or update on bza_public.%I for each row execute function bza_public.limit_row_size()', r.t);
  end loop;
end $$;

notify pgrst, 'reload schema';
