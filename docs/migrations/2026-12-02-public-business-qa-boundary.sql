-- Public visibility boundary for parent activities, offers, media and contact methods.
-- Apply and verify on the isolated non-production QA database only.
BEGIN;
-- Published QA-only activities must never be visible through public table access.
DROP POLICY IF EXISTS businesses_public_select ON public.businesses;
CREATE POLICY businesses_public_select
ON public.businesses
FOR SELECT
TO anon, authenticated
USING (
  is_published = true
  AND slug NOT ILIKE 'qa-test-%'
  AND slug NOT ILIKE 'eah-qa-test-%'
);

-- Offers are public only while their parent activity is also public and non-QA.
DROP POLICY IF EXISTS offers_public_select ON public.offers;
CREATE POLICY offers_public_select
ON public.offers
FOR SELECT
TO anon, authenticated
USING (
  is_published = true
  AND (starts_at IS NULL OR starts_at <= now())
  AND (ends_at IS NULL OR ends_at >= now())
  AND EXISTS (
    SELECT 1
    FROM public.businesses AS b
    WHERE b.id = offers.business_id
      AND b.is_published = true
      AND b.slug NOT ILIKE 'qa-test-%'
      AND b.slug NOT ILIKE 'eah-qa-test-%'
  )
);

-- Preserve owner/admin access, but do not let the public branch bypass the parent boundary.
DROP POLICY IF EXISTS offers_owner_select ON public.offers;
CREATE POLICY offers_owner_select
ON public.offers
FOR SELECT
TO authenticated
USING (
  (
    is_published = true
    AND (starts_at IS NULL OR starts_at <= now())
    AND (ends_at IS NULL OR ends_at >= now())
    AND EXISTS (
      SELECT 1
      FROM public.businesses AS b
      WHERE b.id = offers.business_id
        AND b.is_published = true
        AND b.slug NOT ILIKE 'qa-test-%'
        AND b.slug NOT ILIKE 'eah-qa-test-%'
    )
  )
  OR EXISTS (
    SELECT 1
    FROM public.businesses AS b
    WHERE b.id = offers.business_id
      AND (
        b.owner_profile_id = (SELECT auth.uid())
        OR (SELECT private.is_admin())
      )
  )
);

-- Media is public only when both the media row and its parent activity are public.
DROP POLICY IF EXISTS business_media_public_select ON public.business_media;
CREATE POLICY business_media_public_select
ON public.business_media
FOR SELECT
TO anon, authenticated
USING (
  is_published = true
  AND EXISTS (
    SELECT 1
    FROM public.businesses AS b
    WHERE b.id = business_media.business_id
      AND b.is_published = true
      AND b.slug NOT ILIKE 'qa-test-%'
      AND b.slug NOT ILIKE 'eah-qa-test-%'
  )
);

-- Authenticated owners/admins retain private media access; the public branch stays scoped.
DROP POLICY IF EXISTS business_media_owner_select ON public.business_media;
CREATE POLICY business_media_owner_select
ON public.business_media
FOR SELECT
TO authenticated
USING (
  (
    is_published = true
    AND EXISTS (
      SELECT 1
      FROM public.businesses AS b
      WHERE b.id = business_media.business_id
        AND b.is_published = true
        AND b.slug NOT ILIKE 'qa-test-%'
        AND b.slug NOT ILIKE 'eah-qa-test-%'
    )
  )
  OR EXISTS (
    SELECT 1
    FROM public.businesses AS b
    WHERE b.id = business_media.business_id
      AND (
        b.owner_profile_id = (SELECT auth.uid())
        OR (SELECT private.is_admin())
      )
  )
);

-- Only the specifically public social/web methods of a non-QA published activity remain readable.
DROP POLICY IF EXISTS business_contact_methods_public_read ON public.business_contact_methods;
CREATE POLICY business_contact_methods_public_read
ON public.business_contact_methods
FOR SELECT
TO anon, authenticated
USING (
  is_public = true
  AND method_type = ANY (ARRAY['facebook'::text, 'instagram'::text, 'website'::text])
  AND EXISTS (
    SELECT 1
    FROM public.businesses AS b
    WHERE b.id = business_contact_methods.business_id
      AND b.is_published = true
      AND b.slug NOT ILIKE 'qa-test-%'
      AND b.slug NOT ILIKE 'eah-qa-test-%'
  )
);

COMMIT;
