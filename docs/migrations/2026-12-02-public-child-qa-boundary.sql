-- Public visibility boundary for activity-linked child resources.
-- Apply after the parent boundary migration, on a dedicated non-production QA project with a verified private backup.
-- The primary EAH project is categorically forbidden as a QA target; no same-project exception exists.
BEGIN;
-- Apply the same parent-business visibility boundary to public child resources.
-- Activity rows contain user IDs and personal follow/favorite behavior.
-- The application reads only the signed-in user's own activity rows.
DROP POLICY IF EXISTS activities_select_public ON public.business_activities;
DROP POLICY IF EXISTS activities_select_self ON public.business_activities;
CREATE POLICY activities_select_self
ON public.business_activities
FOR SELECT
TO authenticated
USING (user_id = (SELECT auth.uid()));

-- The registration-only policies are RESTRICTIVE. Keep them as a second
-- boundary, and require the target activity/comment to be public and non-QA.
DROP POLICY IF EXISTS registered_account_only_business_activities_insert
  ON public.business_activities;
CREATE POLICY registered_account_only_business_activities_insert
ON public.business_activities
AS RESTRICTIVE
FOR INSERT
TO public
WITH CHECK (
  (SELECT auth.uid()) IS NOT NULL
  AND COALESCE(((SELECT auth.jwt()) ->> 'is_anonymous')::boolean, false) = false
  AND private.is_public_non_qa_business(business_activities.business_id)
);

DROP POLICY IF EXISTS registered_account_only_business_activities_delete
  ON public.business_activities;
CREATE POLICY registered_account_only_business_activities_delete
ON public.business_activities
AS RESTRICTIVE
FOR DELETE
TO public
USING (
  (SELECT auth.uid()) IS NOT NULL
  AND COALESCE(((SELECT auth.jwt()) ->> 'is_anonymous')::boolean, false) = false
  AND private.is_public_non_qa_business(business_activities.business_id)
);

-- Likes are also user-specific; public totals are maintained separately.
DROP POLICY IF EXISTS likes_public_read ON public.comment_likes;
DROP POLICY IF EXISTS likes_select_self ON public.comment_likes;
CREATE POLICY likes_select_self
ON public.comment_likes
FOR SELECT
TO authenticated
USING (user_id = (SELECT auth.uid()));

DROP POLICY IF EXISTS registered_account_only_comment_likes_delete
  ON public.comment_likes;
CREATE POLICY registered_account_only_comment_likes_delete
ON public.comment_likes
AS RESTRICTIVE
FOR DELETE
TO public
USING (
  (SELECT auth.uid()) IS NOT NULL
  AND COALESCE(((SELECT auth.jwt()) ->> 'is_anonymous')::boolean, false) = false
  AND EXISTS (
    SELECT 1
    FROM public.business_comments AS c
    WHERE c.id = comment_likes.comment_id
      AND c.status = 'approved'
      AND private.is_public_non_qa_business(c.business_id)
  )
);

-- Thread followers' user IDs are used only by a server-side notification helper.
-- It now reads followers through the authenticated service boundary.
DROP POLICY IF EXISTS ctf_read_all ON public.comment_thread_follows;
DROP POLICY IF EXISTS ctf_read_self ON public.comment_thread_follows;
CREATE POLICY ctf_read_self
ON public.comment_thread_follows
FOR SELECT
TO authenticated
USING (user_id = (SELECT auth.uid()));

DROP POLICY IF EXISTS registered_account_only_comment_thread_follows_delete
  ON public.comment_thread_follows;
CREATE POLICY registered_account_only_comment_thread_follows_delete
ON public.comment_thread_follows
AS RESTRICTIVE
FOR DELETE
TO public
USING (
  (SELECT auth.uid()) IS NOT NULL
  AND COALESCE(((SELECT auth.jwt()) ->> 'is_anonymous')::boolean, false) = false
  AND EXISTS (
    SELECT 1
    FROM public.business_comments AS c
    WHERE c.id = comment_thread_follows.root_comment_id
      AND c.business_id = comment_thread_follows.business_id
      AND c.status = 'approved'
      AND private.is_public_non_qa_business(c.business_id)
  )
);

DROP POLICY IF EXISTS bfc_read ON public.business_food_categories;
CREATE POLICY bfc_read
ON public.business_food_categories
FOR SELECT
TO anon, authenticated
USING (
  private.is_public_non_qa_business(business_food_categories.business_id)
);

DROP POLICY IF EXISTS comments_public_read ON public.business_comments;
CREATE POLICY comments_public_read
ON public.business_comments
FOR SELECT
TO public
USING (
  status = 'approved'
  AND private.is_public_non_qa_business(business_comments.business_id)
);

DROP POLICY IF EXISTS registered_account_only_business_comments_insert
  ON public.business_comments;
CREATE POLICY registered_account_only_business_comments_insert
ON public.business_comments
AS RESTRICTIVE
FOR INSERT
TO public
WITH CHECK (
  (SELECT auth.uid()) IS NOT NULL
  AND COALESCE(((SELECT auth.jwt()) ->> 'is_anonymous')::boolean, false) = false
  AND private.is_public_non_qa_business(business_comments.business_id)
);

DROP POLICY IF EXISTS registered_account_only_business_comments_update
  ON public.business_comments;
CREATE POLICY registered_account_only_business_comments_update
ON public.business_comments
AS RESTRICTIVE
FOR UPDATE
TO public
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

DROP POLICY IF EXISTS reviews_select_approved_or_self ON public.business_reviews;
CREATE POLICY reviews_select_approved_or_self
ON public.business_reviews
FOR SELECT
TO authenticated
USING (
  (
    status = 'approved'
    AND private.is_public_non_qa_business(business_reviews.business_id)
  )
  OR user_id = (SELECT auth.uid())
);

-- Do not let authenticated callers create or mutate engagement records
-- against unpublished/QA parent activities through direct PostgREST access.
DROP POLICY IF EXISTS registered_account_only_business_reviews_insert
  ON public.business_reviews;
CREATE POLICY registered_account_only_business_reviews_insert
ON public.business_reviews
AS RESTRICTIVE
FOR INSERT
TO public
WITH CHECK (
  (SELECT auth.uid()) IS NOT NULL
  AND COALESCE(((SELECT auth.jwt()) ->> 'is_anonymous')::boolean, false) = false
  AND private.is_public_non_qa_business(business_reviews.business_id)
);

DROP POLICY IF EXISTS registered_account_only_business_reviews_update
  ON public.business_reviews;
CREATE POLICY registered_account_only_business_reviews_update
ON public.business_reviews
AS RESTRICTIVE
FOR UPDATE
TO public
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
ON public.comment_likes
AS RESTRICTIVE
FOR INSERT
TO public
WITH CHECK (
  (SELECT auth.uid()) IS NOT NULL
  AND COALESCE(((SELECT auth.jwt()) ->> 'is_anonymous')::boolean, false) = false
  AND EXISTS (
    SELECT 1
    FROM public.business_comments AS c
    WHERE c.id = comment_likes.comment_id
      AND c.status = 'approved'
      AND private.is_public_non_qa_business(c.business_id)
  )
);

DROP POLICY IF EXISTS registered_account_only_comment_thread_follows_insert
  ON public.comment_thread_follows;
CREATE POLICY registered_account_only_comment_thread_follows_insert
ON public.comment_thread_follows
AS RESTRICTIVE
FOR INSERT
TO public
WITH CHECK (
  (SELECT auth.uid()) IS NOT NULL
  AND COALESCE(((SELECT auth.jwt()) ->> 'is_anonymous')::boolean, false) = false
  AND EXISTS (
    SELECT 1
    FROM public.business_comments AS c
    WHERE c.id = comment_thread_follows.root_comment_id
      AND c.business_id = comment_thread_follows.business_id
      AND c.status = 'approved'
      AND private.is_public_non_qa_business(c.business_id)
  )
);

DROP POLICY IF EXISTS registered_account_only_business_comments_delete
  ON public.business_comments;
CREATE POLICY registered_account_only_business_comments_delete
ON public.business_comments
AS RESTRICTIVE
FOR DELETE
TO public
USING (
  (SELECT auth.uid()) IS NOT NULL
  AND COALESCE(((SELECT auth.jwt()) ->> 'is_anonymous')::boolean, false) = false
  AND private.is_public_non_qa_business(business_comments.business_id)
);

DROP POLICY IF EXISTS registered_account_only_comment_thread_follows_update
  ON public.comment_thread_follows;
CREATE POLICY registered_account_only_comment_thread_follows_update
ON public.comment_thread_follows
AS RESTRICTIVE
FOR UPDATE
TO public
USING (
  (SELECT auth.uid()) IS NOT NULL
  AND COALESCE(((SELECT auth.jwt()) ->> 'is_anonymous')::boolean, false) = false
  AND EXISTS (
    SELECT 1
    FROM public.business_comments AS c
    WHERE c.id = comment_thread_follows.root_comment_id
      AND c.business_id = comment_thread_follows.business_id
      AND c.status = 'approved'
      AND private.is_public_non_qa_business(c.business_id)
  )
)
WITH CHECK (
  (SELECT auth.uid()) IS NOT NULL
  AND COALESCE(((SELECT auth.jwt()) ->> 'is_anonymous')::boolean, false) = false
  AND EXISTS (
    SELECT 1
    FROM public.business_comments AS c
    WHERE c.id = comment_thread_follows.root_comment_id
      AND c.business_id = comment_thread_follows.business_id
      AND c.status = 'approved'
      AND private.is_public_non_qa_business(c.business_id)
  )
);

DROP POLICY IF EXISTS coupons_public_read ON public.coupons;
CREATE POLICY coupons_public_read
ON public.coupons
FOR SELECT
TO public
USING (
  status = 'approved'
  AND is_active = true
  AND starts_at <= now()
  AND (ends_at IS NULL OR ends_at > now())
  AND private.is_public_non_qa_business(coupons.business_id)
);

DROP POLICY IF EXISTS reward_catalog_public_read ON public.reward_catalog;
CREATE POLICY reward_catalog_public_read
ON public.reward_catalog
FOR SELECT
TO public
USING (
  is_active = true
  AND (
    business_id IS NULL
    OR private.is_public_non_qa_business(reward_catalog.business_id)
  )
);

DROP POLICY IF EXISTS branches_public_read ON public.business_branches;
CREATE POLICY branches_public_read
ON public.business_branches
FOR SELECT
TO public
USING (
  is_active = true
  AND private.is_public_non_qa_business(business_branches.business_id)
);

DROP POLICY IF EXISTS bl_read_public ON public.business_locations;
CREATE POLICY bl_read_public
ON public.business_locations
FOR SELECT
TO anon
USING (
  private.is_public_non_qa_business(business_locations.business_id)
);

DROP POLICY IF EXISTS bl_read_owner_admin ON public.business_locations;
CREATE POLICY bl_read_owner_admin
ON public.business_locations
FOR SELECT
TO authenticated
USING (
  private.is_public_non_qa_business(business_locations.business_id)
  OR EXISTS (
    SELECT 1
    FROM public.businesses AS b
    WHERE b.id = business_locations.business_id
      AND (
        b.owner_profile_id = (SELECT auth.uid())
        OR (SELECT private.is_admin())
      )
  )
);

DROP POLICY IF EXISTS menu_read_all ON public.business_menu_items;
CREATE POLICY menu_read_all
ON public.business_menu_items
FOR SELECT
TO anon, authenticated
USING (
  private.is_public_non_qa_business(business_menu_items.business_id)
);


-- Order settings are not a public/browser data source. The owner/admin
-- page path is authenticated and constrained by mos_select_own; order eligibility,
-- admin writes and background maintenance use the server-only service_role client.
-- The prior ACL granted no CRUD to any API role, so service paths failed closed.
-- Rebuild least-privilege API grants: no anon access, scoped authenticated reads,
-- only seller-safe authenticated updates, and full CRUD (but no TRUNCATE) for
-- the server-only service role.
DROP POLICY IF EXISTS mos_select_authenticated ON public.merchant_order_settings;

ALTER POLICY mos_select_own
  ON public.merchant_order_settings
  TO authenticated;
ALTER POLICY mos_update_own
  ON public.merchant_order_settings
  TO authenticated;
ALTER POLICY mos_insert_admin
  ON public.merchant_order_settings
  TO authenticated;

REVOKE ALL PRIVILEGES
  ON TABLE public.merchant_order_settings
  FROM PUBLIC, anon, authenticated, service_role;

GRANT SELECT
  ON TABLE public.merchant_order_settings
  TO authenticated;

GRANT UPDATE (offline_mode, offline_until, delivery_eta_minutes, updated_at)
  ON TABLE public.merchant_order_settings
  TO authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE
  ON TABLE public.merchant_order_settings
  TO service_role;

COMMIT;
