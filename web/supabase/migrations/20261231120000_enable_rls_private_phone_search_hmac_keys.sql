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
  v_function regprocedure := to_regprocedure('public.search_customer_by_phone(text, uuid)');
  v_function_owner name;
  v_function_security_definer boolean;
  v_function_config text[];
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

  IF v_function IS NULL THEN
    RAISE EXCEPTION
      'phone_search_function_missing: establish the canonical server-only SECURITY DEFINER function before enabling row security.';
  END IF;

  SELECT owner_role.rolname, function_row.prosecdef, function_row.proconfig
    INTO v_function_owner, v_function_security_definer, v_function_config
  FROM pg_catalog.pg_proc AS function_row
  JOIN pg_catalog.pg_roles AS owner_role
    ON owner_role.oid = function_row.proowner
  WHERE function_row.oid = v_function::oid;

  IF v_function_owner IS DISTINCT FROM v_owner
     OR v_function_security_definer IS DISTINCT FROM TRUE
     OR NOT coalesce(
       v_function_config @> ARRAY['search_path=pg_catalog, public'],
       FALSE
     ) THEN
    RAISE EXCEPTION
      'phone_search_function_contract_unexpected: expected the table owner to own a SECURITY DEFINER function with the pinned search_path.';
  END IF;

  IF has_function_privilege('anon', v_function, 'EXECUTE')
     OR has_function_privilege('authenticated', v_function, 'EXECUTE')
     OR NOT has_function_privilege('service_role', v_function, 'EXECUTE') THEN
    RAISE EXCEPTION
      'phone_search_function_grants_unexpected: expected service_role-only EXECUTE access before enabling row security.';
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
