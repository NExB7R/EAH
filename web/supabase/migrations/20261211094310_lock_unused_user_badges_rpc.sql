-- Disable unused legacy user-badge RPC.
BEGIN;

ALTER FUNCTION public.get_user_badges(uuid)
  SET search_path = pg_catalog, public;

REVOKE ALL PRIVILEGES
  ON FUNCTION public.get_user_badges(uuid)
  FROM PUBLIC, anon, authenticated, service_role;

COMMENT ON FUNCTION public.get_user_badges(uuid) IS
  'Legacy RPC intentionally disabled. User badge reads go through the authenticated server data layer after canReadBadgeTarget().';

COMMIT;
