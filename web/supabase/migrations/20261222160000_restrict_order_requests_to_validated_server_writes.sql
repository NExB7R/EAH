-- Restrict order creation to the authenticated Server Action and revalidate
-- business eligibility inside the database before every inserted order.
-- The app action authenticates the buyer, applies the fail-closed rate limiter,
-- validates attachment proofs, and uses the server-only service client.
-- The trigger below is a second boundary against stale eligibility checks.
-- Apply only after the complete migration chain is reconciled and validated on
-- a dedicated QA database with a verified backup/restore. Never apply to EAH
-- Production from this repository task.

BEGIN;

-- A browser session must not be able to bypass Server Action validation by
-- posting directly to PostgREST. Revoke both table-level and column-level
-- INSERT grants, including any inherited PUBLIC grant. Keep service_role.
REVOKE INSERT ON TABLE public.order_requests
  FROM PUBLIC, anon, authenticated;

REVOKE INSERT (
  accepted_at,
  attachments,
  business_id,
  business_trust_score_snapshot,
  confirmed_at,
  confirmed_via,
  created_at,
  customer_address,
  customer_area,
  customer_location_label,
  customer_location_lat,
  customer_location_lng,
  customer_name,
  customer_phone,
  customer_profile_id,
  customer_trust_score_snapshot,
  deadline_at,
  delivered_at,
  delivery_address,
  delivery_lat,
  delivery_lng,
  expected_delivery_at,
  expired_at,
  expires_at,
  feedback_due_at,
  feedback_issue_type,
  feedback_rating,
  feedback_reminder_at,
  feedback_reminder_sent_at,
  feedback_sent_at,
  feedback_text,
  id,
  images,
  items,
  location_accuracy,
  message_locked_at,
  monthly_seq,
  no_response_sent_at,
  notes,
  order_code,
  order_code_v2,
  payment_method,
  payment_reference,
  reminder_sent_at,
  review_reminder_sent_at,
  secondary_phone,
  snoozed_until,
  status,
  updated_at,
  voice_url,
  whatsapp_message,
  whatsapp_sent_at
) ON TABLE public.order_requests
  FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.enforce_order_request_business_eligibility()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public, auth
AS $function$
DECLARE
  v_request_role text := COALESCE(auth.jwt() ->> 'role', '');
  v_user_id uuid := auth.uid();
  v_business record;
  v_owner_role text;
  v_settings record;
  v_now timestamptz := clock_timestamp();
BEGIN
  IF NEW.customer_profile_id IS NULL THEN
    RAISE EXCEPTION 'order_customer_identity_required'
      USING ERRCODE = '42501';
  END IF;

  IF v_request_role = 'anon' THEN
    RAISE EXCEPTION 'registered_customer_required'
      USING ERRCODE = '42501';
  ELSIF v_request_role = 'authenticated' THEN
    IF v_user_id IS NULL
       OR COALESCE((auth.jwt() ->> 'is_anonymous')::boolean, false)
       OR NEW.customer_profile_id IS DISTINCT FROM v_user_id THEN
      RAISE EXCEPTION 'order_customer_identity_mismatch'
        USING ERRCODE = '42501';
    END IF;
  ELSIF v_request_role NOT IN ('', 'service_role') THEN
    RAISE EXCEPTION 'order_insert_role_not_allowed'
      USING ERRCODE = '42501';
  END IF;

  -- Lock the parent row so publication, slug and owner cannot change between
  -- the eligibility check and insertion.
  SELECT
    business_row.id,
    business_row.slug,
    business_row.is_published,
    business_row.owner_profile_id,
    business_row.accepts_online_orders
  INTO v_business
  FROM public.businesses AS business_row
  WHERE business_row.id = NEW.business_id
  FOR SHARE;

  IF NOT FOUND
     OR v_business.is_published IS NOT TRUE
     OR v_business.slug ILIKE 'demo-%'
     OR v_business.slug ILIKE 'qa-test-%'
     OR v_business.slug ILIKE 'eah-qa-test-%'
     OR v_business.owner_profile_id IS NULL
     OR v_business.accepts_online_orders IS NOT TRUE THEN
    RAISE EXCEPTION 'order_business_not_available'
      USING ERRCODE = '42501';
  END IF;

  -- The business owner must still hold the merchant role at insert time.
  SELECT role::text
  INTO v_owner_role
  FROM public.user_roles
  WHERE user_id = v_business.owner_profile_id
  FOR SHARE;

  IF NOT FOUND OR v_owner_role IS DISTINCT FROM 'merchant' THEN
    RAISE EXCEPTION 'order_business_owner_not_eligible'
      USING ERRCODE = '42501';
  END IF;

  -- Missing, disabled or incomplete settings fail closed. Lock the row so an
  -- owner/admin cannot disable ordering between this check and the insert.
  SELECT
    settings.orders_enabled,
    settings.deadline_minutes,
    settings.delivery_eta_minutes,
    settings.offline_mode,
    settings.offline_until,
    settings.suspended_until
  INTO v_settings
  FROM public.merchant_order_settings AS settings
  WHERE settings.business_id = NEW.business_id
  FOR SHARE;

  IF NOT FOUND
     OR v_settings.orders_enabled IS NOT TRUE
     OR v_settings.deadline_minutes IS NULL
     OR v_settings.deadline_minutes <= 0
     OR v_settings.delivery_eta_minutes IS NULL
     OR v_settings.delivery_eta_minutes <= 0
     OR (
       v_settings.offline_mode IS TRUE
       AND (
         v_settings.offline_until IS NULL
         OR v_settings.offline_until > v_now
       )
     )
     OR (
       v_settings.suspended_until IS NOT NULL
       AND v_settings.suspended_until > v_now
     ) THEN
    RAISE EXCEPTION 'order_business_not_operational'
      USING ERRCODE = '42501';
  END IF;

  -- Never trust client-supplied initial state or server-managed timestamps,
  -- even if a trusted server caller is refactored in the future.
  NEW.status := 'sent';
  NEW.confirmed_at := NULL;
  NEW.confirmed_via := NULL;
  NEW.accepted_at := NULL;
  NEW.delivered_at := NULL;
  NEW.feedback_rating := NULL;
  NEW.feedback_text := NULL;
  NEW.feedback_issue_type := NULL;
  NEW.feedback_due_at := NULL;
  NEW.feedback_sent_at := NULL;
  NEW.feedback_reminder_at := NULL;
  NEW.feedback_reminder_sent_at := NULL;
  NEW.review_reminder_sent_at := NULL;
  NEW.customer_trust_score_snapshot := NULL;
  NEW.business_trust_score_snapshot := NULL;

  -- Deadlines are derived from the locked settings, never from submitted JSON.
  NEW.deadline_at := v_now + make_interval(mins => v_settings.deadline_minutes);
  NEW.expected_delivery_at := v_now + make_interval(mins => v_settings.delivery_eta_minutes);

  RETURN NEW;
END;
$function$;

REVOKE ALL ON FUNCTION public.enforce_order_request_business_eligibility()
  FROM PUBLIC, anon, authenticated, service_role;

CREATE TRIGGER a_enforce_order_request_business_eligibility
  BEFORE INSERT ON public.order_requests
  FOR EACH ROW
  EXECUTE FUNCTION public.enforce_order_request_business_eligibility();

COMMENT ON FUNCTION public.enforce_order_request_business_eligibility() IS
  'Server-only order insert boundary: requires a registered self identity and a published, non-QA, merchant-owned business with operational in-app order settings; derives server-controlled state and deadlines.';

COMMENT ON TRIGGER a_enforce_order_request_business_eligibility ON public.order_requests IS
  'Validates current business eligibility under row locks before every new order request.';

COMMIT;
