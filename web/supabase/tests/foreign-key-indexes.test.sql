-- Regression coverage for indexes on reviewed foreign-key columns.
-- Run only against a dedicated non-production QA database; never target the primary EAH project.
BEGIN;
SELECT plan(3);

SELECT ok(
  EXISTS (
    SELECT 1
    FROM pg_index AS i
    JOIN pg_class AS idx ON idx.oid = i.indexrelid
    WHERE idx.oid = to_regclass('public.idx_business_subscriptions_approved_by')
      AND i.indrelid = 'public.business_subscriptions'::regclass
      AND i.indisvalid
      AND i.indisready
      AND pg_get_indexdef(i.indexrelid) ILIKE '%(approved_by)%'
  ),
  'business_subscriptions.approved_by has a valid supporting index'
);

SELECT ok(
  EXISTS (
    SELECT 1
    FROM pg_index AS i
    JOIN pg_class AS idx ON idx.oid = i.indexrelid
    WHERE idx.oid = to_regclass('public.idx_standing_events_admin_id')
      AND i.indrelid = 'public.standing_events'::regclass
      AND i.indisvalid
      AND i.indisready
      AND pg_get_indexdef(i.indexrelid) ILIKE '%(admin_id)%'
  ),
  'standing_events.admin_id has a valid supporting index'
);

SELECT ok(
  EXISTS (
    SELECT 1
    FROM pg_index AS i
    JOIN pg_class AS idx ON idx.oid = i.indexrelid
    WHERE idx.oid = to_regclass('public.idx_standing_events_user_id')
      AND i.indrelid = 'public.standing_events'::regclass
      AND i.indisvalid
      AND i.indisready
      AND pg_get_indexdef(i.indexrelid) ILIKE '%(user_id)%'
  ),
  'standing_events.user_id has a valid supporting index'
);

SELECT * FROM finish();
ROLLBACK;
