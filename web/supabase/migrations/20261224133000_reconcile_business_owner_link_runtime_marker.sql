-- Reconcile the owner-link runtime marker only when the legacy auto-trial path is absent.
-- This is not a substitute for the original guarded removal migration; it only handles
-- clean schema imports where the legacy trigger/function never existed.

BEGIN;

DO $guard$
DECLARE
  v_marker jsonb;
  v_marker_exists boolean;
  v_expected jsonb := jsonb_build_object(
    'enabled', true,
    'legacy_owner_trial_trigger_removed', true,
    'version', 1
  );
BEGIN
  IF to_regprocedure('public.grant_trial_on_owner()') IS NOT NULL THEN
    RAISE EXCEPTION
      'Legacy grant_trial_on_owner() still exists; refusing to mark owner-link runtime ready.';
  END IF;

  IF EXISTS (
    SELECT 1
    FROM pg_trigger AS trigger_row
    WHERE trigger_row.tgrelid = 'public.businesses'::regclass
      AND trigger_row.tgname = 'businesses_grant_trial'
      AND NOT trigger_row.tgisinternal
  ) THEN
    RAISE EXCEPTION
      'Legacy businesses_grant_trial trigger still exists; refusing to mark owner-link runtime ready.';
  END IF;

  SELECT setting.value
    INTO v_marker
  FROM public.app_settings AS setting
  WHERE setting.key = 'business_owner_link_runtime';

  v_marker_exists := FOUND;

  IF v_marker_exists AND v_marker IS DISTINCT FROM v_expected THEN
    RAISE EXCEPTION
      'Existing owner-link runtime marker differs from the reviewed version; manual review is required.';
  END IF;

  IF NOT v_marker_exists THEN
    INSERT INTO public.app_settings (key, value, updated_at)
    VALUES ('business_owner_link_runtime', v_expected, now());
  END IF;

  IF NOT EXISTS (
    SELECT 1
    FROM public.app_settings AS setting
    WHERE setting.key = 'business_owner_link_runtime'
      AND setting.value = v_expected
  ) THEN
    RAISE EXCEPTION
      'Owner-link runtime marker could not be verified after reconciliation.';
  END IF;
END;
$guard$;

COMMIT;
