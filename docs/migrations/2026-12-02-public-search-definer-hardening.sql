-- Public discovery RPC and SECURITY DEFINER execution hardening.
-- Apply only to a dedicated non-production QA database after its backup and approval.
-- Never apply to the primary EAH database; no same-project exception is allowed.
BEGIN;
-- The public SECURITY DEFINER search RPC must enforce the same boundary itself.
CREATE OR REPLACE FUNCTION public.search_businesses(
  p_query text,
  p_type text DEFAULT NULL::text,
  p_area text DEFAULT NULL::text,
  p_sort text DEFAULT 'relevance'::text,
  p_limit integer DEFAULT 30,
  p_offset integer DEFAULT 0
)
RETURNS TABLE(
  id uuid,
  slug text,
  name text,
  business_type text,
  area text,
  hook text,
  cover_image_url text,
  is_featured boolean,
  is_open boolean,
  created_at timestamptz,
  rank real
)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_q text := left(coalesce(trim(p_query), ''), 120);
  v_limit integer := least(greatest(coalesce(p_limit, 30), 1), 100);
  v_offset integer := least(greatest(coalesce(p_offset, 0), 0), 5000);
BEGIN
  RETURN QUERY
  SELECT
    b.id, b.slug, b.name, b.business_type, b.area,
    b.hook, b.cover_image_url, b.is_featured, b.is_open,
    b.created_at,
    CASE
      WHEN v_q = '' THEN 0::real
      WHEN lower(b.name) LIKE lower(v_q) || '%' THEN 1.0::real
      WHEN lower(b.name) LIKE '%' || lower(v_q) || '%' THEN 0.8::real
      WHEN lower(coalesce(b.description,'')) LIKE '%' || lower(v_q) || '%' THEN 0.6::real
      WHEN lower(coalesce(b.area,'')) LIKE '%' || lower(v_q) || '%' THEN 0.5::real
      ELSE 0.3::real
    END AS rank
  FROM public.businesses b
  WHERE b.is_published = true
    AND b.slug NOT ILIKE 'demo-%'
    AND b.slug NOT ILIKE 'qa-test-%'
    AND b.slug NOT ILIKE 'eah-qa-test-%'
    AND (p_type IS NULL OR b.business_type = p_type)
    AND (p_area IS NULL OR b.area = p_area)
    AND (
      v_q = ''
      OR lower(b.name) LIKE '%' || lower(v_q) || '%'
      OR lower(coalesce(b.description,'')) LIKE '%' || lower(v_q) || '%'
      OR lower(coalesce(b.hook,'')) LIKE '%' || lower(v_q) || '%'
      OR lower(coalesce(b.area,'')) LIKE '%' || lower(v_q) || '%'
    )
  ORDER BY
    CASE p_sort WHEN 'name' THEN b.name ELSE NULL END ASC NULLS LAST,
    CASE p_sort WHEN 'newest' THEN b.created_at ELSE NULL END DESC NULLS LAST,
    b.is_featured DESC,
    rank DESC,
    b.created_at DESC
  LIMIT v_limit
  OFFSET v_offset;
END;
$function$;
ALTER FUNCTION public.search_businesses(text, text, text, text, integer, integer)
  SET search_path = pg_catalog, public;

-- Maintenance RPC: this mutates standing state and has no active authenticated caller.
-- Keep it service-role only. The unused session-bound wrapper is removed in the app patch.
ALTER FUNCTION public.expire_standings() SET search_path = pg_catalog, public;
REVOKE EXECUTE ON FUNCTION public.expire_standings() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.expire_standings() TO service_role;

-- Health checks already use createServiceClient() after requireAdmin().
ALTER FUNCTION public.check_trigger_status(text, text)
  SET search_path = pg_catalog, public;
REVOKE EXECUTE ON FUNCTION public.check_trigger_status(text, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.check_trigger_status(text, text) TO service_role;

-- Keep both the server action guard and database-side protection.
-- Direct RPC callers must not be able to modify their own standing or another admin.
CREATE OR REPLACE FUNCTION public.admin_manage_standing(
  p_user_id uuid,
  p_action text,
  p_new_standing text,
  p_expires_at timestamptz,
  p_reason text
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $function$
DECLARE
  v_admin_id uuid := auth.uid();
  v_prev_standing text;
  v_expected_standing text;
BEGIN
  IF v_admin_id IS NULL OR NOT public.is_admin() THEN
    RETURN jsonb_build_object('ok', false, 'error', 'غير مصرح لك');
  END IF;

  IF p_user_id IS NULL OR p_user_id = v_admin_id
     OR EXISTS (
       SELECT 1
       FROM public.user_roles
       WHERE user_id = p_user_id
         AND role = 'super_admin'
     ) THEN
    RETURN jsonb_build_object('ok', false, 'error', 'الحساب المستهدف محمي');
  END IF;

  v_expected_standing := CASE p_action
    WHEN 'pardon' THEN 'good'
    WHEN 'warn' THEN 'warning'
    WHEN 'restrict' THEN 'restricted'
    WHEN 'suspend' THEN 'suspended'
    ELSE NULL
  END;

  IF v_expected_standing IS NULL
     OR p_new_standing IS DISTINCT FROM v_expected_standing
     OR (p_action = 'pardon' AND p_expires_at IS NOT NULL)
     OR length(coalesce(p_reason, '')) > 300 THEN
    RETURN jsonb_build_object('ok', false, 'error', 'بيانات إجراء غير صحيحة');
  END IF;

  SELECT standing
  INTO v_prev_standing
  FROM public.profiles
  WHERE id = p_user_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('ok', false, 'error', 'المستخدم غير موجود');
  END IF;

  UPDATE public.profiles
  SET standing = p_new_standing,
      standing_expires_at = p_expires_at,
      standing_reason = p_reason
  WHERE id = p_user_id;

  INSERT INTO public.standing_events (
    user_id, admin_id, action, previous_standing, new_standing, reason, expires_at
  )
  VALUES (
    p_user_id, v_admin_id, p_action, v_prev_standing, p_new_standing, p_reason, p_expires_at
  );

  RETURN jsonb_build_object('ok', true);
END;
$function$;

REVOKE EXECUTE ON FUNCTION public.admin_manage_standing(
  uuid, text, text, timestamptz, text
) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.admin_manage_standing(
  uuid, text, text, timestamptz, text
) TO authenticated;

-- Public aggregate/feature helpers must be scoped to public, non-QA parents too.
-- They expose aggregate counts/feature state only, never follower identities.
CREATE OR REPLACE FUNCTION public.get_business_follower_count(p_business uuid)
RETURNS integer
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $function$
  SELECT count(f.id)::integer
  FROM public.businesses AS b
  LEFT JOIN public.business_follows AS f ON f.business_id = b.id
  WHERE b.id = p_business
    AND b.is_published IS TRUE
    AND b.slug NOT ILIKE 'demo-%'
    AND b.slug NOT ILIKE 'qa-test-%'
    AND b.slug NOT ILIKE 'eah-qa-test-%';
$function$;

CREATE OR REPLACE FUNCTION public.get_follower_counts(p_business_ids uuid[])
RETURNS TABLE(business_id uuid, follower_count integer)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $function$
  SELECT b.id, count(f.id)::integer
  FROM unnest(coalesce(p_business_ids, ARRAY[]::uuid[])) AS requested(id)
  JOIN public.businesses AS b ON b.id = requested.id
  LEFT JOIN public.business_follows AS f ON f.business_id = b.id
  WHERE b.is_published IS TRUE
    AND b.slug NOT ILIKE 'demo-%'
    AND b.slug NOT ILIKE 'qa-test-%'
    AND b.slug NOT ILIKE 'eah-qa-test-%'
  GROUP BY b.id;
$function$;

CREATE OR REPLACE FUNCTION public.has_feature(p_business_id uuid, p_feature text)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $function$
  SELECT EXISTS (
    SELECT 1
    FROM public.business_features AS feature
    JOIN public.businesses AS b ON b.id = feature.business_id
    WHERE b.id = p_business_id
      AND b.is_published IS TRUE
      AND b.slug NOT ILIKE 'demo-%'
      AND b.slug NOT ILIKE 'qa-test-%'
      AND b.slug NOT ILIKE 'eah-qa-test-%'
      AND feature.feature_key = p_feature
      AND feature.enabled IS TRUE
      AND (feature.expires_at IS NULL OR feature.expires_at > now())
  );
$function$;

-- Legacy self-service chat RPC: require a genuinely public non-QA activity.
CREATE OR REPLACE FUNCTION public.start_chat(p_business_id uuid, p_body text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $function$
DECLARE
  v_user uuid := auth.uid();
  v_chat_id uuid;
  v_body text := trim(COALESCE(p_body, ''));
BEGIN
  IF v_user IS NULL OR COALESCE((auth.jwt() ->> 'is_anonymous')::boolean, false) THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'registered_account_required');
  END IF;

  IF length(v_body) < 1 OR length(v_body) > 2000 THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'invalid_body');
  END IF;

  IF NOT EXISTS (
    SELECT 1
    FROM public.businesses
    WHERE id = p_business_id
      AND is_published IS TRUE
      AND slug NOT ILIKE 'demo-%'
      AND slug NOT ILIKE 'qa-test-%'
      AND slug NOT ILIKE 'eah-qa-test-%'
  ) THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'business_not_found');
  END IF;

  SELECT id INTO v_chat_id
  FROM public.chats
  WHERE business_id = p_business_id
    AND customer_id = v_user;

  IF v_chat_id IS NULL THEN
    INSERT INTO public.chats (business_id, customer_id)
    VALUES (p_business_id, v_user)
    RETURNING id INTO v_chat_id;
  END IF;

  INSERT INTO public.messages (chat_id, sender_id, body)
  VALUES (v_chat_id, v_user, v_body);

  RETURN jsonb_build_object('ok', true, 'chat_id', v_chat_id);
END;
$function$;

-- Promo requests must come from the actual owner of a published non-QA activity.
CREATE OR REPLACE FUNCTION public.request_promo_post(
  p_business uuid,
  p_url text,
  p_note text DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $function$
DECLARE
  v_user uuid := auth.uid();
  v_count integer;
  v_owner uuid;
  v_url text := trim(coalesce(p_url, ''));
BEGIN
  IF v_user IS NULL OR COALESCE((auth.jwt() ->> 'is_anonymous')::boolean, false) THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'registered_login_required');
  END IF;

  IF p_business IS NULL
     OR length(v_url) < 10
     OR length(v_url) > 2048
     OR v_url !~* '^https://[a-z0-9.-]+(:[0-9]+)?(/|$)' THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'invalid_url');
  END IF;

  IF p_note IS NOT NULL AND length(p_note) > 500 THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'invalid_note');
  END IF;

  SELECT owner_profile_id
  INTO v_owner
  FROM public.businesses
  WHERE id = p_business
    AND is_published IS TRUE
    AND slug NOT ILIKE 'demo-%'
    AND slug NOT ILIKE 'qa-test-%'
    AND slug NOT ILIKE 'eah-qa-test-%'
  FOR UPDATE;

  IF NOT FOUND OR v_owner IS DISTINCT FROM v_user THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'not_owner_or_not_public');
  END IF;

  SELECT count(*) INTO v_count
  FROM public.promo_posts
  WHERE business_id = p_business AND status = 'pending';

  IF v_count > 0 THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'has_pending');
  END IF;

  SELECT count(*) INTO v_count
  FROM public.promo_posts
  WHERE business_id = p_business AND status = 'approved';

  IF v_count > 0 THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'already_used');
  END IF;

  INSERT INTO public.promo_posts (business_id, owner_id, post_url, note)
  VALUES (p_business, v_user, v_url, nullif(trim(coalesce(p_note, '')), ''));

  RETURN jsonb_build_object('ok', true);
END;
$function$;

-- Legacy review-reply RPC follows the same public/approved/single-reply rules
-- as the current Server Action, even when called directly from PostgREST.
CREATE OR REPLACE FUNCTION public.reply_to_review(p_review_id uuid, p_reply text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $function$
DECLARE
  v_user_id uuid := auth.uid();
  v_business_id uuid;
  v_owner uuid;
  v_reviewer uuid;
  v_business_name text;
  v_business_slug text;
BEGIN
  IF v_user_id IS NULL OR COALESCE((auth.jwt() ->> 'is_anonymous')::boolean, false) THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'registered_account_required');
  END IF;

  IF length(trim(coalesce(p_reply, ''))) < 2 THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'reply_too_short');
  END IF;

  IF length(p_reply) > 500 THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'reply_too_long');
  END IF;

  SELECT
    r.business_id,
    r.user_id,
    b.owner_profile_id,
    b.name,
    b.slug
  INTO v_business_id, v_reviewer, v_owner, v_business_name, v_business_slug
  FROM public.business_reviews AS r
  JOIN public.businesses AS b ON b.id = r.business_id
  WHERE r.id = p_review_id
    AND r.status = 'approved'
    AND r.merchant_reply IS NULL
    AND b.is_published IS TRUE
    AND b.slug NOT ILIKE 'demo-%'
    AND b.slug NOT ILIKE 'qa-test-%'
    AND b.slug NOT ILIKE 'eah-qa-test-%';

  IF v_business_id IS NULL THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'review_not_found_or_not_public');
  END IF;

  IF v_owner IS DISTINCT FROM v_user_id THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'not_owner');
  END IF;

  UPDATE public.business_reviews
  SET
    merchant_reply = trim(p_reply),
    merchant_reply_at = now(),
    merchant_reply_by = v_user_id
  WHERE id = p_review_id
    AND status = 'approved'
    AND merchant_reply IS NULL;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'reply_already_set');
  END IF;

  INSERT INTO public.notifications (user_id, notification_type, title, body, deep_link)
  VALUES (
    v_reviewer,
    'review_reply',
    '💬 البايع رد عليك',
    v_business_name || ' رد على تقييمك',
    '/businesses/' || v_business_slug
  );

  RETURN jsonb_build_object('ok', true);
END;
$function$;

-- These three self-service RPCs are for registered sessions only.
REVOKE ALL PRIVILEGES ON FUNCTION public.start_chat(uuid, text)
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.start_chat(uuid, text) TO authenticated;

REVOKE ALL PRIVILEGES ON FUNCTION public.request_promo_post(uuid, text, text)
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.request_promo_post(uuid, text, text) TO authenticated;

REVOKE ALL PRIVILEGES ON FUNCTION public.reply_to_review(uuid, text)
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.reply_to_review(uuid, text) TO authenticated;

-- Legacy viewer lookup had a delivery_driver role branch, but the product
-- contract contains only admin/merchant/customer and the app has no callsite.
-- Keep this RPC server-only if it exists in the target schema.
DO $block$
BEGIN
  IF to_regprocedure('public.search_customer_for_viewer(text)') IS NOT NULL THEN
    EXECUTE 'ALTER FUNCTION public.search_customer_for_viewer(text) SET search_path = pg_catalog, public';
    EXECUTE 'REVOKE ALL PRIVILEGES ON FUNCTION public.search_customer_for_viewer(text) FROM PUBLIC, anon, authenticated';
    EXECUTE 'GRANT EXECUTE ON FUNCTION public.search_customer_for_viewer(text) TO service_role';
  END IF;
END;
$block$;

-- Trigger functions are invoked by PostgreSQL triggers, not through PostgREST RPC.
-- Revoke direct execution without affecting trigger invocation.
ALTER FUNCTION public.notify_merchant_on_review() SET search_path = pg_catalog, public;
REVOKE EXECUTE ON FUNCTION public.notify_merchant_on_review() FROM PUBLIC, anon, authenticated;

ALTER FUNCTION public.handle_trust_event_autopilot() SET search_path = pg_catalog, public;
REVOKE EXECUTE ON FUNCTION public.handle_trust_event_autopilot() FROM PUBLIC, anon, authenticated;

ALTER FUNCTION public.force_phone_whatsapp_private() SET search_path = pg_catalog, public;
REVOKE EXECUTE ON FUNCTION public.force_phone_whatsapp_private() FROM PUBLIC, anon, authenticated;

ALTER FUNCTION public.touch_2fa_updated_at() SET search_path = pg_catalog, public;
REVOKE EXECUTE ON FUNCTION public.touch_2fa_updated_at() FROM PUBLIC, anon, authenticated;


-- Legacy user-badge RPC has no application callsite. The active profile loader
-- authorizes self/admin access before reading earned badges through server code.
-- Disable direct PostgREST execution so UUID changes cannot bypass that guard.
ALTER FUNCTION public.get_user_badges(uuid)
  SET search_path = pg_catalog, public;
REVOKE ALL PRIVILEGES ON FUNCTION public.get_user_badges(uuid)
  FROM PUBLIC, anon, authenticated, service_role;


-- The legacy campaign serving RPC has no application call site and references
-- columns absent from the live ad_slots schema (slot_key/cooldown_seconds).
-- Disable the stale SECURITY DEFINER endpoint for every API role until a
-- separately reviewed campaign-serving implementation replaces it.
DO $legacy_ad_campaign_rpc$
BEGIN
  IF to_regprocedure('public.get_active_ad(text, text, uuid, uuid)') IS NOT NULL THEN
    EXECUTE 'ALTER FUNCTION public.get_active_ad(text, text, uuid, uuid) SET search_path = pg_catalog, public, private, pg_temp';
    EXECUTE 'REVOKE ALL PRIVILEGES ON FUNCTION public.get_active_ad(text, text, uuid, uuid) FROM PUBLIC, anon, authenticated, service_role';
  END IF;
END;
$legacy_ad_campaign_rpc$;

COMMIT;
