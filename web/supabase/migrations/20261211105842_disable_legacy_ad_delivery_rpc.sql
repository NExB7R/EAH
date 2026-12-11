BEGIN;

-- Public ad delivery now reads the current ads schema through the server-side
-- getActiveAdsForSlot data path. This legacy SECURITY DEFINER RPC references
-- columns that no longer exist (slot_key and cooldown_seconds), and has no
-- active application callsite. Keep the function for rollback/audit only.
ALTER FUNCTION public.get_active_ad(text, text, uuid, uuid)
  SET search_path = pg_catalog, public;

REVOKE ALL PRIVILEGES
  ON FUNCTION public.get_active_ad(text, text, uuid, uuid)
  FROM PUBLIC, anon, authenticated, service_role;

COMMENT ON FUNCTION public.get_active_ad(text, text, uuid, uuid) IS
  'Legacy disabled RPC: current public ad delivery uses the server-side getActiveAdsForSlot path and the ads table schema.';

COMMIT;
