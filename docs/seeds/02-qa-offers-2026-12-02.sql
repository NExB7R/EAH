-- DISABLED BY OWNER POLICY (2026-12-19): DO NOT EXECUTE.
-- The owner prohibits creating, modifying, deleting, or cleaning synthetic users, activities, offers, orders, ads or other test records.
-- This historical SQL is retained for audit/reference only; do not run it on production, QA, staging, or any database.
-- This notice supersedes every older instruction and comment in the file.

-- ============================================================
-- EAH — QA Seed: 10 offers (2026-12-02)
-- Requires: 01-qa-businesses-50 already applied
-- ============================================================

BEGIN;

DO $$
BEGIN
  IF (SELECT COUNT(*) FROM businesses WHERE slug LIKE 'qa-test-%') != 50 THEN
    RAISE EXCEPTION 'Requires 50 QA businesses. Run 01 first.';
  END IF;
END $$;

INSERT INTO offers (
  business_id, title, description, price,
  image_url, teaser_image_url,
  starts_at, ends_at, is_published
)
SELECT
  b.id,
  o.title,
  o.description,
  o.price,
  o.image_url,
  o.image_url,
  NOW() - INTERVAL '7 days',
  NOW() + INTERVAL '30 days',
  true
FROM (VALUES
  ('qa-test-koshary-tahrir', 'طبق كشري كبير + سلطة', 'كشري باللحمة أو بالدجاج + سلطة + مشروب مجاناً', 35, 'https://images.unsplash.com/photo-1596797038530-2c107229654b?w=600&h=400&fit=crop&q=80'),
  ('qa-test-mashawi-baraka', 'وجبة مشاوي ميكس', 'كباب + كفتة + ريش + عيش + سلطات لشخصين', 180, 'https://images.unsplash.com/photo-1544025162-d76694265947?w=600&h=400&fit=crop&q=80'),
  ('qa-test-pizza-romeo', 'بيتزا عائلية 2×1', 'بيتزا كبيرة + بيتزا كبيرة مجاناً، عرض محدود', 120, 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=600&h=400&fit=crop&q=80'),
  ('qa-test-cafe-lavender', 'قهوة + كيك بسعر مخفض', 'أي قهوة مختصة + قطعة كيك فاخرة', 55, 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=600&h=400&fit=crop&q=80'),
  ('qa-test-halwany-amana', 'علبة حلويات مشكلة 1 كجم', 'كنافة + بقلاوة + بسبوسة، تشكيلة فاخرة', 140, 'https://images.unsplash.com/photo-1565958011703-44f9829ba187?w=600&h=400&fit=crop&q=80'),
  ('qa-test-burger-house', 'وجبة برجر دبل', 'برجر لحم مزدوج + بطاطس + مشروب', 85, 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=600&h=400&fit=crop&q=80'),
  ('qa-test-pharmacy-ezaby', 'خصم 20% على الفيتامينات', 'جميع الفيتامينات والمكملات الغذائية بخصم 20%', NULL, 'https://images.unsplash.com/photo-1587854692152-cbe660dbde88?w=600&h=400&fit=crop&q=80'),
  ('qa-test-hallaq-kings', 'قص + حلاقة ذقن', 'قص شعر + حلاقة + تصفيف، عرض كامل', 70, 'https://images.unsplash.com/photo-1585747860715-2ba37e788b70?w=600&h=400&fit=crop&q=80'),
  ('qa-test-salon-aneeqa', 'مكياج عروس كامل', 'مكياج + تسريحة شعر + عناية بالبشرة', 800, 'https://images.unsplash.com/photo-1560066984-138dadb4c035?w=600&h=400&fit=crop&q=80'),
  ('qa-test-malabes-fashion', 'خصم 30% على كل الملابس', 'خصم فوري على كل القطع، لفترة محدودة', NULL, 'https://images.unsplash.com/photo-1567401893414-76b7b1e5a7a5?w=600&h=400&fit=crop&q=80')
) AS o(business_slug, title, description, price, image_url)
JOIN businesses b ON b.slug = o.business_slug;

UPDATE businesses b
SET offers_count = (SELECT COUNT(*) FROM offers WHERE business_id = b.id AND is_published)
WHERE b.slug LIKE 'qa-test-%';

DO $$
DECLARE n INT;
BEGIN
  SELECT COUNT(*) INTO n FROM offers o
  JOIN businesses b ON b.id = o.business_id
  WHERE b.slug LIKE 'qa-test-%';
  RAISE NOTICE 'QA offers inserted: %', n;
  IF n < 10 THEN RAISE EXCEPTION 'Expected 10, got %', n; END IF;
END $$;

COMMIT;
