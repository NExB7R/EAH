-- DISABLED BY OWNER POLICY (2026-12-19): DO NOT EXECUTE.
-- The owner prohibits creating, modifying, deleting, or cleaning synthetic users, activities, offers, orders, ads or other test records.
-- This historical SQL is retained for audit/reference only; do not run it on production, QA, staging, or any database.
-- This notice supersedes every older instruction and comment in the file.

-- ============================================================
-- EAH — QA Seed: Dashboard data (2026-12-02)
-- Adds: subscriptions + audit_logs
-- Requires: 01 (50 businesses)
-- Cleanup: 99-cleanup-qa-2026-12-02.sql
-- ============================================================

BEGIN;

-- Subscriptions: 3 plans (free/mميز/احترافي)
INSERT INTO business_subscriptions (
  business_id, status, is_trial,
  starts_at, expires_at, approved_at, notes
)
SELECT
  b.id, 'active', false,
  NOW() - INTERVAL '15 days',
  NOW() + INTERVAL '15 days',
  NOW() - INTERVAL '15 days',
  'QA seed — ميز'
FROM businesses b
WHERE b.slug IN ('qa-test-koshary-tahrir', 'qa-test-pharmacy-ezaby')
ON CONFLICT DO NOTHING;

INSERT INTO business_subscriptions (
  business_id, status, is_trial,
  starts_at, expires_at, approved_at, notes
)
SELECT
  b.id, 'active', true,
  NOW() - INTERVAL '5 days',
  NOW() + INTERVAL '25 days',
  NOW() - INTERVAL '5 days',
  'QA seed — تجربة احترافي'
FROM businesses b
WHERE b.slug = 'qa-test-mashawi-baraka'
ON CONFLICT DO NOTHING;

-- Audit logs: 10 entries simulating admin actions
INSERT INTO audit_logs (action, entity_type, entity_id, metadata, created_at)
SELECT
  v.action, v.entity_type, b.id, v.metadata::jsonb,
  NOW() - (v.days_ago || ' days')::interval
FROM (VALUES
  ('business.published', 'business', 'qa-test-koshary-tahrir', '{"source":"admin","reason":"QA seed"}', 15),
  ('business.published', 'business', 'qa-test-mashawi-baraka', '{"source":"admin","reason":"QA seed"}', 12),
  ('business.featured', 'business', 'qa-test-pharmacy-ezaby', '{"source":"admin","featured_order":3}', 10),
  ('business.published', 'business', 'qa-test-delivery-sareea', '{"source":"admin","reason":"QA seed"}', 8),
  ('business.featured', 'business', 'qa-test-malabes-fashion', '{"source":"admin","featured_order":5}', 7),
  ('business.updated', 'business', 'qa-test-cafe-lavender', '{"field":"description"}', 5),
  ('business.published', 'business', 'qa-test-burger-house', '{"source":"admin","reason":"QA seed"}', 5),
  ('offer.published', 'business', 'qa-test-pizza-romeo', '{"source":"admin"}', 3),
  ('business.featured', 'business', 'qa-test-halwany-amana', '{"source":"admin"}', 2),
  ('business.published', 'business', 'qa-test-ward-warda', '{"source":"admin","reason":"QA seed"}', 2)
) AS v(action, entity_type, business_slug, metadata, days_ago)
JOIN businesses b ON b.slug = v.business_slug;

DO $$
DECLARE s INT; a INT;
BEGIN
  SELECT COUNT(*) INTO s FROM business_subscriptions bs
  JOIN businesses b ON b.id = bs.business_id WHERE b.slug LIKE 'qa-test-%';
  SELECT COUNT(*) INTO a FROM audit_logs WHERE metadata::text LIKE '%QA seed%'
  OR metadata::text LIKE '%featured_order%';
  RAISE NOTICE 'Subscriptions: %, Audit logs (approx): %', s, a;
END $$;

COMMIT;
