-- Regression coverage for the disabled legacy user-badges RPC.
-- App reads are served through the authenticated server data layer.
BEGIN;
SET LOCAL search_path TO extensions, public;

SELECT plan(5);

SELECT ok(
  to_regprocedure('public.get_user_badges(uuid)') IS NOT NULL,
  'legacy user badges function remains defined for rollback and audit'
);
SELECT ok(
  (SELECT proconfig @> ARRAY['search_path=pg_catalog, public']
   FROM pg_proc WHERE oid='public.get_user_badges(uuid)'::regprocedure),
  'legacy user badges function has a fixed search_path'
);
SELECT ok(
  NOT has_function_privilege('anon','public.get_user_badges(uuid)','EXECUTE'),
  'anonymous callers cannot execute the legacy user badges RPC'
);
SELECT ok(
  NOT has_function_privilege('authenticated','public.get_user_badges(uuid)','EXECUTE'),
  'authenticated callers cannot execute the legacy user badges RPC'
);
SELECT ok(
  NOT has_function_privilege('service_role','public.get_user_badges(uuid)','EXECUTE'),
  'service_role uses the guarded server data path instead of the legacy RPC'
);

SELECT * FROM finish();
ROLLBACK;
