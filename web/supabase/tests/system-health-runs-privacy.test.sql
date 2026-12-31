-- Health run history is append-only from the application and contains no raw diagnostics.
BEGIN;

SELECT plan(12);

SELECT ok(
  to_regclass('public.system_health_runs') IS NOT NULL,
  'system health run history table exists'
);

SELECT ok(
  (
    SELECT relrowsecurity
    FROM pg_catalog.pg_class
    WHERE oid = 'public.system_health_runs'::regclass
  ),
  'system health run history has RLS enabled'
);

SELECT ok(
  NOT (
    SELECT relforcerowsecurity
    FROM pg_catalog.pg_class
    WHERE oid = 'public.system_health_runs'::regclass
  ),
  'system health run history does not force RLS on its trusted owner'
);

SELECT is(
  (
    SELECT count(*)::integer
    FROM pg_catalog.pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'system_health_runs'
  ),
  0,
  'system health run history has no browser-accessible policies'
);

SELECT is(
  has_table_privilege('anon', 'public.system_health_runs', 'SELECT'),
  false,
  'anonymous users cannot read health history'
);

SELECT is(
  has_table_privilege('anon', 'public.system_health_runs', 'INSERT'),
  false,
  'anonymous users cannot insert health history'
);

SELECT is(
  has_table_privilege('authenticated', 'public.system_health_runs', 'SELECT'),
  false,
  'authenticated users cannot read health history'
);

SELECT is(
  has_table_privilege('authenticated', 'public.system_health_runs', 'INSERT'),
  false,
  'authenticated users cannot insert health history'
);

SELECT is(
  has_table_privilege('service_role', 'public.system_health_runs', 'SELECT'),
  true,
  'the server service role can read recent health history'
);

SELECT is(
  has_table_privilege('service_role', 'public.system_health_runs', 'INSERT'),
  true,
  'the server service role can append health run summaries'
);

SELECT is(
  has_table_privilege('service_role', 'public.system_health_runs', 'UPDATE'),
  false,
  'the application service role cannot rewrite a prior health run'
);

SELECT is(
  has_table_privilege('service_role', 'public.system_health_runs', 'DELETE'),
  false,
  'the application service role cannot delete health run history'
);

SELECT * FROM finish();
ROLLBACK;
