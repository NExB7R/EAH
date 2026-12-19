-- DISABLED BY OWNER POLICY (2026-12-19): DO NOT EXECUTE.
-- The owner prohibits creating, modifying, deleting, or cleaning synthetic users, activities, offers, orders, ads or other test records.
-- This historical SQL is retained for audit/reference only; do not run it on production, QA, staging, or any database.
-- This notice supersedes every older instruction and comment in the file.

-- ============================================================
-- EAH — QA Seed: Trending boost (2026-12-02)
-- Requires: 01 + 02 already applied
-- Makes EAH الترند section visible by giving scores
-- ============================================================

BEGIN;

-- Featured / top-rated: highest scores (5)
UPDATE businesses SET
  velocity_score = 50, engagement_score = 90, diversity_score = 15
WHERE slug IN (
  'qa-test-koshary-tahrir',
  'qa-test-mashawi-baraka',
  'qa-test-pharmacy-ezaby',
  'qa-test-delivery-sareea',
  'qa-test-malabes-fashion'
);

-- Strong performers: high (5)
UPDATE businesses SET
  velocity_score = 35, engagement_score = 70, diversity_score = 12
WHERE slug IN (
  'qa-test-cafe-lavender',
  'qa-test-halwany-amana',
  'qa-test-burger-house',
  'qa-test-pharmacy-nour',
  'qa-test-hallaq-kings'
);

-- Rising: medium (10)
UPDATE businesses SET
  velocity_score = 20, engagement_score = 45, diversity_score = 8
WHERE slug IN (
  'qa-test-mashawir-shibin',
  'qa-test-salon-aneeqa',
  'qa-test-gym-powerfit',
  'qa-test-ward-warda',
  'qa-test-nazzarat-eyoun',
  'qa-test-center-shifa',
  'qa-test-lab-haditha',
  'qa-test-kebda-prince',
  'qa-test-asaer-fresh',
  'qa-test-fatayer-dimashq'
);

DO $$
DECLARE
  total INT;
  trending INT;
BEGIN
  SELECT COUNT(*) INTO total FROM businesses WHERE slug LIKE 'qa-test-%';
  SELECT COUNT(*) INTO trending FROM businesses WHERE slug LIKE 'qa-test-%' AND velocity_score > 0;
  RAISE NOTICE 'Total QA: %, With velocity: %', total, trending;
  IF trending < 15 THEN
    RAISE EXCEPTION 'Expected 15+ trending, got %', trending;
  END IF;
END $$;

COMMIT;
