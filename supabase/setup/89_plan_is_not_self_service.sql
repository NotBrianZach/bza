-- 89_plan_is_not_self_service.sql — a reader may not write their own plan.
--
-- ── THE HOLE ──────────────────────────────────────────────────────────────
--
-- RLS on `profiles` answers WHICH ROW a reader may update and says nothing
-- about which columns. `authenticated` held UPDATE on all of them, so
--
--   PATCH /rest/v1/profiles?id=eq.<own id>   {"tier":"pro"}
--
-- answered 200 and lifted the AI spend limit from $5 to unmetered.
-- `storage_limit_bytes` went the same way, and `billing_customers` had an ALL
-- policy, so a reader could repoint or delete the row that says who pays, or
-- mark their own overage as already reported.
--
-- ── THE SAME HOLE BEHIND THREE FUNCTIONS ──────────────────────────────────
--
-- SECURITY DEFINER functions ignore both RLS and column grants, so closing the
-- tables alone would leave these open to any signed-in user:
--
--   record_api_usage           takes any user id and any cost, including a
--                              negative one that pays down your own usage
--   get_and_increment_overage  takes any user id; marks overage as reported
--                              without anything being sent to Stripe
--   reconcile_all_overages     the same for every customer at once, and
--                              returns their Stripe customer ids
--
-- refresh_monthly_usage is an operator job and goes with them. Every real
-- caller connects as service_role, which keeps its grants.
--
-- ── WHAT READERS KEEP ─────────────────────────────────────────────────────
--
-- SELECT is unchanged. On `profiles` they may update prefs (the settings page)
-- and their own name and picture. A new column is NOT writable until somebody
-- grants it, which is the right way for that to fail.
--
-- INSERT goes too: handle_new_user creates the row, and an insert naming
-- `tier` would be the same hole by another verb.

revoke insert, update, delete on bza_public.profiles from public, anon, authenticated;
grant update (prefs, full_name, avatar_url) on bza_public.profiles to authenticated;

revoke insert, update, delete on bza_public.billing_customers from public, anon, authenticated;

-- RLS already refuses these (SELECT policies only). The grant should agree.
revoke insert, update, delete on bza_public.invoices from public, anon, authenticated;
revoke insert, update, delete on bza_public.invoice_line_items from public, anon, authenticated;
revoke insert, update, delete on bza_public.api_usage from public, anon, authenticated;

drop policy if exists "Users view own billing" on bza_public.billing_customers;
create policy "Users view own billing" on bza_public.billing_customers
  for select using (auth.uid() = user_id);

-- `from public` matters: see 69.
revoke execute on function bza_public.record_api_usage(uuid, text, text, text, text, integer, integer, numeric, bigint, integer, jsonb) from public, anon, authenticated;
revoke execute on function bza_public.get_and_increment_overage(uuid, bigint) from public, anon, authenticated;
revoke execute on function bza_public.reconcile_all_overages(bigint) from public, anon, authenticated;
revoke execute on function bza_public.refresh_monthly_usage() from public, anon, authenticated;

notify pgrst, 'reload schema';
