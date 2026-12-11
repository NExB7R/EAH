-- Regression coverage for public discovery and private configuration RPC exposure.
BEGIN;
SET LOCAL search_path TO extensions, public;
SELECT plan(14);

SELECT ok((SELECT proconfig @> ARRAY['search_path=pg_catalog, public'] FROM pg_proc
  WHERE oid='public.search_businesses(text,text,text,text,integer,integer)'::regprocedure),
  'public business discovery uses a pinned search_path');
SELECT ok(
  position('b.is_published IS TRUE' IN pg_get_functiondef('public.search_businesses(text,text,text,text,integer,integer)'::regprocedure))>0
  AND position('qa-test-%' IN pg_get_functiondef('public.search_businesses(text,text,text,text,integer,integer)'::regprocedure))>0
  AND position('demo-%' IN pg_get_functiondef('public.search_businesses(text,text,text,text,integer,integer)'::regprocedure))>0
  AND position('eah-qa-test-%' IN pg_get_functiondef('public.search_businesses(text,text,text,text,integer,integer)'::regprocedure))>0,
  'public search excludes unpublished and QA/demo fixtures');
SELECT ok(
  has_function_privilege('anon','public.search_businesses(text,text,text,text,integer,integer)','EXECUTE')
  AND has_function_privilege('authenticated','public.search_businesses(text,text,text,text,integer,integer)','EXECUTE'),
  'public search remains callable by visitors and signed-in users');
SELECT ok(NOT EXISTS (
  SELECT 1 FROM public.search_businesses('',NULL,NULL,'relevance',100,0) AS row_result
  WHERE row_result.slug ILIKE 'qa-test-%' OR row_result.slug ILIKE 'demo-%' OR row_result.slug ILIKE 'eah-qa-test-%'
), 'public search never returns QA/demo fixtures');

SELECT ok(
  (SELECT proconfig @> ARRAY['search_path=pg_catalog, public'] FROM pg_proc WHERE oid='public.get_business_follower_count(uuid)'::regprocedure)
  AND position('private.is_public_non_qa_business' IN pg_get_functiondef('public.get_business_follower_count(uuid)'::regprocedure))>0,
  'single follower count uses a pinned path and public-parent visibility guard');
SELECT ok(NOT EXISTS (
  SELECT 1 FROM public.businesses b
  WHERE (b.slug ILIKE 'qa-test-%' OR b.slug ILIKE 'demo-%' OR b.slug ILIKE 'eah-qa-test-%')
    AND public.get_business_follower_count(b.id) <> 0
), 'single follower count returns zero for QA/demo fixtures');

SELECT ok(
  (SELECT proconfig @> ARRAY['search_path=pg_catalog, public'] FROM pg_proc WHERE oid='public.get_follower_counts(uuid[])'::regprocedure)
  AND position('qa-test-%' IN pg_get_functiondef('public.get_follower_counts(uuid[])'::regprocedure))>0
  AND position('demo-%' IN pg_get_functiondef('public.get_follower_counts(uuid[])'::regprocedure))>0
  AND position('eah-qa-test-%' IN pg_get_functiondef('public.get_follower_counts(uuid[])'::regprocedure))>0,
  'batch follower counts filter to published non-QA businesses');
SELECT ok(
  position('SELECT DISTINCT' IN upper(pg_get_functiondef('public.get_follower_counts(uuid[])'::regprocedure)))>0
  AND position('WITH ORDINALITY' IN upper(pg_get_functiondef('public.get_follower_counts(uuid[])'::regprocedure)))>0
  AND position('ordinal <= 100' IN pg_get_functiondef('public.get_follower_counts(uuid[])'::regprocedure))>0,
  'batch follower count deduplicates IDs and caps input at 100');
SELECT ok(NOT EXISTS (
  SELECT 1 FROM public.get_follower_counts(ARRAY(
    SELECT b.id FROM public.businesses b
    WHERE b.slug ILIKE 'qa-test-%' OR b.slug ILIKE 'demo-%' OR b.slug ILIKE 'eah-qa-test-%'
    ORDER BY b.id LIMIT 100
  )) result_row
  JOIN public.businesses b ON b.id=result_row.business_id
  WHERE b.slug ILIKE 'qa-test-%' OR b.slug ILIKE 'demo-%' OR b.slug ILIKE 'eah-qa-test-%'
), 'batch follower counts never return QA/demo IDs');

SELECT ok(
  NOT has_function_privilege('anon','public.has_feature(uuid,text)','EXECUTE')
  AND NOT has_function_privilege('authenticated','public.has_feature(uuid,text)','EXECUTE')
  AND has_function_privilege('service_role','public.has_feature(uuid,text)','EXECUTE'),
  'feature entitlement RPC is server-only');
SELECT ok(
  NOT has_function_privilege('anon','public.get_referral_settings()','EXECUTE')
  AND NOT has_function_privilege('authenticated','public.get_referral_settings()','EXECUTE')
  AND has_function_privilege('service_role','public.get_referral_settings()','EXECUTE'),
  'referral incentive settings are server-only');
SELECT ok(
  (SELECT proconfig @> ARRAY['search_path=pg_catalog, public'] FROM pg_proc WHERE oid='public.get_active_ad(text,text,uuid,uuid)'::regprocedure)
  AND NOT has_function_privilege('anon','public.get_active_ad(text,text,uuid,uuid)','EXECUTE')
  AND NOT has_function_privilege('authenticated','public.get_active_ad(text,text,uuid,uuid)','EXECUTE')
  AND NOT has_function_privilege('service_role','public.get_active_ad(text,text,uuid,uuid)','EXECUTE'),
  'legacy ad delivery RPC is disabled for API roles; current ads use the server-side data path');
SELECT ok(
  has_function_privilege('anon','public.auth_is_admin()','EXECUTE')
  AND has_function_privilege('authenticated','public.auth_is_admin()','EXECUTE')
  AND has_function_privilege('anon','public.is_admin()','EXECUTE')
  AND has_function_privilege('authenticated','public.is_admin()','EXECUTE'),
  'admin predicates stay available to existing public-targeted RLS');
SELECT ok(
  has_table_privilege('service_role','public.business_features','SELECT')
  AND has_table_privilege('service_role','public.referral_settings','SELECT'),
  'server role retains backing-table reads for feature/referral config');

SELECT * FROM finish();
ROLLBACK;
