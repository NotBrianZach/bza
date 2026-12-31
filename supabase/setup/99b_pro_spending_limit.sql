-- 99b_pro_spending_limit.sql — Pro stops at the AI it includes.
--
-- Pro's limit was 9999, "metered via Stripe", but no Stripe price ever used the
-- meter: usage past the included amount was neither stopped nor charged. Now it
-- is stopped, like every other plan. The amount is one setting, in cents:
--
--   update bza_public.app_config set value = '1000' where key = 'billing.included_cents';
--
-- Change AI_A_MONTH in frontend/lib/plans.ts with it, which is what pages say.
--
-- Only the Pro line of the function changed. Safe to run twice.

insert into bza_public.app_config (key, value) values ('billing.included_cents', '500')
on conflict (key) do nothing;

CREATE OR REPLACE FUNCTION bza_public.get_user_quota(user_uuid uuid)
 RETURNS TABLE(tier text, books_used integer, books_limit integer, spend_this_month numeric, spend_limit numeric)
 LANGUAGE plpgsql
 SECURITY DEFINER
AS $function$
DECLARE
  user_tier TEXT;
  user_email TEXT;
  is_anonymous BOOLEAN;
BEGIN
  -- Get user tier from profiles
  SELECT p.tier INTO user_tier
  FROM bza_public.profiles p
  WHERE p.id = user_uuid;

  -- Check if user is anonymous (no email = anonymous session)
  SELECT u.email, u.is_anonymous INTO user_email, is_anonymous
  FROM auth.users u
  WHERE u.id = user_uuid;

  -- Default to free if not found
  user_tier := COALESCE(user_tier, 'free');

  RETURN QUERY
  SELECT
    CASE
      WHEN is_anonymous OR (user_email IS NULL AND user_tier = 'free') THEN 'anonymous'
      ELSE user_tier
    END AS tier,

    -- Books count
    (SELECT COUNT(*)::INTEGER FROM bza_public.books WHERE user_id = user_uuid) AS books_used,
    CASE
      WHEN is_anonymous OR (user_email IS NULL AND user_tier = 'free') THEN 10  -- generous for trying
      WHEN user_tier = 'free' THEN 3
      WHEN user_tier = 'pro' THEN 999999
      ELSE 999999
    END AS books_limit,

    -- AI spend this month (charged_cost = base_cost × 2 markup)
    (
      SELECT COALESCE(SUM(charged_cost), 0)::NUMERIC(10,4)
      FROM bza_public.api_usage
      WHERE user_id = user_uuid
        AND timestamp >= DATE_TRUNC('month', CURRENT_TIMESTAMP)
    ) AS spend_this_month,
    CASE
      WHEN is_anonymous OR (user_email IS NULL AND user_tier = 'free') THEN 2.0000  -- $2 budget for anonymous
      WHEN user_tier = 'free' THEN 5.0000   -- $5/month limit for registered free users
      WHEN user_tier = 'pro' THEN COALESCE(
        (SELECT (value #>> '{}')::NUMERIC / 100 FROM bza_public.app_config WHERE key = 'billing.included_cents'),
        5.0000)
      ELSE 9999.0000
    END AS spend_limit;
END;
$function$;
