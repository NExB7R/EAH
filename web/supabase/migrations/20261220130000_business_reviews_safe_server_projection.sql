-- Keep moderation metadata private and make public review reads server-projected.
-- Browser roles may read only fields used by authenticated merchant insights;
-- all review writes and public reviewer projection run through server-side actions
-- after session, ownership, delivered-order, and non-QA checks.
-- Apply only to dedicated QA after backup/restore and canonical baseline review.
BEGIN;

REVOKE ALL PRIVILEGES
  ON TABLE public.business_reviews
  FROM PUBLIC, anon, authenticated;

-- Column grants survive table-level REVOKE and must be removed explicitly.
REVOKE SELECT (
    id,
    business_id,
    user_id,
    comment,
    status,
    created_at,
    updated_at,
    merchant_reply,
    merchant_reply_at,
    merchant_reply_by,
    flagged_reason,
    sentiment,
    sentiment_score,
    keywords,
    moderated_by,
    moderated_at,
    dimensions,
    review_quality_score,
    is_verified_transaction
  )
  ON TABLE public.business_reviews
  FROM PUBLIC, anon, authenticated;

REVOKE INSERT (
    id,
    business_id,
    user_id,
    comment,
    status,
    created_at,
    updated_at,
    merchant_reply,
    merchant_reply_at,
    merchant_reply_by,
    flagged_reason,
    sentiment,
    sentiment_score,
    keywords,
    moderated_by,
    moderated_at,
    dimensions,
    review_quality_score,
    is_verified_transaction
  )
  ON TABLE public.business_reviews
  FROM PUBLIC, anon, authenticated;

REVOKE UPDATE (
    id,
    business_id,
    user_id,
    comment,
    status,
    created_at,
    updated_at,
    merchant_reply,
    merchant_reply_at,
    merchant_reply_by,
    flagged_reason,
    sentiment,
    sentiment_score,
    keywords,
    moderated_by,
    moderated_at,
    dimensions,
    review_quality_score,
    is_verified_transaction
  )
  ON TABLE public.business_reviews
  FROM PUBLIC, anon, authenticated;

REVOKE REFERENCES (
    id,
    business_id,
    user_id,
    comment,
    status,
    created_at,
    updated_at,
    merchant_reply,
    merchant_reply_at,
    merchant_reply_by,
    flagged_reason,
    sentiment,
    sentiment_score,
    keywords,
    moderated_by,
    moderated_at,
    dimensions,
    review_quality_score,
    is_verified_transaction
  )
  ON TABLE public.business_reviews
  FROM PUBLIC, anon, authenticated;

-- Authenticated owners/merchants need only the non-moderation fields used by
-- their insights screens. Admin/moderation and public-page reads use the
-- server-only service client and explicit response projections.
GRANT SELECT (
    id,
    business_id,
    dimensions,
    comment,
    status,
    created_at,
    merchant_reply,
    merchant_reply_at,
    sentiment
  )
  ON TABLE public.business_reviews
  TO authenticated;

COMMIT;
