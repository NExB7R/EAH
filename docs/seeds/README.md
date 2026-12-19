> **موقوف بقرار المالك — 19 ديسمبر 2026:** جميع تعليمات الـSeed أدناه تاريخية وملغاة. ممنوع تشغيل الملفات `01-06` أو `99-cleanup` أو أي Seed/Cleanup على أي قاعدة. المالك منع إنشاء أي أنشطة أو عروض أو مستخدمين أو سجلات اختبار وهمية. لا تشغّلها حتى لو كانت Idempotent أو مرفقًا معها Cleanup. هذا التحذير يتقدم على كل خطوات التنفيذ القديمة في الملف.

# EAH — QA Seed Data (2026-12-02)

**تحذير:** كل السجلات تحمل `slug LIKE 'qa-test-%'`. **لا تمس بيانات حقيقية.**

**قبل الإطلاق** — نفّذ `99-cleanup` إلزاميًا.

## ترتيب التنفيذ (Supabase SQL Editor)

| # | الملف | الشرط | المتوقع |
|---|---|---|---|
| 01 | `01-qa-businesses-50` | لا QA موجود | 50 business |
| 02 | `02-qa-offers` | 01 موجود | 10 offers |
| 03 | `03-qa-trending-boost` | 01 موجود | 20 trending |
| 04 | `04-qa-reviews` | 01 + profiles | 25 reviews |
| 05 | `05-qa-ads` | 01 + ad_slots | 6 ads (5 active) |
| 06 | `06-qa-dashboard` | 01 موجود | 3 subs + 10 audit |

**كل ملف idempotent.**

## قبل الإطلاق — إلزامي

1. Supabase SQL Editor
2. الصق محتوى `99-cleanup-qa-2026-12-02.sql`
3. Run
4. تحقق: NOTICE: CLEANUP OK — zero qa-test rows remain

## التحقق بعد Seed

SELECT COUNT(*) FROM businesses WHERE slug LIKE qa-test-%;
SELECT COUNT(*) FROM offers o JOIN businesses b ON b.id=o.business_id WHERE b.slug LIKE qa-test-%;
SELECT COUNT(*) FROM businesses WHERE slug LIKE qa-test-% AND velocity_score>0;
SELECT COUNT(*) FROM businesses WHERE slug LIKE qa-test-% AND is_featured;
SELECT COUNT(*) FROM businesses WHERE slug LIKE qa-test-% AND is_new_project;

## الحقول الحرجة

businesses:
- is_published=true — للظهور
- is_featured + featured_order — FeaturedBento (5)
- is_new_project — EAH الجديد (22)
- velocity_score>0 — EAH الترند (20)
- cover_image_url — Unsplash

offers: is_published=true + ends_at>now()
ads: status=active + slot_id IN (home_banner, home_feed) + starts_at<=now()<=ends_at

## الأقسام بعد Seed

| قسم | يعتمد على | عدد |
|---|---|---|
| HomeHero + Marquee | >=8 businesses | 50 |
| FeaturedBento | is_featured | 5 |
| EAH الترند | velocity_score>0 | 20 |
| EAH العروض | offers.is_published | 10 |
| EAH الجديد | is_new_project | 22 |
| EAH القريب منك | businesses+geo | 50 |
| AdSlot (banner/feed/category) | ads.status=active | 5 |

## للشات الجديد

1. git pull origin main
2. cd web && npx tsc --noEmit — لازم 0
3. SELECT COUNT(*) FROM businesses WHERE slug LIKE qa-test-%;
4. لو 0: نفّذ 01→02→03→04→05→06
5. npm run dev
6. http://localhost:3000 على 390px
7. Full-page screenshot + Console

لو QA من جلسة سابقة: نفّذ 99 أولاً، ثم 01-06.

## Related

- docs/POSITIONING.md
- docs/HOME_BRIEF_2026_v2.md
- docs/NEW_SESSION_BRIEF.md
- docs/QUALITY_GATES.md
- docs/SCREENSHOT_PROTOCOL.md


## معاينة بيانات QA محليًا فقط

لإظهار سجلات `qa-test-*` في الصفحة الرئيسية المحلية بعد تجهيز البيانات، أضف إلى `web/.env.local`:

```env
DEMO_BYPASS_QA_FILTER=true
```

ثم أعد تشغيل خادم التطوير. الحماية لا تعمل إلا عندما تكون `NODE_ENV=development`؛ لذلك تظل فعّالة في Vercel Preview/Production حتى لو نُسخ المتغير هناك بالخطأ. لا تضع هذا المتغير في إعدادات Vercel. تظل إجراءات الطلبات والتواصل والتقييم على سجلات QA محظورة.
