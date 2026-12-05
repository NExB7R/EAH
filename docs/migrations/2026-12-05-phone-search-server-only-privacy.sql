-- EAH — Server-only phone lookup aligned with REPUTATION_POLICY.md.
-- Apply together with the matching Server Action release: the legacy
-- one-argument authenticated RPC is deliberately removed.
BEGIN;

-- Keep the phone-search audit digest resistant to offline phone-number guessing.
-- This key is database-private, generated once, and never granted to API roles.
CREATE TABLE IF NOT EXISTS private.phone_search_hmac_keys (
  singleton boolean PRIMARY KEY DEFAULT TRUE CHECK (singleton IS TRUE),
  secret bytea NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

REVOKE ALL PRIVILEGES
ON TABLE private.phone_search_hmac_keys
FROM PUBLIC, anon, authenticated, service_role;

INSERT INTO private.phone_search_hmac_keys (singleton, secret)
VALUES (TRUE, extensions.gen_random_bytes(32))
ON CONFLICT (singleton) DO NOTHING;

DROP FUNCTION IF EXISTS public.search_customer_by_phone(text);
DROP FUNCTION IF EXISTS public.search_customer_by_phone(text, uuid);

CREATE FUNCTION public.search_customer_by_phone(
  p_phone text,
  p_searcher_id uuid
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $function$
DECLARE
  v_role text;
  v_is_admin boolean := false;
  v_digits text;
  v_phone_e164 text;
  v_target record;
  v_branch record;
  v_hour_count integer := 0;
  v_day_count integer := 0;
  v_phone_hash text;
  v_hmac_key bytea;
  v_business jsonb;
  v_mode text;
  v_show_name boolean;
  v_show_avatar boolean;
  v_effective_name text;
  v_effective_avatar text;
  v_error_message text;
  v_error_detail text;
BEGIN
  IF p_searcher_id IS NULL OR NOT EXISTS (
    SELECT 1 FROM public.profiles WHERE id = p_searcher_id
  ) THEN
    RETURN jsonb_build_object('ok', false, 'error', 'unauthenticated');
  END IF;

  IF p_phone IS NULL OR length(regexp_replace(p_phone, '[^0-9]', '', 'g')) = 0 THEN
    RETURN jsonb_build_object('ok', true, 'found', false, 'error', 'invalid_phone');
  END IF;

  BEGIN
    SELECT role::text
    INTO v_role
    FROM public.user_roles
    WHERE user_id = p_searcher_id;

    v_is_admin := (v_role = 'super_admin');

    IF NOT v_is_admin THEN
      SELECT count(*) INTO v_hour_count
      FROM public.phone_search_log
      WHERE searcher_id = p_searcher_id
        AND created_at > now() - interval '1 hour';

      SELECT count(*) INTO v_day_count
      FROM public.phone_search_log
      WHERE searcher_id = p_searcher_id
        AND created_at > now() - interval '24 hours';

      IF v_hour_count >= 10 THEN
        RETURN jsonb_build_object('ok', false, 'error', 'rate_limit_hour');
      END IF;
      IF v_day_count >= 30 THEN
        RETURN jsonb_build_object('ok', false, 'error', 'rate_limit_day');
      END IF;
    END IF;

    v_digits := regexp_replace(p_phone, '[^0-9]', '', 'g');
    IF length(v_digits) > 10 AND v_digits LIKE '20%' THEN
      v_digits := substring(v_digits FROM 3);
    END IF;
    v_digits := ltrim(v_digits, '0');
    IF length(v_digits) < 10 THEN
      RETURN jsonb_build_object('ok', true, 'found', false, 'error', 'invalid_phone');
    END IF;

    v_phone_e164 := '+20' || v_digits;
    SELECT secret
    INTO v_hmac_key
    FROM private.phone_search_hmac_keys
    WHERE singleton IS TRUE;

    IF v_hmac_key IS NULL THEN
      RAISE EXCEPTION 'phone_search_hmac_key_missing';
    END IF;

    v_phone_hash := encode(
      extensions.hmac(convert_to(v_phone_e164, 'UTF8'), v_hmac_key, 'sha256'),
      'hex'
    );

    SELECT
      p.id,
      p.display_name,
      p.avatar_url,
      p.phone,
      p.bio,
      p.display_name_mode,
      p.alias,
      p.hide_avatar,
      coalesce(p.phone_lookup_mode::text, 'full') AS mode
    INTO v_target
    FROM public.profiles AS p
    WHERE p.phone_e164 = v_phone_e164
    LIMIT 1;

    SELECT
      b.id,
      b.name,
      b.slug,
      b.business_type::text AS business_type,
      b.is_verified,
      b.rating_avg,
      b.rating_count,
      b.is_open,
      b.area
    INTO v_branch
    FROM public.business_branches AS br
    JOIN public.businesses AS b ON b.id = br.business_id
    WHERE br.is_active IS TRUE
      AND (
        regexp_replace(coalesce(br.phone, ''), '[^0-9]', '', 'g')
          IN (v_digits, '0' || v_digits, '20' || v_digits)
        OR regexp_replace(coalesce(br.whatsapp, ''), '[^0-9]', '', 'g')
          IN (v_digits, '0' || v_digits, '20' || v_digits)
      )
      AND b.is_published IS TRUE
      AND b.slug NOT ILIKE 'qa-test-%'
      AND b.slug NOT ILIKE 'eah-qa-test-%'
    LIMIT 1;

    INSERT INTO public.phone_search_log (searcher_id, searched_phone_hash, found)
    VALUES (
      p_searcher_id,
      v_phone_hash,
      (v_target.id IS NOT NULL OR v_branch.id IS NOT NULL)
    );

    IF v_target.id IS NULL AND v_branch.id IS NULL THEN
      RETURN jsonb_build_object('ok', true, 'found', false);
    END IF;

    IF v_branch.id IS NOT NULL THEN
      v_business := jsonb_build_object(
        'name', v_branch.name,
        'slug', v_branch.slug,
        'type', v_branch.business_type,
        'is_verified', v_branch.is_verified,
        'rating_avg', v_branch.rating_avg,
        'rating_count', v_branch.rating_count,
        'is_open', v_branch.is_open,
        'area', v_branch.area
      );
    END IF;

    -- A public business contact is independent from a personal profile.
    IF v_target.id IS NULL THEN
      RETURN jsonb_build_object(
        'ok', true,
        'found', true,
        'viewer', CASE WHEN v_is_admin THEN 'admin' ELSE 'user' END,
        'privacy_mode', 'trust_only',
        'business', v_business
      );
    END IF;

    -- Admins retain basic identity access but never receive personal
    -- reputation scores, profile IDs or interaction counts from phone search.
    IF v_is_admin THEN
      RETURN jsonb_build_object(
        'ok', true,
        'found', true,
        'viewer', 'admin',
        'display_name', v_target.display_name,
        'avatar_url', v_target.avatar_url,
        'phone', v_target.phone,
        'bio', v_target.bio,
        'privacy_mode', v_target.mode,
        'business', v_business
      );
    END IF;

    v_mode := coalesce(v_target.mode, 'full');

    IF v_mode = 'anonymous' THEN
      RETURN jsonb_build_object(
        'ok', true,
        'found', true,
        'viewer', 'user',
        'privacy_mode', 'anonymous',
        'business', NULL
      );
    END IF;

    IF v_mode = 'trust_only' THEN
      RETURN jsonb_build_object(
        'ok', true,
        'found', true,
        'viewer', 'user',
        'privacy_mode', 'trust_only',
        'business', v_business
      );
    END IF;

    -- Full identity remains subject to the user's display-name and avatar settings.
    v_show_name := v_target.display_name_mode IN ('real', 'both', 'alias');
    v_show_avatar := NOT coalesce(v_target.hide_avatar, false);

    IF v_target.display_name_mode = 'alias' AND v_target.alias IS NOT NULL THEN
      v_effective_name := v_target.alias;
    ELSIF v_target.display_name_mode = 'both' AND v_target.alias IS NOT NULL THEN
      v_effective_name := v_target.display_name || ' (' || v_target.alias || ')';
    ELSE
      v_effective_name := v_target.display_name;
    END IF;

    v_effective_avatar := CASE WHEN v_show_avatar THEN v_target.avatar_url ELSE NULL END;

    RETURN jsonb_build_object(
      'ok', true,
      'found', true,
      'viewer', 'user',
      'privacy_mode', 'full',
      'display_name', CASE WHEN v_show_name THEN v_effective_name ELSE NULL END,
      'avatar_url', v_effective_avatar,
      'bio', v_target.bio,
      'business', v_business
    );
  EXCEPTION WHEN OTHERS THEN
    GET STACKED DIAGNOSTICS
      v_error_message = MESSAGE_TEXT,
      v_error_detail = PG_EXCEPTION_DETAIL;
    RETURN jsonb_build_object(
      'ok', false,
      'error', 'rpc_exception',
      'detail', v_error_message,
      'hint', coalesce(v_error_detail, '')
    );
  END;
END;
$function$;

REVOKE ALL PRIVILEGES
ON FUNCTION public.search_customer_by_phone(text, uuid)
FROM PUBLIC, anon, authenticated;
GRANT EXECUTE
ON FUNCTION public.search_customer_by_phone(text, uuid)
TO service_role;

COMMENT ON FUNCTION public.search_customer_by_phone(text, uuid) IS
  'Server-only phone lookup. Applies profile privacy mode and never returns personal trust scores, profile IDs or personal interaction counts.';

COMMIT;
