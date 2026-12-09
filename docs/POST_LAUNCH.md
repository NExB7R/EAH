# POST_LAUNCH — EAH Backlog

> مهام مؤجلة لما بعد أول إطلاق مستقر.
> الأولوية: P0 (أسبوع 1) → P1 (شهر 1) → P2 (ربع) → P3 (لما ربنا يسهل)

## P0 — أول أسبوع

### بنية الاختبار (QA DB)
- [ ] **إنشاء Supabase QA project** منفصل
- [ ] تطبيق كل الـ migrations عليه (`web/supabase/migrations/` + `docs/migrations/`)
- [ ] تشغيل 19 ملف pgTAP (`supabase test db --db-url $QA_DATABASE_URL`)
- [ ] ربط CI: `QA_DATABASE_URL` secret في GitHub Actions
- [ ] تشغيل E2E Playwright على QA (مش إنتاج)

### مراقبة
- [ ] **Sentry** — تتبع أخطاء الإنتاج (موجود `log-error` API، لكن مش مربوط بـ Sentry)
- [ ] **Uptime monitoring** على `/api/deployment-info` (UptimeRobot أو مشابه)
- [ ] **Lighthouse mobile** على الرئيسية + صفحة نشاط + `/merchant` + `/admin`

## P1 — أول شهر

### اعتماد dependabot المؤجلة (post-launch)
- [ ] **`otplib 12 → 13`** — major breaking لـ 2FA. قبل الترقية:
  - فحص `web/lib/auth/two-factor.ts` + `two-factor-crypto.ts`
  - اختبار توليد والتحقق من TOTP
  - ترحيل المفاتيح القائمة (لو فيه مستخدمين فعّالين)
  - `@dependabot rebase` ثم merge
- [ ] **`eslint 9 → 10`** — بعد إعادة بناء الفرع (تفادى حذف `@netlify/plugin-nextjs`)
- [ ] **`jsdom 25 → 31`** + **`jest-dom 6 → 8`** — dev-only، بعد `@dependabot rebase`

### RLS إضافية — فحص
- [ ] `business_activities`, `comment_likes`, `comment_thread_follows` — سياسات `USING (true)` (موثقة في `ERROR_REGISTER.md`)
- [ ] `businesses_public_select` — تأكيد أن الفلترة على `is_published` كافية
- [ ] `order_requests_owner_update` — تأكيد الـ transitions (`order-status-transitions.ts`)

### مراقبة وتتبع
- [ ] **PostHog** أو Umami — تحليل سلوك (محتاج قرار privacy)
- [ ] **Web Push** — تفعيل VAPID + اختبار على iOS/Android

## P2 — أول ربع

### ميزات
- [ ] **إشعارات الأدمن الفورية** (الآن في `/admin/notifications` بس مش real-time)
- [ ] **QR analytics** — تتبع المسح من `/merchant/qr`
- [ ] **PDF reports** للاشتراكات المدفوعة (`pdf_reports` feature)
- [ ] **CRM** — `crm_basic` + `crm_full` features

### تنظيف
- [ ] **knip** — كشف dependencies/ملفات غير مستخدمة
- [ ] **jscpd** — تقليل التكرار
- [ ] مراجعة `web/app/api/*` — 14 endpoint — أيها مش مستخدم؟

## P3 — لاحقاً

- [ ] **تطبيق React Native** (Expo) — بعد استقرار الويب
- [ ] **PWA enhancements** — أوفلاين كامل، Background Sync
- [ ] **بحث متقدم** — فلاتر مركبة (سعر، تقييم، مفتوح الآن)
- [ ] **API عام** للمعلنين — webhooks + REST

## قرارات مؤجلة (تحتاج نقاش)

- **معاينة أنشطة QA في الرئيسية:** أزيل تجاوز `NEXT_PUBLIC_PREVIEW_MODE` من مساري الهيرو والأقسام؛ لا تُعرض بيانات QA إلا بطلب صريح مع جلسة `super_admin` مؤكدة على الخادم. لا تستخدم متغيرًا عامًا لتجاوز بوابة الدور.
- **QA fixtures في الإنتاج** — هل تفضل أو تنفصل في QA DB؟
- **حساب QA الأدمن** — هل يبقى بعد الإطلاق أو يتحذف؟
- **`sitemap.xml` dynamic** — حالياً 1h revalidate — هل كافي؟

## فجوات مفتوحة (من `ERROR_REGISTER.md`)

- `LIVE-PROFILES-AUTH-DIRECTORY-01` — **مغلق** (EAH-004، 2026-12-09)
- `ads_insert merchant bypass` — **مغلق** (EAH-003، 2026-12-09)
- `order_requests_customer_insert NULL` — **مغلق** (EAH-005، 2026-12-09)
