# Business owner-link legacy trial trigger removal
**Date:** 2026-12-11  
**Environment:** Owner-confirmed EAH development/testing Supabase project  
**Project ref:** `npmpiivmdksdirrumbmt`

## Purpose
Remove the legacy automatic-trial side effect that ran whenever a business was inserted with an owner or its `owner_profile_id` changed. Owner linking must not silently create a subscription or select a plan. Trial eligibility and subscription activation must remain explicit, separately authorized workflows.

## Applied migrations
1. `20261211092523_business_owner_link_disable_legacy_auto_trial`
   - Guards the exact legacy function/trigger shape before changing anything.
   - Drops `public.businesses_grant_trial`.
   - Drops `public.grant_trial_on_owner()` without CASCADE.
   - Inserts `app_settings.business_owner_link_runtime` with exact JSON types:
     ```json
     {"enabled":true,"legacy_owner_trial_trigger_removed":true,"version":1}
     ```
2. `20261211092634_enable_pgtap_for_development_database_tests`
   - Enables pgTAP 1.3.3 in the `extensions` schema for development database regression tests.

## Verification
- pgTAP: 3/3 assertions passed against the current development database.
- Transactional owner-link check: one ownerless business was updated to an existing profile only inside a transaction; no subscription was created; the transaction was rolled back.
- Data preservation: row counts and full-row JSON fingerprints matched before and after:
  - `businesses`: 50 rows, fingerprint `30385aa095bb5df0317d1ec24e77649f`.
  - `business_subscriptions`: 3 rows, fingerprint `407254bb66106b8d6823bb98eeae2ef8`.
- No business or subscription row was persistently changed; no backfill or fixture cleanup was run.
- There is currently no seller-role profile in `user_roles`, so admin-wizard selection and a real seller handoff still require a proper seller test account.

## Rollback (manual, deliberate only)
**Do not run unless the product owner explicitly decides to restore the old automatic-trial behavior.** It would reintroduce the side effect this migration removes.

```sql
CREATE OR REPLACE FUNCTION public.grant_trial_on_owner()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_plan_id uuid;
  v_trial_days int;
  v_sub_id uuid;
BEGIN
  IF (NEW.owner_profile_id IS NOT NULL)
     AND (OLD.owner_profile_id IS NULL OR OLD.owner_profile_id <> NEW.owner_profile_id)
  THEN
    IF EXISTS (
      SELECT 1 FROM public.business_subscriptions
      WHERE business_id = NEW.id AND status IN ('trial', 'active', 'pending')
    ) THEN
      RETURN NEW;
    END IF;

    SELECT COALESCE((value::text)::int, 30) INTO v_trial_days
    FROM public.platform_settings WHERE key = 'trial_days';

    SELECT id INTO v_plan_id FROM public.subscription_plans
    WHERE is_active = true ORDER BY display_order ASC LIMIT 1;

    INSERT INTO public.business_subscriptions (
      business_id, plan_id, status, is_trial, starts_at, expires_at
    ) VALUES (
      NEW.id, v_plan_id, 'trial', true, now(),
      now() + (v_trial_days || ' days')::interval
    ) RETURNING id INTO v_sub_id;
  END IF;
  RETURN NEW;
END
$function$;

CREATE TRIGGER businesses_grant_trial
AFTER INSERT OR UPDATE OF owner_profile_id ON public.businesses
FOR EACH ROW EXECUTE FUNCTION public.grant_trial_on_owner();

DELETE FROM public.app_settings
WHERE key = 'business_owner_link_runtime';
```

The marker deletion is included only as part of a deliberate full rollback. Re-enabling the old trigger without redesigning trial eligibility is not recommended.

## Follow-up
- Create a proper seller test account and verify admin activity creation, optional owner linking, images, publishing, search, and public business page.
- Reconcile historical remote migration history with the repository before using a fresh-clone `supabase db push`; the prior migration SQL files were not tracked under `web/supabase/migrations`.
- Continue the separate role/privacy/RLS and subscription lifecycle audit. Supabase Advisor warnings unrelated to this trigger remain open.
