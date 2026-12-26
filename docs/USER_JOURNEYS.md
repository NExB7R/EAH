# USER_JOURNEYS — EAH

> توثيق رحلات المستخدم الخمس بناءً على الكود الفعلي (2026-12-09).
> المرجع: `docs/ROLES_MATRIX.md`, `docs/FEATURES.md`.
> الحالة: pre-launch. كل الرحلات **مبنية** ما عدا ما هو موثق.

---

## 1. رحلة الزائر (Visitor)

**الهدف:** يكتشف نشاط، يتواصل، يتقيّم.

### Happy Path
1. يفتح `/` — يشوف Hero + بحث + أقسام + Featured + Trending + Offers + New + Suggested
2. يبحث أو يختار قسم → `/explore` أو `/featured` أو `/offers` أو `/nearby` أو `/trends` أو `/new`
3. يفتح `/businesses/[slug]` — Hero + Actions + Tabs (Reviews/Offers/Info) + Similar
4. يتواصل: WhatsApp / اتصال / زيارة (حسب `accepts_whatsapp_orders`, `map_url`)
5. **اختياري:** يقرأ تقييمات، يحفظ في المفضلة (يحتاج تسجيل)، يقيّم (يحتاج تسجيل + طلب مُسلَّم)

### Edge Cases
- **النشاط غير منشور:** `notFound()` → صفحة 404 نظيفة (`is_published = false`)
- **QA fixture slug (`qa-test-*`):** مستبعد من `getPublishedBusinesses()` — يظهر فقط في `?qaPreview=1` للأدمن
- **مفيش بيانات:** `HomeDirectoryEmpty` (status = empty أو unavailable)
- **فلتر مفيش له نتائج:** `EmptyState` مع CTA "اعرض كل الأنشطة"
- **نشاط توقف:** `is_open = false` → `BusinessNotice` + تعطيل CTA
- **مفيش صور:** fallback في `CardImage` (اسم النشاط بحرف أول)

### Success Criteria
- ✅ الزائر يقدر يوصل لأي نشاط في ≤ 3 نقرات من الرئيسية
- ✅ CTA "واتساب" شغال على الموبايل بـ `normalizeWhatsAppDestination`
- ✅ الصفحة تتحمل في ≤ 2.5s على 4G

### الملفات
- `web/app/page.tsx` — الرئيسية
- `web/app/businesses/[slug]/page.tsx` — تفاصيل النشاط
- `web/components/business-actions.tsx` — CTAs
- `web/components/business-tabs.tsx` — تبويبات
- `web/lib/data/published-business-pool.ts` — تصفية QA fixtures

---

## 2. رحلة المستخدم (Customer — داخل التطبيق)

**الهدف:** يطلب من نشاط، يتابع، يقيّم.

### Happy Path
1. يتسجل دخول (`/auth`)
2. يفتح نشاط عنده `accepts_online_orders = true`
3. يضغط "اطلب أونلاين" → `OrderForm` (اسم، تليفون، منطقة، عنوان، أصناف، مرفقات اختيارية)
4. يرسل → `submitOrder` (Server Action):
   - رفض الزوار المجهولين (`user.is_anonymous`)
   - Rate limit: 5 طلبات / 15 دقيقة (`strictLimiter`)
   - Schema validation (`orderSchema`)
   - **يفحص `isInAppOrderOperational`** — النشاط منشور + عنده `accepts_online_orders`
   - **يرفض QA fixture slugs** (`isQaFixtureBusinessSlug`)
   - ينشئ `order_requests` مع `customer_profile_id = auth.uid()`
   - إشعار لصاحب النشاط (`createNotification`)
5. يتابع في `/account/orders`
6. بعد التسليم → `/businesses/[slug]?review=1` → تقييم

### Edge Cases
- **زائر غير مسجل:** `submitOrder` يرفض ← redirect لـ `/auth`
- **Nشاط واقف الطلبات:** `isInAppOrderOperational` يرفض ← رسالة واضحة
- **Rate limit:** `429` مع رسالة
- **Schema invalid:** أول issue في `parsed.error.issues[0]`
- **مفيش محتوى (لا نص ولا مرفق):** `orderHasContent` يرفض
- **مرفقات كبيرة:** `verifyOrderAttachmentProof` يتأكد قبل الحفظ
- **تقييم بدون طلب مُسلَّم:** `hasDeliveredOrderForReview` يرفض
- **QA fixture order:** مرفوض تماماً

### Success Criteria
- ✅ كل طلب مربوط بـ `customer_profile_id` (لا guest orders — EAH-005)
- ✅ صاحب النشاط يستلم إشعار في ≤ 5s
- ✅ المستخدم يشوف الطلب في `/account/orders`

### الملفات
- `web/app/businesses/[slug]/order-actions.ts` — Server Action
- `web/lib/validations/order.ts` — Schema
- `web/lib/data/in-app-order-availability*.ts` — فحص التوفر
- `web/app/account/orders/page.tsx` — قائمة الطلبات
- `web/lib/notifications/server.ts` — الإشعارات

---

## 3. رحلة المعلن (Advertiser)

**الهدف:** يعلن على EAH (banner/feed/footer slot).

### Happy Path
1. من `/advertise` → يقرأ الأسعار والباقات
2. يتسجل كـ `merchant` (أو يكون عنده نشاط)
3. `/merchant/ads` → `RequestForm` (slot + campaign + ميزانية + صورة + مواعيد)
4. يرسل → `requestAd` (Server Action):
   - يفحص `user_roles.role = merchant` (يفحص في Server Action + RLS — EAH-003)
   - يفحص `business.owner_profile_id = auth.uid()`
   - ينشئ `ads` بحالة `status = 'pending'`
5. **الأدمن** يعتمد (`/admin/ads`) → `status = 'approved'` + مواعيد
6. الإعلان يظهر في slot حسب `placement` + `starts_at`/`ends_at`

### Edge Cases
- **مفيش slots نشطة:** `slots.length === 0` → رسالة "لا توجد مساحات"
- **مستخدم مش merchant:** RLS يرفض (EAH-003) حتى لو Server Action bypass
- **إعلان مرفوض:** `status = 'rejected'` + `rejected_reason` → يظهر للمعلن
- **slot ممتلئ:** `max_concurrent` + `slot-capacity.ts` يمنع
- **موعد انتهاء فات:** `isWithinPromotionWindow` يخفي

### Success Criteria
- ✅ مفيش `ads` ممكن تتعمل بـ `user_roles.role ≠ 'merchant'`
- ✅ المعلن يشوف حالة الإعلان (`/merchant/ads`)
- ✅ الأدمن يقدر يعتمد/يرفض بمواعيد

### الملفات
- `web/app/advertise/page.tsx` — الصفحة العامة
- `web/app/merchant/ads/request-form.tsx` — النموذج
- `web/app/merchant/ads/actions.ts` — Server Action
- `web/app/admin/ads/actions.ts` — اعتماد/رفض
- `web/lib/ads/placements.ts` — placement logic
- `web/lib/ads/slot-capacity.ts` — سعة الـ slot
- `web/lib/ads/approval-schedule.ts` — المواعيد

---

## 4. رحلة صاحب النشاط (Business Owner)

**الهدف:** يدير نشاطه بالكامل.

### Happy Path
1. `/merchant/apply` → تسجيل نشاط (نوع، موقع، صور، ساعات عمل)
2. حالة `is_published = false` → ينتظر موافقة الأدمن
3. الأدمن يعتمد → `is_published = true` + `owner_profile_id` مربوط
4. `/merchant` dashboard — نظرة عامة
5. `/merchant/business` — تعديل البيانات
6. `/merchant/branches` — إدارة الفروع
7. `/merchant/offers` — إدارة العروض
8. `/merchant/orders` — الطلبات الجديدة + تغيير الحالة
9. `/merchant/orders/settings` — إعدادات `accepts_orders`, `accepts_whatsapp_orders`, `accepts_online_orders`
10. `/merchant/insights` — إحصائيات الزوار والاتصالات
11. `/merchant/subscription` — الباقات (`/pricing`)
12. `/merchant/qr` — كود QR للنشاط
13. `/merchant/trust` — مؤشرات الثقة
14. `/merchant/settings` — إعدادات الحساب
15. `/merchant/notifications` — الإشعارات

### Edge Cases
- **نشاط واحد فقط لكل مالك:** `business-owner-single-activity.test.sql`
- **تغيير النوع المرفوض:** `business-type-rejection-status.test.sql` — لازم موافقة
- **إيقاف النشاط مؤقتاً:** `is_open = false` — يظهر "مغلق الآن"
- **انتهاء الاشتراك:** `subscription_policy` يحدد الميزات المتاحة
- **طلبات جديدة:** rate-limited + إشعارات فورية

### Success Criteria
- ✅ صاحب النشاط يقدر يدير كل شيء من `/merchant/*`
- ✅ التغييرات تظهر فورًا على `/businesses/[slug]`
- ✅ الطلبات تتحول بين `pending → confirmed → delivered → cancelled` (per `order-status-transitions.ts`)

### الملفات
- `web/app/merchant/*` — 13 sub-route
- `web/lib/data/merchant.ts`, `in-app-order-availability*.ts`
- `web/lib/auth/merchant.ts`, `merchant-access-core.ts`

---

## 5. رحلة الأدمن (Admin — أنت)

**الهدف:** يدير المنصة كاملة.

### Happy Path
1. `/auth` بحساب `super_admin`
2. `/admin` — dashboard عام
3. **الإعلانات:** `/admin/ads` → pending/approved/rejected + مواعيد + السعة
4. **الأنشطة:** `/admin/businesses` → قائمة + `[id]` تفاصيل + `new`
5. **المستخدمون:** `/admin/users` + `[id]` + bulk-actions (ban, unban, assign role, verify)
6. **المراجعة:** `/admin/moderation` (تقييمات pending/flagged) + `/admin/fraud`
7. **الطلبات:** `/admin/orders`
8. **الاشتراكات:** `/admin/subscriptions`
9. **التحليلات:** `/admin/analytics` + `/admin/insights` + `[id]`
10. **الصحة:** `/admin/health` + `/api/admin/health-checks` + `/api/admin/launch-readiness`
11. **الإشعارات:** `/admin/notifications` (broadcast)
12. **الإعلانات العامة:** `/admin/announcements`
13. **الصيانة:** `/admin/settings`, `/admin/profile`, `/admin/studio`, `/admin/audit`

### Edge Cases
- **تقييم flagged:** يظهر في `/admin/moderation` مع `flagged_reason`
- **نشاط مرفوض:** `rejection_reason` + `rejected_at` + `rejected_by`
- **مستخدم banned:** `banned_until` + `ban_reason` — مقفول من كل الأفعال
- **Health check فشل:** `/api/admin/health-checks` يكشف المشكلة + `fix` endpoint
- **launch-readiness:** `/api/admin/launch-readiness` يجمع كل الفحوصات

### Success Criteria
- ✅ كل عملية كتابة تمر بـ `requireAdmin()`
- ✅ `admin_get_profiles()` RPC يجلب بيانات المستخدمين (لا قراءة مباشرة من `profiles`)
- ✅ كل إجراء حساس مسجل في `audit_log` (`/admin/audit`)

### الملفات
- `web/app/admin/*` — 17 sub-route
- `web/lib/auth/admin.ts` — `requireAdmin()`
- `web/app/api/admin/health-checks*` — فحوصات
- `web/app/api/admin/launch-readiness` — جاهزية الإطلاق

---

## مصفوفة الأولويات (Pre-Launch)

| الرحلة | الحالة | ملاحظات |
|---|---|---|
| زائر | ✅ مبني | يستخدم QA preview للاختبار |
| مستخدم | ✅ مبني | RLS `order_requests_customer_insert` مغلق (EAH-005) |
| معلن | ✅ مبني | RLS `ads_insert` مغلق (EAH-003) |
| صاحب نشاط | ✅ مبني | 13 route |
| أدمن | ✅ مبني | 17 route + APIs |

## ما ينقص قبل الإطلاق

- [blocked] اختبار المعاينة بالبيانات الوهمية؛ لا تنشئ أو تستخدم Fixtures جديدة. استأنف التحقق اليدوي بعد توفير رحلة لا تكتب بيانات اختبارية
- [ ] **pgTAP على QA DB** (`web/supabase/tests/`) — 19 ملف اختبار جاهز
- [blocked] E2E Playwright (`test:e2e`) — Workflow معطّل لحين اعتماد بديل بلا حسابات أو أنشطة وهمية
- [ ] **قياس أداء** على أجهزة حقيقية (Lighthouse mobile)
- [ ] **مراجعة النسخ** (رسائل الأخطاء، الإشعارات) — كلها عربية فصحى بسيطة
