-- Structural regression checks for the legacy automatic-trial side effect.
-- Run after the paired owner-link trigger-removal migration in the owner-authorized development/test database.
BEGIN;
SET LOCAL search_path TO extensions, public;

SELECT plan(3);

SELECT is(
  (
    SELECT count(*)::integer
    FROM pg_trigger AS trigger_row
    JOIN pg_class AS target_table
      ON target_table.oid = trigger_row.tgrelid
    JOIN pg_namespace AS target_schema
      ON target_schema.oid = target_table.relnamespace
    JOIN pg_proc AS trigger_function
      ON trigger_function.oid = trigger_row.tgfoid
    WHERE target_schema.nspname = 'public'
      AND target_table.relname = 'businesses'
      AND NOT trigger_row.tgisinternal
      AND (
        trigger_row.tgname = 'businesses_grant_trial'
        OR (
          trigger_function.proname = 'grant_trial_on_owner'
          AND trigger_function.pronamespace = 'public'::regnamespace
        )
      )
  ),
  0,
  'no legacy owner-link automatic-trial trigger remains on public.businesses'
);

SELECT ok(
  to_regprocedure('public.grant_trial_on_owner()') IS NULL,
  'the legacy SECURITY DEFINER trigger function is removed'
);

SELECT ok(
  EXISTS (
    SELECT 1
    FROM public.app_settings AS setting
    WHERE setting.key = 'business_owner_link_runtime'
      AND jsonb_typeof(setting.value) = 'object'
      AND jsonb_typeof(setting.value -> 'enabled') = 'boolean'
      AND setting.value -> 'enabled' = 'true'::jsonb
      AND jsonb_typeof(setting.value -> 'legacy_owner_trial_trigger_removed') = 'boolean'
      AND setting.value -> 'legacy_owner_trial_trigger_removed' = 'true'::jsonb
      AND jsonb_typeof(setting.value -> 'version') = 'number'
      AND setting.value -> 'version' = '1'::jsonb
  ),
  'the dedicated owner-link runtime marker is written only with the reviewed version'
);

SELECT * FROM finish();
ROLLBACK;
