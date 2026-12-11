BEGIN;

-- A public search exclusion is not an authorization boundary. Enforce the same
-- published, non-QA parent rule inside the SECURITY DEFINER chat entry point.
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
    FROM public.businesses AS business_row
    WHERE business_row.id = p_business_id
      AND business_row.is_published IS TRUE
      AND business_row.slug NOT ILIKE 'demo-%'
      AND business_row.slug NOT ILIKE 'qa-test-%'
      AND business_row.slug NOT ILIKE 'eah-qa-test-%'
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

-- Serialize invitation decisions. Without row locks, concurrent accept/reject
-- calls could both observe 'pending' and report success for conflicting states.
CREATE OR REPLACE FUNCTION public.accept_partner_invitation(p_partner_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $function$
DECLARE
  v_caller uuid := auth.uid();
  v_row record;
BEGIN
  IF v_caller IS NULL THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'not_authenticated');
  END IF;

  SELECT *
  INTO v_row
  FROM public.business_partners
  WHERE id = p_partner_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'not_found');
  END IF;

  IF v_row.profile_id IS DISTINCT FROM v_caller THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'forbidden');
  END IF;

  IF v_row.status IS DISTINCT FROM 'pending' THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'not_pending');
  END IF;

  UPDATE public.business_partners
  SET status = 'accepted',
      accepted_at = now(),
      updated_at = now()
  WHERE id = p_partner_id
    AND status = 'pending';

  IF NOT FOUND THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'not_pending');
  END IF;

  RETURN jsonb_build_object('ok', true);
END;
$function$;

CREATE OR REPLACE FUNCTION public.reject_partner_invitation(p_partner_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $function$
DECLARE
  v_caller uuid := auth.uid();
  v_row record;
BEGIN
  IF v_caller IS NULL THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'not_authenticated');
  END IF;

  SELECT *
  INTO v_row
  FROM public.business_partners
  WHERE id = p_partner_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'not_found');
  END IF;

  IF v_row.profile_id IS DISTINCT FROM v_caller THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'forbidden');
  END IF;

  IF v_row.status IS DISTINCT FROM 'pending' THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'not_pending');
  END IF;

  UPDATE public.business_partners
  SET status = 'rejected',
      rejected_at = now(),
      updated_at = now()
  WHERE id = p_partner_id
    AND status = 'pending';

  IF NOT FOUND THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'not_pending');
  END IF;

  RETURN jsonb_build_object('ok', true);
END;
$function$;

COMMIT;
