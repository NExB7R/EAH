-- Preserve self-service deletion after a parent business/comment is hidden.
BEGIN;

ALTER POLICY registered_account_only_business_activities_delete
  ON public.business_activities
  USING (
    (SELECT auth.uid()) IS NOT NULL
    AND COALESCE(((SELECT auth.jwt()) ->> 'is_anonymous')::boolean, false) = false
  );

ALTER POLICY registered_account_only_business_comments_delete
  ON public.business_comments
  USING (
    (SELECT auth.uid()) IS NOT NULL
    AND COALESCE(((SELECT auth.jwt()) ->> 'is_anonymous')::boolean, false) = false
  );

ALTER POLICY registered_account_only_comment_likes_delete
  ON public.comment_likes
  USING (
    (SELECT auth.uid()) IS NOT NULL
    AND COALESCE(((SELECT auth.jwt()) ->> 'is_anonymous')::boolean, false) = false
  );

ALTER POLICY registered_account_only_comment_thread_follows_delete
  ON public.comment_thread_follows
  USING (
    (SELECT auth.uid()) IS NOT NULL
    AND COALESCE(((SELECT auth.jwt()) ->> 'is_anonymous')::boolean, false) = false
  );

COMMIT;
