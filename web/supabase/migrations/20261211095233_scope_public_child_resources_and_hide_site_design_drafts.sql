-- Scope public child resources to published non-QA business parents and hide site-design drafts.
BEGIN;

CREATE OR REPLACE FUNCTION private.is_public_non_qa_business(p_business_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO ''
AS $function$
  SELECT EXISTS (
    SELECT 1
    FROM public.businesses AS business_row
    WHERE business_row.id = p_business_id
      AND business_row.is_published IS TRUE
      AND business_row.slug NOT ILIKE 'qa-test-%'
      AND business_row.slug NOT ILIKE 'demo-%'
      AND business_row.slug NOT ILIKE 'eah-qa-test-%'
  );
$function$;

REVOKE ALL PRIVILEGES
  ON FUNCTION private.is_public_non_qa_business(uuid)
  FROM PUBLIC, anon, authenticated;

GRANT USAGE ON SCHEMA private TO anon, authenticated;
GRANT EXECUTE ON FUNCTION private.is_public_non_qa_business(uuid)
  TO anon, authenticated;

COMMENT ON FUNCTION private.is_public_non_qa_business(uuid) IS
  'Internal RLS helper: returns true only for published non-QA businesses; kept in the non-exposed private schema.';

DROP POLICY IF EXISTS likes_public_read ON public.comment_likes;
DROP POLICY IF EXISTS likes_select_self ON public.comment_likes;
CREATE POLICY likes_select_self
  ON public.comment_likes
  FOR SELECT TO authenticated
  USING (user_id = (SELECT auth.uid()));

DROP POLICY IF EXISTS ctf_read_all ON public.comment_thread_follows;
DROP POLICY IF EXISTS ctf_read_self ON public.comment_thread_follows;
CREATE POLICY ctf_read_self
  ON public.comment_thread_follows
  FOR SELECT TO authenticated
  USING (user_id = (SELECT auth.uid()));

ALTER POLICY comments_public_read
  ON public.business_comments
  TO public
  USING (
    status = 'approved'
    AND private.is_public_non_qa_business(business_id)
  );

DROP POLICY IF EXISTS registered_account_only_business_comments_insert
  ON public.business_comments;
CREATE POLICY registered_account_only_business_comments_insert
  ON public.business_comments AS RESTRICTIVE
  FOR INSERT TO public
  WITH CHECK (
    (SELECT auth.uid()) IS NOT NULL
    AND COALESCE(((SELECT auth.jwt()) ->> 'is_anonymous')::boolean, false) = false
    AND private.is_public_non_qa_business(business_comments.business_id)
  );

DROP POLICY IF EXISTS registered_account_only_business_comments_update
  ON public.business_comments;
CREATE POLICY registered_account_only_business_comments_update
  ON public.business_comments AS RESTRICTIVE
  FOR UPDATE TO public
  USING (
    (SELECT auth.uid()) IS NOT NULL
    AND COALESCE(((SELECT auth.jwt()) ->> 'is_anonymous')::boolean, false) = false
    AND private.is_public_non_qa_business(business_comments.business_id)
  )
  WITH CHECK (
    (SELECT auth.uid()) IS NOT NULL
    AND COALESCE(((SELECT auth.jwt()) ->> 'is_anonymous')::boolean, false) = false
    AND private.is_public_non_qa_business(business_comments.business_id)
  );

DROP POLICY IF EXISTS registered_account_only_business_comments_delete
  ON public.business_comments;
CREATE POLICY registered_account_only_business_comments_delete
  ON public.business_comments AS RESTRICTIVE
  FOR DELETE TO public
  USING (
    (SELECT auth.uid()) IS NOT NULL
    AND COALESCE(((SELECT auth.jwt()) ->> 'is_anonymous')::boolean, false) = false
    AND private.is_public_non_qa_business(business_comments.business_id)
  );

ALTER POLICY reviews_select_approved_or_self
  ON public.business_reviews
  TO authenticated
  USING (
    (
      status = 'approved'
      AND private.is_public_non_qa_business(business_reviews.business_id)
    )
    OR user_id = (SELECT auth.uid())
  );

DROP POLICY IF EXISTS registered_account_only_business_reviews_insert
  ON public.business_reviews;
CREATE POLICY registered_account_only_business_reviews_insert
  ON public.business_reviews AS RESTRICTIVE
  FOR INSERT TO public
  WITH CHECK (
    (SELECT auth.uid()) IS NOT NULL
    AND COALESCE(((SELECT auth.jwt()) ->> 'is_anonymous')::boolean, false) = false
    AND private.is_public_non_qa_business(business_reviews.business_id)
  );

DROP POLICY IF EXISTS registered_account_only_business_reviews_update
  ON public.business_reviews;
CREATE POLICY registered_account_only_business_reviews_update
  ON public.business_reviews AS RESTRICTIVE
  FOR UPDATE TO public
  USING (
    (SELECT auth.uid()) IS NOT NULL
    AND COALESCE(((SELECT auth.jwt()) ->> 'is_anonymous')::boolean, false) = false
    AND private.is_public_non_qa_business(business_reviews.business_id)
  )
  WITH CHECK (
    (SELECT auth.uid()) IS NOT NULL
    AND COALESCE(((SELECT auth.jwt()) ->> 'is_anonymous')::boolean, false) = false
    AND private.is_public_non_qa_business(business_reviews.business_id)
  );

DROP POLICY IF EXISTS registered_account_only_comment_likes_insert
  ON public.comment_likes;
CREATE POLICY registered_account_only_comment_likes_insert
  ON public.comment_likes AS RESTRICTIVE
  FOR INSERT TO public
  WITH CHECK (
    (SELECT auth.uid()) IS NOT NULL
    AND COALESCE(((SELECT auth.jwt()) ->> 'is_anonymous')::boolean, false) = false
    AND EXISTS (
      SELECT 1 FROM public.business_comments AS comment_row
      WHERE comment_row.id = comment_likes.comment_id
        AND comment_row.status = 'approved'
        AND private.is_public_non_qa_business(comment_row.business_id)
    )
  );

DROP POLICY IF EXISTS registered_account_only_comment_likes_delete
  ON public.comment_likes;
CREATE POLICY registered_account_only_comment_likes_delete
  ON public.comment_likes AS RESTRICTIVE
  FOR DELETE TO public
  USING (
    (SELECT auth.uid()) IS NOT NULL
    AND COALESCE(((SELECT auth.jwt()) ->> 'is_anonymous')::boolean, false) = false
    AND EXISTS (
      SELECT 1 FROM public.business_comments AS comment_row
      WHERE comment_row.id = comment_likes.comment_id
        AND comment_row.status = 'approved'
        AND private.is_public_non_qa_business(comment_row.business_id)
    )
  );

DROP POLICY IF EXISTS registered_account_only_comment_thread_follows_insert
  ON public.comment_thread_follows;
CREATE POLICY registered_account_only_comment_thread_follows_insert
  ON public.comment_thread_follows AS RESTRICTIVE
  FOR INSERT TO public
  WITH CHECK (
    (SELECT auth.uid()) IS NOT NULL
    AND COALESCE(((SELECT auth.jwt()) ->> 'is_anonymous')::boolean, false) = false
    AND EXISTS (
      SELECT 1 FROM public.business_comments AS comment_row
      WHERE comment_row.id = comment_thread_follows.root_comment_id
        AND comment_row.business_id = comment_thread_follows.business_id
        AND comment_row.status = 'approved'
        AND private.is_public_non_qa_business(comment_row.business_id)
    )
  );

DROP POLICY IF EXISTS registered_account_only_comment_thread_follows_update
  ON public.comment_thread_follows;
CREATE POLICY registered_account_only_comment_thread_follows_update
  ON public.comment_thread_follows AS RESTRICTIVE
  FOR UPDATE TO public
  USING (
    (SELECT auth.uid()) IS NOT NULL
    AND COALESCE(((SELECT auth.jwt()) ->> 'is_anonymous')::boolean, false) = false
    AND EXISTS (
      SELECT 1 FROM public.business_comments AS comment_row
      WHERE comment_row.id = comment_thread_follows.root_comment_id
        AND comment_row.business_id = comment_thread_follows.business_id
        AND comment_row.status = 'approved'
        AND private.is_public_non_qa_business(comment_row.business_id)
    )
  )
  WITH CHECK (
    (SELECT auth.uid()) IS NOT NULL
    AND COALESCE(((SELECT auth.jwt()) ->> 'is_anonymous')::boolean, false) = false
    AND EXISTS (
      SELECT 1 FROM public.business_comments AS comment_row
      WHERE comment_row.id = comment_thread_follows.root_comment_id
        AND comment_row.business_id = comment_thread_follows.business_id
        AND comment_row.status = 'approved'
        AND private.is_public_non_qa_business(comment_row.business_id)
    )
  );

DROP POLICY IF EXISTS registered_account_only_comment_thread_follows_delete
  ON public.comment_thread_follows;
CREATE POLICY registered_account_only_comment_thread_follows_delete
  ON public.comment_thread_follows AS RESTRICTIVE
  FOR DELETE TO public
  USING (
    (SELECT auth.uid()) IS NOT NULL
    AND COALESCE(((SELECT auth.jwt()) ->> 'is_anonymous')::boolean, false) = false
    AND EXISTS (
      SELECT 1 FROM public.business_comments AS comment_row
      WHERE comment_row.id = comment_thread_follows.root_comment_id
        AND comment_row.business_id = comment_thread_follows.business_id
        AND comment_row.status = 'approved'
        AND private.is_public_non_qa_business(comment_row.business_id)
    )
  );

DROP POLICY IF EXISTS registered_account_only_business_activities_insert
  ON public.business_activities;
CREATE POLICY registered_account_only_business_activities_insert
  ON public.business_activities AS RESTRICTIVE
  FOR INSERT TO public
  WITH CHECK (
    (SELECT auth.uid()) IS NOT NULL
    AND COALESCE(((SELECT auth.jwt()) ->> 'is_anonymous')::boolean, false) = false
    AND private.is_public_non_qa_business(business_activities.business_id)
  );

DROP POLICY IF EXISTS registered_account_only_business_activities_delete
  ON public.business_activities;
CREATE POLICY registered_account_only_business_activities_delete
  ON public.business_activities AS RESTRICTIVE
  FOR DELETE TO public
  USING (
    (SELECT auth.uid()) IS NOT NULL
    AND COALESCE(((SELECT auth.jwt()) ->> 'is_anonymous')::boolean, false) = false
    AND private.is_public_non_qa_business(business_activities.business_id)
  );

ALTER POLICY bfc_read
  ON public.business_food_categories
  TO anon, authenticated
  USING (private.is_public_non_qa_business(business_food_categories.business_id));

ALTER POLICY menu_read_all
  ON public.business_menu_items
  TO anon, authenticated
  USING (private.is_public_non_qa_business(business_menu_items.business_id));

DROP POLICY IF EXISTS site_designs_public_read
  ON public.site_designs;
ALTER POLICY site_designs_admin_write
  ON public.site_designs
  TO authenticated;

REVOKE ALL PRIVILEGES ON TABLE public.site_designs FROM PUBLIC, anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.site_designs TO authenticated;

COMMIT;
