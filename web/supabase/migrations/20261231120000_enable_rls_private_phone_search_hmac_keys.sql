-- Defense in depth for the private phone-search HMAC key.
-- The trusted SECURITY DEFINER function remains owned by postgres and can read
-- the table because the owner has BYPASSRLS. Do not add policies or FORCE RLS:
-- browser roles and service_role have no direct table privileges, and the
-- server-only function is the single reviewed access path.

BEGIN;

DO $preflight$
DECLARE
  v_table regclass := to_regclass('private.phone_search_hmac_keys');
  v_owner name;
  v_owner_bypass boolean;
  v_policy_count integer;
BEGIN
  IF v_table IS NULL THEN
    RAISE EXCEPTION
      'phone_search_hmac_key_table_missing: establish the canonical private HMAC-key table before enabling row security.';
  END IF;

  SELECT role_row.rolname, role_row.rolbypassrls
    INTO v_owner, v_owner_bypass
  FROM pg_catalog.pg_class AS relation_row
  JOIN pg_catalog.pg_roles AS role_row
    ON role_row.oid = relation_row.relowner
  WHERE relation_row.oid = v_table;

  IF v_owner IS DISTINCT FROM 'postgres' OR v_owner_bypass IS DISTINCT FROM TRUE THEN
    RAISE EXCEPTION
      'phone_search_hmac_key_owner_unexpected: expected postgres owner with BYPASSRLS so the reviewed SECURITY DEFINER function remains functional.';
  END IF;

  SELECT count(*)::integer
    INTO v_policy_count
  FROM pg_catalog.pg_policies
  WHERE schemaname = 'private'
    AND tablename = 'phone_search_hmac_keys';

  IF v_policy_count <> 0 THEN
    RAISE EXCEPTION
      'phone_search_hmac_key_policies_unexpected: review existing policies instead of preserving or widening access implicitly.';
  END IF;
END;
$preflight$;

ALTER TABLE private.phone_search_hmac_keys
  ENABLE ROW LEVEL SECURITY;

DO $verify$
DECLARE
  v_rls_enabled boolean;
  v_force_rls boolean;
  v_policy_count integer;
BEGIN
  SELECT relation_row.relrowsecurity, relation_row.relforcerowsecurity
    INTO v_rls_enabled, v_force_rls
  FROM pg_catalog.pg_class AS relation_row
  WHERE relation_row.oid = 'private.phone_search_hmac_keys'::regclass;

  SELECT count(*)::integer
    INTO v_policy_count
  FROM pg_catalog.pg_policies
  WHERE schemaname = 'private'
    AND tablename = 'phone_search_hmac_keys';

  IF v_rls_enabled IS DISTINCT FROM TRUE
     OR v_force_rls IS DISTINCT FROM FALSE
     OR v_policy_count <> 0 THEN
    RAISE EXCEPTION
      'phone_search_hmac_key_rls_verification_failed: expected RLS enabled, FORCE RLS disabled and no policies.';
  END IF;
END;
$verify$;

COMMIT;
