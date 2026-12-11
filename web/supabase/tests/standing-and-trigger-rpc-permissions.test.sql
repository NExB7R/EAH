-- Regression coverage for standing maintenance and trigger-only RPC permissions.
-- Run after tighten_standing_and_trigger_rpc_permissions in the owner-authorized dev/test database.
BEGIN;
SET LOCAL search_path TO extensions, public;

SELECT plan(29);

SELECT ok(
  (SELECT proconfig @> ARRAY['search_path=pg_catalog, public']
   FROM pg_proc WHERE oid='public.expire_standings()'::regprocedure),
  'expire_standings has a fixed search_path'
);
SELECT ok(
  NOT has_function_privilege('anon','public.expire_standings()','EXECUTE'),
  'anonymous callers cannot run standings maintenance'
);
SELECT ok(
  NOT has_function_privilege('authenticated','public.expire_standings()','EXECUTE'),
  'authenticated callers cannot run standings maintenance'
);
SELECT ok(
  has_function_privilege('service_role','public.expire_standings()','EXECUTE'),
  'service_role retains standings maintenance'
);

SELECT ok(
  (SELECT proconfig @> ARRAY['search_path=pg_catalog, public']
   FROM pg_proc WHERE oid='public.check_trigger_status(text,text)'::regprocedure),
  'check_trigger_status has a fixed search_path'
);
SELECT ok(
  NOT has_function_privilege('anon','public.check_trigger_status(text,text)','EXECUTE'),
  'anonymous callers cannot inspect trigger metadata'
);
SELECT ok(
  NOT has_function_privilege('authenticated','public.check_trigger_status(text,text)','EXECUTE'),
  'browser sessions cannot inspect trigger metadata'
);
SELECT ok(
  has_function_privilege('service_role','public.check_trigger_status(text,text)','EXECUTE'),
  'service_role retains health-check trigger metadata access'
);

SELECT ok(
  (SELECT proconfig @> ARRAY['search_path=pg_catalog, public']
   FROM pg_proc WHERE oid='public.admin_manage_standing(uuid,text,text,timestamptz,text)'::regprocedure),
  'admin_manage_standing has a fixed search_path'
);
SELECT ok(
  NOT has_function_privilege('anon','public.admin_manage_standing(uuid,text,text,timestamptz,text)','EXECUTE'),
  'anonymous callers cannot execute admin standing mutations'
);
SELECT ok(
  has_function_privilege('authenticated','public.admin_manage_standing(uuid,text,text,timestamptz,text)','EXECUTE'),
  'authenticated admin sessions retain the standing management RPC'
);
SELECT ok(
  position('v_admin_id IS NULL OR NOT public.is_admin()' IN pg_get_functiondef('public.admin_manage_standing(uuid,text,text,timestamptz,text)'::regprocedure)) > 0
  AND position('p_user_id = v_admin_id' IN pg_get_functiondef('public.admin_manage_standing(uuid,text,text,timestamptz,text)'::regprocedure)) > 0
  AND position($needle$role = 'super_admin'$needle$ IN pg_get_functiondef('public.admin_manage_standing(uuid,text,text,timestamptz,text)'::regprocedure)) > 0
  AND position('p_new_standing IS DISTINCT FROM v_expected_standing' IN pg_get_functiondef('public.admin_manage_standing(uuid,text,text,timestamptz,text)'::regprocedure)) > 0
  AND position('FOR UPDATE' IN pg_get_functiondef('public.admin_manage_standing(uuid,text,text,timestamptz,text)'::regprocedure)) > 0,
  'admin standing mutation validates role, protected accounts, values, and row locking'
);

SELECT ok(
  (SELECT proconfig @> ARRAY['search_path=pg_catalog, public']
   FROM pg_proc WHERE oid='public.notify_merchant_on_review()'::regprocedure),
  'notify_merchant_on_review has a fixed search_path'
);
SELECT ok(
  NOT has_function_privilege('anon','public.notify_merchant_on_review()','EXECUTE'),
  'anon cannot call the review notification trigger directly'
);
SELECT ok(
  NOT has_function_privilege('authenticated','public.notify_merchant_on_review()','EXECUTE'),
  'authenticated users cannot call the review notification trigger directly'
);
SELECT ok(
  EXISTS (
    SELECT 1 FROM pg_trigger
    WHERE tgname='trg_notify_merchant_on_review'
      AND tgfoid='public.notify_merchant_on_review()'::regprocedure
      AND NOT tgisinternal
  ),
  'the review notification trigger remains attached'
);

SELECT ok(
  (SELECT proconfig @> ARRAY['search_path=pg_catalog, public']
   FROM pg_proc WHERE oid='public.handle_trust_event_autopilot()'::regprocedure),
  'handle_trust_event_autopilot has a fixed search_path'
);
SELECT ok(
  NOT has_function_privilege('anon','public.handle_trust_event_autopilot()','EXECUTE'),
  'anon cannot call the trust autopilot trigger directly'
);
SELECT ok(
  NOT has_function_privilege('authenticated','public.handle_trust_event_autopilot()','EXECUTE'),
  'authenticated users cannot call the trust autopilot trigger directly'
);
SELECT ok(
  EXISTS (
    SELECT 1 FROM pg_trigger
    WHERE tgname='trigger_autopilot_penalties'
      AND tgfoid='public.handle_trust_event_autopilot()'::regprocedure
      AND NOT tgisinternal
  ),
  'the trust autopilot trigger remains attached'
);

SELECT ok(
  (SELECT proconfig @> ARRAY['search_path=pg_catalog, public']
   FROM pg_proc WHERE oid='public.force_phone_whatsapp_private()'::regprocedure),
  'force_phone_whatsapp_private has a fixed search_path'
);
SELECT ok(
  NOT has_function_privilege('anon','public.force_phone_whatsapp_private()','EXECUTE'),
  'anon cannot call the contact privacy trigger directly'
);
SELECT ok(
  NOT has_function_privilege('authenticated','public.force_phone_whatsapp_private()','EXECUTE'),
  'authenticated users cannot call the contact privacy trigger directly'
);
SELECT ok(
  EXISTS (
    SELECT 1 FROM pg_trigger
    WHERE tgname='enforce_phone_whatsapp_privacy'
      AND tgfoid='public.force_phone_whatsapp_private()'::regprocedure
      AND NOT tgisinternal
  ),
  'the contact privacy trigger remains attached'
);

SELECT ok(
  (SELECT proconfig @> ARRAY['search_path=pg_catalog, public']
   FROM pg_proc WHERE oid='public.touch_2fa_updated_at()'::regprocedure),
  'touch_2fa_updated_at has a fixed search_path'
);
SELECT ok(
  NOT has_function_privilege('anon','public.touch_2fa_updated_at()','EXECUTE'),
  'anon cannot call the 2FA timestamp trigger directly'
);
SELECT ok(
  NOT has_function_privilege('authenticated','public.touch_2fa_updated_at()','EXECUTE'),
  'authenticated users cannot call the 2FA timestamp trigger directly'
);
SELECT ok(
  EXISTS (
    SELECT 1 FROM pg_trigger
    WHERE tgname='user_2fa_touch'
      AND tgfoid='public.touch_2fa_updated_at()'::regprocedure
      AND NOT tgisinternal
  ),
  'the 2FA timestamp trigger remains attached'
);

SELECT ok(
  NOT EXISTS (
    SELECT 1 FROM pg_trigger
    WHERE tgfoid='public.expire_standings()'::regprocedure
      AND NOT tgisinternal
  ),
  'expire_standings remains a service-only maintenance RPC, not a table trigger'
);

SELECT * FROM finish();
ROLLBACK;
