-- DISABLED BY OWNER POLICY (2026-12-19): DO NOT EXECUTE.
-- The owner prohibits creating, modifying, deleting, or cleaning synthetic users, activities, offers, orders, ads or other test records.
-- This historical SQL is retained for audit/reference only; do not run it on production, QA, staging, or any database.
-- This notice supersedes every older instruction and comment in the file.

-- ============================================================
-- EAH — QA Seed: Ads (2026-12-02)
-- Requires: 01 (50 businesses) + ad_slots
-- Cleanup: 99-cleanup-qa-2026-12-02.sql
-- ============================================================

BEGIN;

DO $$
BEGIN
  IF (SELECT COUNT(*) FROM businesses WHERE slug LIKE 'qa-test-%') != 50 THEN
    RAISE EXCEPTION 'Requires 50 QA businesses.';
  END IF;
  IF (SELECT COUNT(*) FROM ad_slots WHERE code IN ('home_banner','home_feed')) < 2 THEN
    RAISE EXCEPTION 'ad_slots missing home_banner/home_feed.';
  END IF;
END $$;

-- home_banner: 3 ads (2 active + 1 paused)
INSERT INTO ads (
  slot_id, title, description, image_url, link_url, link_type,
  target_business_id, starts_at, ends_at, status, impressions, clicks
)
SELECT
  (SELECT id FROM ad_slots WHERE code = 'home_banner'),
  v.title, v.description, v.image_url, NULL::text, 'business',
  b.id, NOW() - INTERVAL '3 days', NOW() + INTERVAL '27 days',
  v.status, v.impressions, v.clicks
FROM (VALUES
  ('عرض افتتاح كشري التحرير', 'خصم 20% لأول 100 طلب — جرّب طعم البيت', 'https://images.unsplash.com/photo-1596797038530-2c107229654b?w=1200&h=600&fit=crop&q=80', 'qa-test-koshary-tahrir', 'active', 3420, 128),
  ('مشويات البركة — العرض الأول', 'ميكس مشاوي لشخصين بسعر خاص، الأسبوع ده بس', 'https://images.unsplash.com/photo-1544025162-d76694265947?w=1200&h=600&fit=crop&q=80', 'qa-test-mashawi-baraka', 'active', 2180, 95),
  ('صيدلية العزبي — 24 ساعة', 'توصيل مجاني لأي مكان في شبين القناطر', 'https://images.unsplash.com/photo-1587854692152-cbe660dbde88?w=1200&h=600&fit=crop&q=80', 'qa-test-pharmacy-ezaby', 'paused', 890, 34)
) AS v(title, description, image_url, business_slug, status, impressions, clicks)
JOIN businesses b ON b.slug = v.business_slug
WHERE NOT EXISTS (
  SELECT 1
  FROM ads existing
  WHERE existing.slot_id = (SELECT id FROM ad_slots WHERE code = 'home_banner')
    AND existing.target_business_id = b.id
    AND existing.title = v.title
);

-- home_feed: 2 active ads
INSERT INTO ads (
  slot_id, title, description, image_url, link_url, link_type,
  target_business_id, starts_at, ends_at, status, impressions, clicks
)
SELECT
  (SELECT id FROM ad_slots WHERE code = 'home_feed'),
  v.title, v.description, v.image_url, NULL::text, 'business',
  b.id, NOW() - INTERVAL '2 days', NOW() + INTERVAL '28 days',
  'active', v.impressions, v.clicks
FROM (VALUES
  ('برجر هاوس — دبل برجر', 'برجر لحم مزدوج + بطاطس + مشروب بسعر خاص', 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=800&h=400&fit=crop&q=80', 'qa-test-burger-house', 1540, 67),
  ('توصيل السريع — 30 دقيقة', 'توصيل في 30 دقيقة أو مجاناً', 'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=800&h=400&fit=crop&q=80', 'qa-test-delivery-sareea', 2310, 112)
) AS v(title, description, image_url, business_slug, impressions, clicks)
JOIN businesses b ON b.slug = v.business_slug
WHERE NOT EXISTS (
  SELECT 1
  FROM ads existing
  WHERE existing.slot_id = (SELECT id FROM ad_slots WHERE code = 'home_feed')
    AND existing.target_business_id = b.id
    AND existing.title = v.title
);

-- category_banner: 1 active ad
INSERT INTO ads (
  slot_id, title, description, image_url, link_url, link_type,
  target_business_id, starts_at, ends_at, status, impressions, clicks
)
SELECT
  (SELECT id FROM ad_slots WHERE code = 'category_banner'),
  'مطعم الشرق — عرض الجمعة',
  'وجبة عائلية 4 أفراد بسعر مميز',
  'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=1200&h=600&fit=crop&q=80',
  NULL::text, 'business',
  b.id, NOW() - INTERVAL '1 day', NOW() + INTERVAL '29 days',
  'active', 0, 0
FROM businesses b
WHERE b.slug = 'qa-test-sharq-rest'
  AND NOT EXISTS (
    SELECT 1
    FROM ads existing
    WHERE existing.slot_id = (SELECT id FROM ad_slots WHERE code = 'category_banner')
      AND existing.target_business_id = b.id
      AND existing.title = 'مطعم الشرق — عرض الجمعة'
  );

DO $$
DECLARE n_active INT; n_total INT;
BEGIN
  SELECT COUNT(*) INTO n_total FROM ads a
    JOIN businesses b ON b.id = a.target_business_id
    WHERE b.slug LIKE 'qa-test-%';
  SELECT COUNT(*) INTO n_active FROM ads a
    JOIN businesses b ON b.id = a.target_business_id
    WHERE b.slug LIKE 'qa-test-%' AND a.status = 'active';
  RAISE NOTICE 'Ads: total %, active %', n_total, n_active;
  IF n_total < 6 THEN RAISE EXCEPTION 'Expected at least 6 QA ads, got %', n_total; END IF;
  IF n_active < 5 THEN RAISE EXCEPTION 'Expected at least 5 active QA ads, got %', n_active; END IF;
END $$;

COMMIT;
