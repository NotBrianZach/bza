-- 99d_private_settings_and_pro.sql — app_config is settings, not readers' libraries.
--
-- Its one policy let anybody read every row, and library-ontology keeps a
-- summary of each reader's library there under 'ontology:<user id>', titles
-- included. Now only the kinds of row named here are public, so a new kind is
-- private until somebody adds it. The edge functions use the service role,
-- which policies do not apply to.

drop policy if exists app_config_read_all on bza_public.app_config;
drop policy if exists app_config_read_settings on bza_public.app_config;
create policy app_config_read_settings on bza_public.app_config for select
  using (key like 'defaults.%' or key like 'picturebook.%' or key like 'billing.%');

-- Pro includes $10 of AI a month, twice what a free account does. AI_A_MONTH in
-- frontend/lib/plans.ts says the same to readers.
insert into bza_public.app_config (key, value) values ('billing.included_cents', '1000')
on conflict (key) do update set value = excluded.value;
