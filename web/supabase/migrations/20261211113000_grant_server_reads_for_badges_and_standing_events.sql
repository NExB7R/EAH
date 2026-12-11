BEGIN;

-- These tables intentionally have no browser-facing policies or grants.
-- The application reads the badge catalog only after its server-side identity
-- check, and reads standing history only after requireAdmin().
GRANT SELECT ON TABLE public.badge_catalog TO service_role;
GRANT SELECT ON TABLE public.standing_events TO service_role;

-- Fail the migration if the intended least-privilege boundary is not true.
DO $$
BEGIN
  IF has_table_privilege('anon', 'public.badge_catalog', 'SELECT')
     OR has_table_privilege('authenticated', 'public.badge_catalog', 'SELECT')
     OR NOT has_table_privilege('service_role', 'public.badge_catalog', 'SELECT') THEN
    RAISE EXCEPTION 'badge_catalog read grants do not match the server-only contract';
  END IF;

  IF has_table_privilege('anon', 'public.standing_events', 'SELECT')
     OR has_table_privilege('authenticated', 'public.standing_events', 'SELECT')
     OR NOT has_table_privilege('service_role', 'public.standing_events', 'SELECT') THEN
    RAISE EXCEPTION 'standing_events read grants do not match the admin-server-only contract';
  END IF;

  IF has_table_privilege('service_role', 'public.badge_catalog', 'INSERT')
     OR has_table_privilege('service_role', 'public.badge_catalog', 'UPDATE')
     OR has_table_privilege('service_role', 'public.badge_catalog', 'DELETE')
     OR has_table_privilege('service_role', 'public.standing_events', 'INSERT')
     OR has_table_privilege('service_role', 'public.standing_events', 'UPDATE')
     OR has_table_privilege('service_role', 'public.standing_events', 'DELETE') THEN
    RAISE EXCEPTION 'server read grants unexpectedly include table mutations';
  END IF;
END
$$;

COMMIT;
