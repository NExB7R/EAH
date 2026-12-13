
# EAH — DATABASE_RULES.md

> قواعد قاعدة البيانات، وتُقرأ مع DATABASE_MIGRATION_LEDGER.md.
> Last reviewed: 14 December 2026. The SQL history is split across two paths; the fresh-project baseline is not yet reconciled.

---

## 1. القاعدة الصفرية

- Supabase الحالي = يفضل زي ما هو.
- أي تعديل = migration جديدة.
- ممنوع تعديل DB مباشرة.
- ممنوع تشغيل SQL بدون فحص.

---

## 2. بنية الجداول

### 2.1 Primary Key

- كل جدول → uuid PK.
- ممنوع integer PK.
- ممنوع composite PK (إلا للحالات الخاصة).

### 2.2 Foreign Keys

- كل FK → REFERENCES مع ON DELETE.
- ON DELETE CASCADE للبيانات المرتبطة.
- ON DELETE SET NULL للبيانات المستقلة.

### 2.3 Timestamps

- كل جدول → created_at + updated_at.
- timestamptz (مش timestamp).
- DEFAULT now().

### 2.4 Naming

- snake_case للأعمدة والجداول.
- plural للجداول (profiles, businesses).
- _id للـ foreign keys.
- _at للـ timestamps.
- _count للـ counters.

---

## 3. الأعمدة

### 3.1 Types

- uuid للـ IDs.
- text للنصوص.
- integer للأرقام.
- boolean للحالات.
- timestamptz للتواريخ.
- jsonb للبيانات المرنة.

### 3.2 Nullable

- is_nullable = YES للأعمدة الاختيارية.
- is_nullable = NO للأعمدة الإجبارية.
- DEFAULT للقيم الافتراضية.

### 3.3 Indexes

- كل FK → index.
- كل عمود في WHERE → index.
- كل عمود في ORDER BY → index.
- Composite index للأعمدة المتكررة مع بعض.

---

## 4. RLS (Row Level Security)

### 4.1 القاعدة

- RLS على كل جدول.
- ممنوع تعطيل RLS.
- Policies واضحة + مختبرة.

### 4.2 Policy Types

- SELECT: public أو self أو admin.
- INSERT: self أو admin.
- UPDATE: owner أو admin.
- DELETE: owner أو admin.

### 4.3 is_admin()

- function SECURITY DEFINER.
- بتشيك على user_roles.role = 'super_admin'.
- تستخدم في كل policies الأدمن.

---

## 5. Functions

### 5.1 Naming

- verb_noun: get_user_points, award_daily_login.
- is_x: is_admin, is_business_owner.
- check_x: check_rate_limit.

### 5.2 Security

- SECURITY DEFINER للحساسة.
- SET search_path = public.
- Grants صح.

### 5.3 Testing

- اختبر كل function قبل الـ production.
- استخدم staging أول.
- بعدها production.

---

## 6. Migrations

### 6.1 Structure

- ملف SQL واحد لكل migration.
- استخدم timestamp فريدًا واسمًا يشرح الهدف والتغيير.
- أضف comment يشرح الغرض والمخاطر والتبعيات.

### 6.2 Rules

- لا تستخدم IF NOT EXISTS أو DROP POLICY IF EXISTS آليًا لمجرد إسكات الخطأ؛ افحص الحالة الفعلية واجعل migration تكشف schema drift بدل إخفائه.
- ممنوع تعديل أو إعادة تسمية أو نقل migration سبق اعتمادها أو تطبيقها.
- migration جديدة لكل تعديل، مع تحليل Dependencies وRLS/GRANTS/SECURITY DEFINER وRollback.
- لا تفترض أن docs/migrations/ وweb/supabase/migrations/ سلسلة واحدة قابلة للتطبيق تلقائيًا؛ اتبع DATABASE_MIGRATION_LEDGER.md.

### 6.3 Testing

- اختبر على مشروع Supabase QA مستقل مع Backup خاص به.
- تحقق من Project Ref والـURL والمفاتيح قبل DDL/DML؛ مشروع EAH الأساسي ممنوع كهدف QA.
- أثبت ترتيب migration history على QA، واختبر anon/authenticated/service_role وpgTAP.
- Backup قبل أي تغيير معتمد، وخطة Restore/Rollback قابلة للاختبار.
- إذا كان QA المستقل غير متاح، الحالة BLOCKED — INFRA؛ لا تطبق على EAH لتعويض غيابه.

---

## 7. Performance

### 7.1 Indexes

- EXPLAIN ANALYZE للـ queries البطيئة.
- أضف indexes حسب الحاجة.
- ممنوع over-indexing.

### 7.2 Queries

- SELECT الأعمدة المطلوبة بس.
- LIMIT دايماً.
- WHERE على indexed columns.
- ممنوع SELECT * في production.

### 7.3 Caching

- unstable_cache للـ public reads.
- revalidate حسب الحاجة.
- tags للـ invalidation.

---

## 8. Security

### 8.1 Service Role

- Server only.
- ممنوع على client.
- bypass RLS — استخدم بحذر.

### 8.2 Secrets

- .env.local — ممنوع في Git.
- Service Role Key — server only.
- ممنوع NEXT_PUBLIC_ لحاجة حساسة.

### 8.3 Audit

- كل عملية إدارية → audit_logs.
- ممنوع حذف audit logs.
- retention policy واضحة.

---

## 9. Backups

### 9.1 Supabase

- PITR مفعّل (Pro plan).
- Daily backups.
- Manual backups قبل migrations كبيرة.

### 9.2 Testing

- اختبر restore process.
- تأكد من البيانات.
- سجّل العملية.

---

## 10. الخلاصة

القاعدة الذهبية:
- ممنوع تعديل بدون migration.
- ممنوع migration بدون backup.
- ممنوع RLS بدون اختبار.
- ممنوع Service Role على client.

الهدف: قاعدة بيانات نظيفة + آمنة + سريعة.

---

آخر مراجعة للقواعد التشغيلية: 2026-12-14
