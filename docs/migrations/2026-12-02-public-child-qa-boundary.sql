-- Public visibility boundary for activity-linked child resources.
-- Apply after 2026-12-02-public-business-qa-boundary.sql on isolated QA only.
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

-- Likes are also user-specific; public totals are maintained separately.
DROP POLICY IF EXISTS likes_public_read ON public.comment_likes;
DROP POLICY IF EXISTS likes_select_self ON public.comment_likes;
CREATE POLICY likes_select_self
ON public.comment_likes
FOR SELECT
TO authenticated
USING (user_id = (SELECT auth.uid()));

-- Thread followers' user IDs are used only by a server-side notification helper.
-- It now reads followers through the authenticated service boundary.
DROP POLICY IF EXISTS ctf_read_all ON public.comment_thread_follows;
DROP POLICY IF EXISTS ctf_read_self ON public.comment_thread_follows;
CREATE POLICY ctf_read_self
ON public.comment_thread_follows
FOR SELECT
TO authenticated
USING (user_id = (SELECT auth.uid()));

DROP POLICY IF EXISTS bfc_read ON public.business_food_categories;
CREATE POLICY bfc_read
ON public.business_food_categories
FOR SELECT
TO anon, authenticated
USING (
  EXISTS (
    SELECT 1
    FROM public.businesses AS b
    WHERE b.id = business_food_categories.business_id
      AND b.is_published = true
      AND b.slug NOT ILIKE 'qa-test-%'
      AND b.slug NOT ILIKE 'eah-qa-test-%'
  )
);

DROP POLICY IF EXISTS comments_public_read ON public.business_comments;
CREATE POLICY comments_public_read
ON public.business_comments
FOR SELECT
TO public
USING (
  status = 'approved'
  AND EXISTS (
    SELECT 1
    FROM public.businesses AS b
    WHERE b.id = business_comments.business_id
      AND b.is_published = true
      AND b.slug NOT ILIKE 'qa-test-%'
      AND b.slug NOT ILIKE 'eah-qa-test-%'
  )
);

DROP POLICY IF EXISTS reviews_select_approved_or_self ON public.business_reviews;
CREATE POLICY reviews_select_approved_or_self
ON public.business_reviews
FOR SELECT
TO authenticated
USING (
  (
    status = 'approved'
    AND EXISTS (
      SELECT 1
      FROM public.businesses AS b
      WHERE b.id = business_reviews.business_id
        AND b.is_published = true
        AND b.slug NOT ILIKE 'qa-test-%'
        AND b.slug NOT ILIKE 'eah-qa-test-%'
    )
  )
  OR user_id = (SELECT auth.uid())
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
  AND EXISTS (
    SELECT 1
    FROM public.businesses AS b
    WHERE b.id = coupons.business_id
      AND b.is_published = true
      AND b.slug NOT ILIKE 'qa-test-%'
      AND b.slug NOT ILIKE 'eah-qa-test-%'
  )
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
    OR EXISTS (
      SELECT 1
      FROM public.businesses AS b
      WHERE b.id = reward_catalog.business_id
        AND b.is_published = true
        AND b.slug NOT ILIKE 'qa-test-%'
        AND b.slug NOT ILIKE 'eah-qa-test-%'
    )
  )
);

DROP POLICY IF EXISTS branches_public_read ON public.business_branches;
CREATE POLICY branches_public_read
ON public.business_branches
FOR SELECT
TO public
USING (
  is_active = true
  AND EXISTS (
    SELECT 1
    FROM public.businesses AS b
    WHERE b.id = business_branches.business_id
      AND b.is_published = true
      AND b.slug NOT ILIKE 'qa-test-%'
      AND b.slug NOT ILIKE 'eah-qa-test-%'
  )
);

DROP POLICY IF EXISTS bl_read_public ON public.business_locations;
CREATE POLICY bl_read_public
ON public.business_locations
FOR SELECT
TO anon
USING (
  EXISTS (
    SELECT 1
    FROM public.businesses AS b
    WHERE b.id = business_locations.business_id
      AND b.is_published = true
      AND b.slug NOT ILIKE 'qa-test-%'
      AND b.slug NOT ILIKE 'eah-qa-test-%'
  )
);

DROP POLICY IF EXISTS bl_read_owner_admin ON public.business_locations;
CREATE POLICY bl_read_owner_admin
ON public.business_locations
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1
    FROM public.businesses AS b
    WHERE b.id = business_locations.business_id
      AND (
        (
          b.is_published = true
          AND b.slug NOT ILIKE 'qa-test-%'
          AND b.slug NOT ILIKE 'eah-qa-test-%'
        )
        OR b.owner_profile_id = (SELECT auth.uid())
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
  EXISTS (
    SELECT 1
    FROM public.businesses AS b
    WHERE b.id = business_menu_items.business_id
      AND b.is_published = true
      AND b.slug NOT ILIKE 'qa-test-%'
      AND b.slug NOT ILIKE 'eah-qa-test-%'
  )
);

COMMIT;
