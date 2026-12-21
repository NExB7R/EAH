-- Column-level INSERT/UPDATE grants survive table-level REVOKE.
-- Keep every browser write to chats/messages behind public.start_chat().
-- Apply only to the dedicated QA database after backup/restore and baseline review.
BEGIN;

REVOKE INSERT (
    id,
    business_id,
    customer_id,
    last_message_at,
    last_message_preview,
    customer_unread,
    merchant_unread,
    is_archived,
    created_at
  ),
  UPDATE (
    id,
    business_id,
    customer_id,
    last_message_at,
    last_message_preview,
    customer_unread,
    merchant_unread,
    is_archived,
    created_at
  )
  ON TABLE public.chats
  FROM PUBLIC, anon, authenticated;

REVOKE INSERT (
    id,
    chat_id,
    sender_id,
    body,
    is_read,
    created_at
  ),
  UPDATE (
    id,
    chat_id,
    sender_id,
    body,
    is_read,
    created_at
  )
  ON TABLE public.messages
  FROM PUBLIC, anon, authenticated;

COMMIT;
