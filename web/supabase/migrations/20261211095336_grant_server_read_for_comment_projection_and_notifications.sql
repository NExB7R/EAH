-- The server comment projection and follower notifications use service_role for reads.
BEGIN;
GRANT SELECT ON TABLE public.business_comments TO service_role;
GRANT SELECT ON TABLE public.comment_thread_follows TO service_role;
COMMIT;
