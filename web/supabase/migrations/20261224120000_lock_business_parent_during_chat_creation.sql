-- Serialize chat creation against concurrent publication or slug changes.
-- This preserves the existing RPC contract and unique-key chat reuse.
-- Apply only after the full migration baseline is independently verified on QA.
CREATE OR REPLACE FUNCTION public.start_chat(
  p_business_id uuid,
  p_body text
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'pg_catalog', 'public'
AS $function$
DECLARE
  v_user uuid := auth.uid();
  v_chat_id uuid;
  v_locked_business_id uuid;
  v_body text := trim(COALESCE(p_body, ''));
BEGIN
  IF v_user IS NULL OR COALESCE((auth.jwt() ->> 'is_anonymous')::boolean, false) THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'registered_account_required');
  END IF;

  IF length(v_body) < 1 OR length(v_body) > 2000 THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'invalid_body');
  END IF;

  -- Keep the eligibility row locked until this transaction finishes creating
  -- the conversation and first message. Concurrent unpublish/slug changes wait.
  SELECT business_row.id
  INTO v_locked_business_id
  FROM public.businesses AS business_row
  WHERE business_row.id = p_business_id
    AND business_row.is_published IS TRUE
    AND business_row.slug NOT ILIKE 'demo-%'
    AND business_row.slug NOT ILIKE 'qa-test-%'
    AND business_row.slug NOT ILIKE 'eah-qa-test-%'
  FOR SHARE;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'business_not_found');
  END IF;

  -- The unique index serializes simultaneous first contact. A losing INSERT
  -- waits for the winner, then reads and locks the existing conversation.
  INSERT INTO public.chats (business_id, customer_id)
  VALUES (p_business_id, v_user)
  ON CONFLICT (business_id, customer_id) DO NOTHING
  RETURNING id INTO v_chat_id;

  IF v_chat_id IS NULL THEN
    SELECT c.id
    INTO v_chat_id
    FROM public.chats AS c
    WHERE c.business_id = p_business_id
      AND c.customer_id = v_user
    FOR UPDATE;
  END IF;

  IF v_chat_id IS NULL THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'chat_unavailable');
  END IF;

  INSERT INTO public.messages (chat_id, sender_id, body)
  VALUES (v_chat_id, v_user, v_body);

  RETURN jsonb_build_object('ok', true, 'chat_id', v_chat_id);
END;
$function$;
