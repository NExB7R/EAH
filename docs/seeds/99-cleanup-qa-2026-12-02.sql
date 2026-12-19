-- DISABLED BY OWNER POLICY (2026-12-19): DO NOT EXECUTE.
-- The owner prohibits creating, modifying, deleting, or cleaning synthetic users, activities, offers, orders, ads or other test records.
-- This historical SQL is retained for audit/reference only; do not run it on production, QA, staging, or any database.
-- This notice supersedes every older instruction and comment in the file.

-- ============================================================
-- EAH — QA Cleanup: remove ALL qa-test-% data (2026-12-02)
-- Use BEFORE LAUNCH. Idempotent (safe to run twice).
-- Preview before delete, verify count after.
-- ============================================================

BEGIN;

-- 1. Snapshot before delete
DO $$
DECLARE
  biz INT; off INT; ads_n INT; rev INT; sub INT; aud INT; ord INT; cnt INT; med INT; brn INT;
BEGIN
  SELECT COUNT(*) INTO biz FROM businesses WHERE slug LIKE 'qa-test-%';
  SELECT COUNT(*) INTO off FROM offers o JOIN businesses b ON b.id=o.business_id WHERE b.slug LIKE 'qa-test-%';
  SELECT COUNT(*) INTO ads_n FROM ads a JOIN businesses b ON b.id=a.target_business_id WHERE b.slug LIKE 'qa-test-%';
  SELECT COUNT(*) INTO rev FROM business_reviews r JOIN businesses b ON b.id=r.business_id WHERE b.slug LIKE 'qa-test-%';
  SELECT COUNT(*) INTO sub FROM business_subscriptions s JOIN businesses b ON b.id=s.business_id WHERE b.slug LIKE 'qa-test-%';
  SELECT COUNT(*) INTO aud FROM audit_logs WHERE metadata::text LIKE '%QA seed%' OR metadata::text LIKE '%featured_order%';
  SELECT COUNT(*) INTO ord FROM order_requests o JOIN businesses b ON b.id=o.business_id WHERE b.slug LIKE 'qa-test-%';
  SELECT COUNT(*) INTO cnt FROM business_contact_methods c JOIN businesses b ON b.id=c.business_id WHERE b.slug LIKE 'qa-test-%';
  SELECT COUNT(*) INTO med FROM business_media m JOIN businesses b ON b.id=m.business_id WHERE b.slug LIKE 'qa-test-%';
  SELECT COUNT(*) INTO brn FROM business_branches br JOIN businesses b ON b.id=br.business_id WHERE b.slug LIKE 'qa-test-%';
  RAISE NOTICE '=== PREVIEW ===';
  RAISE NOTICE 'businesses=%, offers=%, ads=%, reviews=%', biz, off, ads_n, rev;
  RAISE NOTICE 'subscriptions=%, audit_logs=%, orders=%, contacts=%', sub, aud, ord, cnt;
  RAISE NOTICE 'media=%, branches=%', med, brn;
END $$;

-- 2. Delete (most cascade from businesses; only ads/audit need explicit)
-- Explicit ads delete (SET NULL FK — otherwise orphans)
DELETE FROM ads
WHERE target_business_id IN (SELECT id FROM businesses WHERE slug LIKE 'qa-test-%');

-- Explicit audit_logs (no FK cascade)
DELETE FROM audit_logs
WHERE metadata::text LIKE '%QA seed%'
   OR metadata::text LIKE '%featured_order%';

-- The main event — cascades to offers, reviews, contacts, media, branches, subs, orders, etc.
DELETE FROM businesses WHERE slug LIKE 'qa-test-%';

-- 3. Verify
DO $$
DECLARE biz INT; off INT; ads_n INT; rev INT;
BEGIN
  SELECT COUNT(*) INTO biz FROM businesses WHERE slug LIKE 'qa-test-%';
  SELECT COUNT(*) INTO off FROM offers o JOIN businesses b ON b.id=o.business_id WHERE b.slug LIKE 'qa-test-%';
  SELECT COUNT(*) INTO ads_n FROM ads a JOIN businesses b ON b.id=a.target_business_id WHERE b.slug LIKE 'qa-test-%';
  SELECT COUNT(*) INTO rev FROM business_reviews r JOIN businesses b ON b.id=r.business_id WHERE b.slug LIKE 'qa-test-%';
  RAISE NOTICE '=== AFTER CLEANUP ===';
  RAISE NOTICE 'businesses=%, offers=%, ads=%, reviews=%', biz, off, ads_n, rev;
  IF biz != 0 THEN RAISE EXCEPTION 'Businesses remain: %', biz; END IF;
  IF off != 0 THEN RAISE EXCEPTION 'Offers remain: %', off; END IF;
  IF ads_n != 0 THEN RAISE EXCEPTION 'Ads remain: %', ads_n; END IF;
  IF rev != 0 THEN RAISE EXCEPTION 'Reviews remain: %', rev; END IF;
  RAISE NOTICE 'CLEANUP OK — zero qa-test rows remain.';
END $$;

COMMIT;
