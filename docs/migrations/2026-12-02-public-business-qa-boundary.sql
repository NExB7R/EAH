-- Public visibility boundary for parent activities, offers, media and contact methods.
-- Apply only to a dedicated non-production QA database after its backup and approval.
-- The primary EAH database is never a QA target; no same-project exception is allowed.
BEGIN;

-- The private helper is installed by the preceding canonical migration.
-- Never create a public-schema RPC for the parent visibility predicate.
DO $$
BEGIN
  IF to_regprocedure('private.is_public_non_qa_business(uuid)') IS NULL THEN
    RAISE EXCEPTION 'private.is_public_non_qa_business(uuid) must exist before applying this boundary';
  END IF;
END
$$;

-- Keep direct parent-table access anonymous-only: authenticated customers use the
-- public search RPC and server-side public data layer; owners/admins retain scoped policies.
-- This avoids exposing owner_profile_id through authenticated direct REST queries.
DROP POLICY IF EXISTS businesses_public_select ON public.businesses;
CREATE POLICY businesses_public_select
ON public.businesses
FOR SELECT
TO anon
USING (
  is_published = true
  AND slug NOT ILIKE 'demo-%'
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
  AND private.is_public_non_qa_business(offers.business_id)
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
    AND private.is_public_non_qa_business(offers.business_id)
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
  AND private.is_public_non_qa_business(business_media.business_id)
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
    AND private.is_public_non_qa_business(business_media.business_id)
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
  AND private.is_public_non_qa_business(business_contact_methods.business_id)
);

COMMIT;
