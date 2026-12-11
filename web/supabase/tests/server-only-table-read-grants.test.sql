-- Regression coverage for server-only reads from protected application tables.
-- Run only against a dedicated non-production QA database; never target the primary EAH project.
BEGIN;
SELECT plan(14);

SELECT is(
  (SELECT relrowsecurity FROM pg_class WHERE oid='public.badge_catalog'::regclass),
  true,
  'badge catalog remains protected by RLS'
);
SELECT is(
  (SELECT relrowsecurity FROM pg_class WHERE oid='public.standing_events'::regclass),
  true,
  'standing history remains protected by RLS'
);

SELECT is(has_table_privilege('anon', 'public.badge_catalog', 'SELECT'), false, 'anonymous visitors cannot read badge definitions directly');
SELECT is(has_table_privilege('authenticated', 'public.badge_catalog', 'SELECT'), false, 'browser sessions cannot read badge definitions directly');
SELECT is(has_table_privilege('service_role', 'public.badge_catalog', 'SELECT'), true, 'the guarded server data layer can read badge definitions');

SELECT is(has_table_privilege('anon', 'public.standing_events', 'SELECT'), false, 'anonymous visitors cannot read standing history');
SELECT is(has_table_privilege('authenticated', 'public.standing_events', 'SELECT'), false, 'browser sessions cannot read standing history');
SELECT is(has_table_privilege('service_role', 'public.standing_events', 'SELECT'), true, 'admin-guarded server code can read standing history');

SELECT is(has_table_privilege('service_role', 'public.badge_catalog', 'INSERT'), false, 'server badge catalog access is read-only');
SELECT is(has_table_privilege('service_role', 'public.badge_catalog', 'UPDATE'), false, 'server badge catalog access cannot update definitions');
SELECT is(has_table_privilege('service_role', 'public.badge_catalog', 'DELETE'), false, 'server badge catalog access cannot delete definitions');

SELECT is(has_table_privilege('service_role', 'public.standing_events', 'INSERT'), false, 'server standing history access cannot append events');
SELECT is(has_table_privilege('service_role', 'public.standing_events', 'UPDATE'), false, 'server standing history access cannot rewrite events');
SELECT is(has_table_privilege('service_role', 'public.standing_events', 'DELETE'), false, 'server standing history access cannot delete events');

SELECT * FROM finish();
ROLLBACK;
