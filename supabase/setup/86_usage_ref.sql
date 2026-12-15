-- Preflight existing duplicates before applying. Preserve historical charges.
create unique index if not exists api_usage_user_ref_unique
  on bza_public.api_usage (user_id, (request_metadata->>'ref'))
  where request_metadata ? 'ref';
