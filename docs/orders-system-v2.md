# Orders System v2 — Documentation

> مرجع تصميم وتنفيذ تاريخي بدأ في 2026-10-23. وجود هذا المستند لا يثبت اكتمال E2E أو اختبارات RLS على قاعدة QA الحالية؛ راجع `docs/HANDOFF.md` و`docs/ERROR_REGISTER.md` للحالة الفعلية قبل أي تعديل أو إطلاق.

## المبدأ

- **المنصة = مصدر الحقيقة.** كل طلب، كل رد فعل، كل تقييم = صف في DB.
- **صاحب النشاط يوافق/يرفض داخل المنصة** (مش على واتساب).
- **مفيش auto-accept** — كل طلب يحتاج قرار يدوي.
- **كل رد مسجّل** في `order_reactions`.

---

## Migrations المطبقة

| Migration | التاريخ | المحتوى |
|---|---|---|
| `2026-10-23-orders-v2-recovery.sql` | 2026-10-23 | 3 جداول + 20 عمود + RLS + triggers |
| `2026-10-23-orders-rls-read.sql` | 2026-10-23 | سياسات قراءة تاريخية؛ mos_select_authenticated أُزيلت لاحقًا من child-boundary hardening، وbranches_select_authenticated لا تخص جدول الإعدادات |
| `2026-10-23-profiles-phone.sql` | 2026-10-23 | profiles.phone (prefill customer) |
| `2026-10-23-business-rating-trigger.sql` | 2026-10-23 | rating_avg + rating_count auto-sync |
| `2026-10-23-drop-empty-tables.sql` | 2026-10-23 | حذف 3 جداول فاضية (business_commissions/live_page_sessions/rate_limits) |

---

## ملاحظة الخصوصية الحالية — 2026-12-09

- سياسة `mos_select_authenticated USING (true)` كانت تاريخيًا لتسهيل حساب توافر الطلب للمستخدم، لكنها توسّع قراءة إعدادات كل الأنشطة للمستخدمين المسجلين.
- تطبيق EAH الحالي يحسب التوافر العام وفحص إرسال الطلب عبر خدمة الخادم فقط. صفحات إعدادات صاحب النشاط والأدمن تستخدم قراءة مرتبطة بصاحب النشاط أو الأدمن من خلال `mos_select_own`.
- تمت إضافة `DROP POLICY IF EXISTS mos_select_authenticated` إلى `docs/migrations/2026-12-02-public-child-qa-boundary.sql`، مع اختبار pgTAP يضمن إزالة القراءة الشاملة وبقاء سياسة المالك/الأدمن.
- هذا الإصلاح ما زال staged في Git فقط؛ لا تغييرات على قاعدة EAH الحية. راجع `docs/operations/LIVE_DATABASE_AUDIT_2026-12-09.md`.

---

## الجداول

### `order_requests` (توسعة 20 عمود)
- Core: `delivery_address`, `payment_method`, `payment_reference`, `secondary_phone`, `attachments`
- Timing: `deadline_at`, `accepted_at`, `delivered_at`, `expected_delivery_at`, `expired_at`
- Feedback: `feedback_due_at`, `feedback_sent_at`, `feedback_reminder_at`, `feedback_reminder_sent_at`, `feedback_rating`, `feedback_text`, `feedback_issue_type`
- Misc: `snoozed_until`

### `merchant_order_settings` (جديد)
- `orders_enabled` (admin-only toggle)
- `deadline_minutes` (5-60, وقت الرد)
- `delivery_eta_minutes` (15-240, وقت التسليم)
- `offline_mode` + `offline_until` (توقف مؤقت)
- `missed_count_today` / `missed_count_week` (recomputed from truth)
- `suspended_until` + `suspension_reason` (10/week → 24h auto)
- `orders_enabled_at` / `orders_disabled_at`

### `order_reactions` (جديد — immutable audit)
- `actor_type` (customer/merchant/system/admin)
- `action` (created/viewed/accepted/rejected/snoozed/expired/delivered/feedback_submitted)
- `metadata` (jsonb)

### `customer_order_stats` (جديد)
- `total_orders`, `successful_orders`, `cancelled_orders`, `no_show_count`
- `total_spent_egp`, `is_vip` (5+ successful)

---

## RLS

| Table | SELECT | INSERT | UPDATE |
|---|---|---|---|
| `order_requests` | customer + owner + admin | **Server-only target:** validated Server Action → `service_role`; browser INSERT revoked | owner + admin |
| `merchant_order_settings` | owner + admin (scoped)؛ service_role لفحص أهلية الطلبات خادميًا | admin | owner (except orders_enabled) + admin |
| `order_reactions` | related (customer/owner/admin) | related | — (immutable) |
| `customer_order_stats` | own + admin | trigger | trigger |

---

## Triggers

1. **`trg_prevent_toggle_orders_enabled`** — يمنع صاحب النشاط من تغيير `orders_enabled`
2. **`trg_customer_stats_insert`** — يحدّث `customer_order_stats.total_orders`
3. **`trg_customer_stats_delivered`** — يحدّث `successful_orders` + `is_vip`
4. **`trg_update_business_rating`** — syncs `businesses.rating_avg/count` عند feedback

---

## Flow

### Customer
1. صفحة النشاط → "اطلب الآن" → modal (text/audio/images + payment)
2. review → confirm → submit
3. auto-open WhatsApp مع ملخص للتواصل
4. `/account/orders` → tracking + ETA
5. بعد `feedback_due_at` (delivered + 1h) → "قيّم الطلب"
6. rating + issue_type + comment → trigger يحدّث business aggregate

### Merchant
1. Push notification (deep-link `?order=X`)
2. `/merchant/orders` → mobile-first cards
3. اقبل → "بيتحضّر" → "في الطريق" → "اتسلّم"
4. عند الانتقال لـ delivered → `feedback_due_at` = now + 1h
5. لو ما ردش خلال deadline → auto-expire (lazy)
6. 10 misses/week → suspend 24h

### Admin
1. `/admin/businesses/[id]` → "تفعيل الاستلام" (ETA + deadline)
2. `/admin/orders` → stats + filters + extend/cancel
3. عند الإيقاف → summary report تلقائي
4. `/admin` dashboard → order flow section

---

## Auto-flow (lazy، بدون cron)

- `autoDeliverDueOrders()` — orders past `expected_delivery_at` → delivered
- `expireStaleOrders()` — orders past `deadline_at` → expired + suspension
- `sendFeedbackReminders()` — +30m بعد feedback_due → reminder واحد
- بيتنادى في: `/admin`, `/admin/orders`, `/merchant/orders`, `/account/orders`

---

## Bugs اتصلحت أثناء المراجعة

1. `accepted_at` missing → avg_response_min always null
2. WhatsApp phone normalization (0/20/+20)
3. Duplicate settings query
4. Admin revalidate paths missing
5. Race conditions → status guards + reaction dedupe
6. `missed_count_week` drift → recomputed from truth
7. Suspension not triggered → auto
8. Expiry notifications missing
9. Feedback gate bypass → server-side check
10. Business rating via trigger (RLS-safe)

---

## Push infra

- `lib/push/server.ts` — web-push
- `lib/push/client.ts` — subscribe
- `/api/push/subscribe` — upsert
- `app/sw.ts` — push event + notification click
- VAPID keys في env

**E2E**: يحتاج customer يعمل subscribe من المتصفح.

---

## Non-goals (deferred)

- Snooze (5 min once/order) — designed, not built
- Canned responses — designed, not built
- WhatsApp Business API — يحتاج Meta verification
- Payment gateway — cash/instapay/wallet فقط
- Multi-item cart — items = نص حر


## Server-only order creation boundary — 22 December 2026

- **Current Production state:** `authenticated` still has **table-level INSERT** on `public.order_requests` (`has_table_privilege` is true). The live `order_requests_customer_insert` policy requires a registered customer bound to `auth.uid()`, but it does not validate the target business's publication/non-QA status, merchant ownership, `accepts_online_orders`, operational settings or rate limits. The catalog did not show separate per-column INSERT grants; the 52-column list in the staged migration is a defensive column-level REVOKE list, not 52 currently granted column privileges. The old nullable-customer issue is fixed; this is a separate remaining database boundary gap.
- **Current source target:** `submitOrder` authenticates with the request session, rejects anonymous users, validates the order payload, applies the fail-closed strict limiter (5 attempts per 15 minutes), verifies the exact published merchant-owned business and order settings, and validates attachment proofs. Only after those checks does it insert through the server-only service client. No other `order_requests` INSERT callsite was found.
- **Database second boundary:** source migration `20261222160000_restrict_order_requests_to_validated_server_writes.sql` revokes table and all current column INSERT grants from `PUBLIC`, `anon` and `authenticated`, preserving service-role INSERT. A `BEFORE INSERT` SECURITY DEFINER trigger locks the business, merchant-role and order-settings rows; rechecks registered identity, published/non-QA business, merchant owner, online-order flag, positive deadline/ETA, offline and suspension windows; and derives the initial order state/deadlines itself.
- **Verification:** `security-boundary-catalog.test.sql` now contains 107 read-only catalog assertions, including 20 for this boundary. Quality Gate [51066942523](https://github.com/NExB7R/EAH/actions/runs/51066942523), CodeQL [51066942432](https://github.com/NExB7R/EAH/actions/runs/51066942432), Invariants [51066942402](https://github.com/NExB7R/EAH/actions/runs/51066942402), Context Map [51066942439](https://github.com/NExB7R/EAH/actions/runs/51066942439) and Full Git History Secret Scan [51066942417](https://github.com/NExB7R/EAH/actions/runs/51066942417) passed on the corrected source. The database companion records NOT RUN; RLS/pgTAP is SKIPPED because isolated QA has no EAH schema. These are static/source checks, not live RLS proof.
- **Important:** this migration is staged in Git and included only in the manual QA DDL chain. It has not been applied to Production or QA. The Production bypass remains open until the migration has been validated on a complete isolated QA baseline and separately approved for application.
