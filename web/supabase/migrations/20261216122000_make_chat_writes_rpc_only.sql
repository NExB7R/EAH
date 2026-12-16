-- Keep chat/message writes behind the validated SECURITY DEFINER RPC.
-- The UI has no direct table-write callsites; public.start_chat validates the
-- registered caller, message body and business visibility before inserting.
-- Apply only after the complete migration baseline is verified on dedicated QA.
BEGIN;

REVOKE INSERT, UPDATE ON TABLE public.chats
  FROM PUBLIC, anon, authenticated;

REVOKE INSERT, UPDATE ON TABLE public.messages
  FROM PUBLIC, anon, authenticated;

COMMIT;
