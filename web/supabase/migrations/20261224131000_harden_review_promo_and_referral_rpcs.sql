-- Restore the reviewed direct-RPC checks for promo submissions and merchant review replies.
-- Also align referral summary volatility with its existing lazy-write behavior.
-- Apply only through the verified, ordered QA migration baseline.

BEGIN;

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
    AND b.slug NOT ILIKE 'eah-qa-test-%'
  FOR UPDATE OF r, b;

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

REVOKE ALL PRIVILEGES
  ON FUNCTION public.request_promo_post(uuid, text, text)
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE
  ON FUNCTION public.request_promo_post(uuid, text, text)
  TO authenticated;

REVOKE ALL PRIVILEGES
  ON FUNCTION public.reply_to_review(uuid, text)
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE
  ON FUNCTION public.reply_to_review(uuid, text)
  TO authenticated;

ALTER FUNCTION public.get_my_referral_summary() VOLATILE;
ALTER FUNCTION public.get_my_referral_summary()
  SET search_path = pg_catalog, public, extensions;

COMMIT;
