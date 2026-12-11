DO $guard$
DECLARE
  v_trigger_count integer;
  v_function_trigger_count integer;
BEGIN
  IF to_regprocedure('public.grant_trial_on_owner()') IS NULL THEN
    RAISE EXCEPTION 'Expected legacy function public.grant_trial_on_owner() to exist; refusing partial migration';
  END IF;

  SELECT count(*)::integer
    INTO v_trigger_count
  FROM pg_trigger AS trigger_row
  WHERE trigger_row.tgrelid = 'public.businesses'::regclass
    AND trigger_row.tgname = 'businesses_grant_trial'
    AND NOT trigger_row.tgisinternal
    AND trigger_row.tgfoid = 'public.grant_trial_on_owner()'::regprocedure;

  IF v_trigger_count <> 1 THEN
    RAISE EXCEPTION 'Expected exactly one businesses_grant_trial trigger on public.businesses; found %', v_trigger_count;
  END IF;

  SELECT count(*)::integer
    INTO v_function_trigger_count
  FROM pg_trigger AS trigger_row
  WHERE trigger_row.tgfoid = 'public.grant_trial_on_owner()'::regprocedure
    AND NOT trigger_row.tgisinternal;

  IF v_function_trigger_count <> 1 THEN
    RAISE EXCEPTION 'Expected the legacy function to be used by exactly one trigger; found %', v_function_trigger_count;
  END IF;

  IF NOT EXISTS (
    SELECT 1
    FROM pg_proc AS function_row
    WHERE function_row.oid = 'public.grant_trial_on_owner()'::regprocedure
      AND function_row.prosecdef
      AND 'search_path=public' = ANY(function_row.proconfig)
  ) THEN
    RAISE EXCEPTION 'Legacy function security attributes differ from the audited definition; refusing migration';
  END IF;

  IF EXISTS (
    SELECT 1
    FROM public.app_settings
    WHERE key = 'business_owner_link_runtime'
  ) THEN
    RAISE EXCEPTION 'Owner-link runtime marker already exists; review its value before migration';
  END IF;
END
$guard$;

DROP TRIGGER businesses_grant_trial ON public.businesses;
DROP FUNCTION public.grant_trial_on_owner();

INSERT INTO public.app_settings (key, value, updated_at)
VALUES (
  'business_owner_link_runtime',
  jsonb_build_object(
    'enabled', true,
    'legacy_owner_trial_trigger_removed', true,
    'version', 1
  ),
  now()
);
