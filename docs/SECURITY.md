# EAH — SECURITY.md

> الحمايات الأمنية + الملاحظات + خطة التحسين. تُقدّم الحالة التشغيلية الحالية على التفاصيل التاريخية عند التعارض.
> آخر مراجعة للحالة التشغيلية: 2026-12-02.

## الحالة الأمنية المؤكدة — 2026-11-20

- آخر Quality Gate مكتمل على الكود/الـworkflow: commit `cd537185b00004b99997d0c746066883fb2bcfad`، run `44818572502`. الـquality job نجح بالكامل؛ أما الـworkflow الإجمالي ففشل عند guard وظيفة RLS بسبب غياب `SUPABASE_DB_URL` لقاعدة QA مستقلة.
- على SHA `cd537185`: TypeScript وESLint وPrettier للملفات المتغيرة وStylelint وWebpack Build وVitest وnpm audit للإنتاج عند high وKnip وjscpd نجحت. Vitest: 37 ملفًا و234 اختبارًا.
- فحص Prettier الشامل ما زال يرصد 170 ملفًا قديمًا. هذا دين تنسيق معلن، ولا يغيّر حقيقة نجاح فحص الملفات المتغيرة. يجب خفضه تدريجيًا حتى الصفر.
- CodeQL run `44818572947` وInvariants run `44818572702` نجحا على `cd537185`.
- RLS/pgTAP لم تُنفّذ: وظيفة `rls-tests` توقفت عند شرط قاعدة الاختبار؛ لم يبدأ Supabase CLI ولم تُطبق migrations ولم يعمل RLS audit. لا تعتبره فشل اختبار RLS.
- لا توجد قاعدة Supabase QA مستقلة تم التحقق من Project Ref الخاص بها واعتمادها. لا تُجرَ أي writes أو migrations أو seeding أو رفع أو تنظيف على الإنتاج.
- Vercel يعيد `Account is blocked` على commits الحديثة؛ هذا حظر حساب خارجي وليس فشل Build. لا تطلب deploy قبل 2026-12-15 وإعادة فحص الحالة.
- GitHub API يعرّف المستودع على أنه Public. وثائق تاريخية كانت تتضمن كلمة مرور اختبار ثابتة ومعرّفات حسابات؛ أزيلت من النسخ الحالية، لكن Git history لم يُنظف. تُعامل كلمات المرور التاريخية على أنها مكشوفة، ويلزم أن يراجع مالك المشروع الحسابات المرتبطة ويدوّر كلمات مرورها أو يعطّلها. لم يتم تغيير أي حساب أو سر في هذه الجلسة.
- المسميات الظاهرة الرسمية: الأدمن والعميل والتاجر فقط. القيم التقنية تظل `super_admin` و`customer` و`merchant`. تم توحيد النصوص في خيارات ومراجعة مالك النشاط ولوحة ربطه وصفحة الثقة وصفحة من نحن؛ تبقى واجهات قديمة أخرى قيد التحديث.
- تم فحص Supabase Advisor وRLS/EXECUTE grants قراءةً فقط بتاريخ 2026-12-02؛ لم يُنفذ اختبار اختراق أو تدقيق أسرار كامل. لا تفسّر هذا الملخص على أنه شهادة أمن شاملة أو إغلاق لكل المخاطر.

### إجراءات لم تُنفذ

- لا يوجد فحص حي جديد لـRLS أو pgTAP، ولم تُطبق أي migration.
- لم يتم تدوير أي كلمة مرور أو API key أو secret.
- لم يُنظف تاريخ Git؛ لا تستخدم force-push أو إعادة كتابة التاريخ دون قرار مستقل وخطة استرداد.
- لم يتم اختبار رحلة E2E أو فحص بصري/أجهزة لهذه الجلسة.

---

## تحديث فحص 2026-12-02 — نتائج مؤكدة وحدود المعالجة

- قاعدة Supabase الوحيدة المتصلة هي الإنتاج. القراءة فقط وجدت 50 نشاطًا منشورًا ببادئة qa-test- و10 عروض منشورة مرتبطة بها. لا توجد سجلات في business_media أو business_reviews أو business_comments أو فروع أو مواقع أو تصنيفات أو كوبونات مرتبطة بهذه الأنشطة وقت الفحص.
- الكود السابق كان يستبعد eah-qa-test-* دون qa-test-*. هذا سمح بمرور سجلات الاختبار إلى بعض استعلامات العرض العام. PR Draft #59 يضيف الحماية للتطبيق وSitemap والاقتراحات والإحصائيات ومساعد AI وعمليات التواصل والطلب.
- سياسات القراءة الحالية سمحت بقراءة سجلات منشورة وموارد فرعية دون التحقق من بادئة النشاط الأب. Migration مقترحة في PR #59 تضيق RLS على الأنشطة والعروض والوسائط ووسائل التواصل والفروع والمواقع والقوائم والتعليقات والتقييمات والتصنيفات والكوبونات والأنشطة والمكافآت المرتبطة بنشاط، وتضيف نفس الحاجز إلى RPC البحث العام. **لم تُطبق migration**.
- فحص Security Advisor المباشر رصد 5 دوال search_path غير مثبت، و14 تحذيرًا حول دوال SECURITY DEFINER متاحة لـanon. تمت مراجعة الدوال التي ظهرت أخطرها: expire_standings() (تغيّر حالة المستخدمين) وcheck_trigger_status(text,text) (تقرأ metadata) ودوال trigger. PR #59 يجهز تضييق الصلاحيات وتثبيت search_path؛ لا تعديل على الإنتاج.
- expire_standings() لم يظهر لها cron job في قاعدة البيانات، وwrapper التطبيق runStandingsExpiry() لم يكن له مستهلك. أزيل wrapper غير المستخدم من الفرع، واقتراح migration يقصر تنفيذ RPC على service_role.
- جودة التطبيق على SHA 1a610ab01a65f5cbe37e20d441beb8abcfd8cda8: Quality Gate وCodeQL وInvariants نجحت. RLS job تخطى التنفيذ على PR؛ لذلك لا توجد نتيجة pgTAP/RLS مثبتة. الملفات SQL الأحدث أضيفت بعد هذا SHA ولا تزال تحتاج اختبار QA منفصل.
- لا تُفسر نجاح جودة التطبيق على أنه اعتماد أمني كامل. ما زالت هناك تحذيرات لدوال عامة أخرى يلزم مراجعتها كل واحدة على حدة، ولم يُجرَ اختبار اختراق شامل أو فحص بصري/E2E.
- لا كتابة أو حذف أو migration أو seed أو تنظيف في Supabase الإنتاجي. لا نشر Vercel قبل 2026-12-15 وإعادة التحقق.

## 1. الحمايات الحالية ✅

### 1.1 Database (Supabase)

| الحماية | الحالة |
|---------|--------|
| Row Level Security (RLS) | ✅ 100% على كل الجداول |
| Service Role Key | ✅ Server-only |
| SQL Injection | ✅ Prevention (parameterized) |
| Password hashing | ✅ Supabase Auth (bcrypt) |
| Session management | ✅ Supabase |
| Rate limiting (DB) | ⚠️ جزئي (rate_limits table) |

**DB Triggers:**

| # | الحماية | الدالة |
|---|---------|--------|
| 1 | منع تقييم النفس | prevent_self_review |
| 2 | منع طلب النفس | prevent_self_order |
| 3 | كشف Velocity (10+/ساعة) | detect_review_velocity |
| 4 | Audit log للتقييمات | log_review_changes |

**Indexes + Constraints:**

| # | الحماية |
|---|---------|
| 5 | Unique follow/favorite |
| 6 | CHECK على كل enum |
| 7 | CHECK على ranges (impact, wanted) |

### 1.2 Application (Next.js)

| الحماية | الحالة |
|---------|--------|
| CSP | ✅ `next.config.ts` |
| X-Frame-Options | ✅ DENY |
| X-Content-Type-Options | ✅ nosniff |
| Referrer-Policy | ✅ strict-origin-when-cross-origin |
| Permissions-Policy | ✅ camera=(), mic=(self), geo=(self) |
| HSTS | ✅ max-age=63072000; includeSubDomains |
| CSRF | ✅ Next.js Server Actions |
| Input validation | ✅ Zod schemas |
| Route protection | ✅ `proxy.ts` |
| gitleaks | ✅ pre-commit |
| npm audit | ✅ zero high |

### 1.3 Secrets

| الحماية | الحالة |
|---------|--------|
| `.env.local` | ✅ في `.gitignore` |
| Service Role Key | ✅ Server-only |
| Cloudinary keys | ✅ Server-only |
| VAPID keys | ✅ Server-only (private) |

---

## 2. الحمايات المطبقة فعلياً

### 2.1 CSP (next.config.ts)

default-src 'self'
script-src 'self' 'unsafe-inline'
style-src 'self' 'unsafe-inline'
img-src 'self' data: blob: cloudinary + supabase
connect-src 'self' supabase + cloudinary
font-src 'self' data:
frame-ancestors 'none'
base-uri 'self'
form-action 'self'
object-src 'none'
upgrade-insecure-requests

### 2.2 RLS (Supabase)

- Public read: businesses, business_media, reviews, offers
- Owner read/write: حسب owner_profile_id
- Self read/write: profiles, favorites, follows, orders
- Admin full: عبر is_admin()
- أي RPC من نوع `SECURITY DEFINER` يستقبل معرّف مستخدم لازم يفرض تطابقه مع `auth.uid()`، مع استثناء واضح للأدمن أو `service_role` الموثوق فقط.
- `can_interact(uuid)` يسمح للعميل/التاجر بفحص حسابه فقط. فحص حساب آخر يتم من مسار سيرفر محمي باستخدام `service_role`.

### 2.3 Zod Validation

- كل input → Zod schema
- Server-side فقط
- رسائل خطأ عربية

### 2.4 Route Protection (proxy.ts)

- /account/* → login required
- /merchant/* → login required (ما عدا /merchant/apply)
- /admin/* → super_admin
- /notifications/* → login required


---

## 3. الثغرات المحتملة (من منظور مهاجم)

### 3.1 من ناحية المستخدم/الزائر

| الثغرة | الاستغلال | الحل الحالي | الحل المستقبلي |
|--------|-----------|-------------|-----------------|
| حسابات متعددة | حسابات بأرقام مختلفة | Supabase Auth | Turnstile + Fingerprint |
| Review Bombing | حشد لتقييم سلبي | DB Trigger ✅ | - |
| تضخيم الأثر | تعليقات قصيرة متكررة | Log Scale ✅ | Rate Limit |
| صور مسروقة | صور من الإنترنت | - | Reverse Image Search |

### 3.2 من ناحية صاحب النشاط

| الثغرة | الاستغلال | الحل الحالي |
|--------|-----------|-------------|
| تقييم النفس | حساب عميل ويقيّم | DB Trigger ✅ |
| طلبات وهمية | طلبات لنفسه | DB Trigger ✅ |
| ردود متطابقة | رد متكرر | Rate Limit (بعدين) |

### 3.3 من ناحية النظام

| الثغرة | الاستغلال | الحل الحالي |
|--------|-----------|-------------|
| انتحال | رقم قديم | سياسة 30 يوم (بعدين) |
| تجاوز RLS | ثغرة | RLS Audit (بعدين) |
| SQL Injection | حقن | Zod + Parameterized ✅ |
| DDoS | هجوم | Cloudflare (بعدين) |
| Brute Force | محاولات دخول | Auth Rate Limits (بعدين) |
| Rate Limit عام | 1000 req/s | Upstash (بعدين) |


---

## 4. خطة التحسين

### 4.1 المرحلة 1: حمايات حرجة (مجانية) — قبل الإطلاق

| # | الحماية | الأداة | الوقت |
|---|---------|--------|-------|
| 1 | Turnstile على التسجيل | Cloudflare Turnstile | 20 دقيقة |
| 2 | Auth Rate Limits | Supabase Dashboard | 5 دقايق |
| 3 | API Rate Limiting | Upstash Redis | 30 دقيقة |
| 4 | RLS Audit | supabase-rls-linter | 15 دقيقة |

**تفاصيل:**

**1. Cloudflare Turnstile:**
- حماية من البوتات
- 88% من تطبيقات Supabase فيها RLS misconfigured
- الخطوات: حساب Cloudflare → Turnstile → Add Site → Site Key + Secret
- npm install @marsidev/react-turnstile
- الـ widget في auth-form.tsx + التحقق في actions.ts

**2. Supabase Auth Rate Limits:**
- Dashboard → Authentication → Rate Limits
- Sign-up/Sign-in: 5 / 15 دقيقة
- Password reset: 3 / ساعة
- Token refresh: 60 / ساعة

**3. Upstash Rate Limiting:**
- Vercel serverless مفيش shared state → Redis خارجي
- الحدود المجانية: 10K commands/day + 256MB
- npm install @upstash/ratelimit @upstash/redis
- lib/rate-limit.ts + الـ limiter في proxy.ts

**4. RLS Audit:**
- npx supabase-rls-linter
- RLS001 (missing RLS) = CRITICAL
- RLS002 (USING true) = CRITICAL
- SECURITY DEFINER بدون search_path = HIGH

### 4.2 المرحلة 2: حمايات متوسطة — قبل الإطلاق الرسمي

| # | الحماية | الأداة | الوقت |
|---|---------|--------|-------|
| 5 | Device Fingerprinting | FingerprintJS OSS | ساعة |
| 6 | Audit Logs شاملة | Triggers إضافية | ساعة |
| 7 | Open Redirect Protection | Next.js config | 15 دقيقة |

**تفاصيل:**

**5. Device Fingerprinting:**
- منع الحسابات المتعددة
- FingerprintJS (open source)
- useFingerprint() hook
- تخزين الـ fingerprint في profiles
- لو 3+ حسابات من نفس الجهاز → flag

**6. Audit Logs شاملة:**
- كل عملية إدارية + تعديل بيانات حساسة
- Trigger على: businesses, profiles, subscriptions

**7. Open Redirect Protection:**
- منع تحويلات ضارة
- التحقق من next parameter في الـ redirects

### 4.3 المرحلة 3: حمايات متقدمة — بعد Vercel Pro

| # | الحماية | الأداة | السبب |
|---|---------|--------|-------|
| 8 | Reverse Image Search | Google Vision API | مكلف بعد free tier |
| 9 | WAF متقدم | Cloudflare Pro | مدفوع |
| 10 | Penetration Testing | شركة متخصصة | مكلف |
| 11 | ShieldLabs / Sift | كشف احتيال متقدم | 99$/شهر |
| 12 | 2FA | TOTP | مش حرج دلوقتي |


---

## 5. القواعد الإجبارية

### ممنوع

- secrets في Git
- Service Role Key على client
- RLS متعطّل
- HTML غير موثوق (بدون sanitize)
- بيانات شخصية بدون تشفير
- أي تعديل DB بدون migration
- eval() أو Function()
- raw SQL queries
- trust على client input

### إجباري

- كل حماية حرجة في DB
- Zod على كل input
- RLS على كل جدول
- Audit log للعمليات الحساسة
- Rate limit لكل endpoint
- Server Actions (CSRF protected)
- Service Role على server only
- HTTPS إجباري

---

## 6. الاستجابة للحوادث

### 6.1 Secret اتكشف

1. غيّره فوراً (Supabase / Cloudinary / Vercel)
2. امسح من Git history
3. بلّغ
4. راجع كل الـ secrets

### 6.2 Production data اتمسحت

1. ما تعدّلش أي حاجة
2. افحص Supabase backups
3. بلّغ
4. استنى تعليمات

### 6.3 الموقع وقع

1. افحص Vercel logs
2. افحص Supabase status
3. بلّغ بالتشخيص
4. استنى تعليمات

---

## 7. الأدوات

| الأداة | المجال | التكلفة |
|--------|--------|---------|
| Supabase RLS | DB | مجاني |
| DB Triggers | DB | مجاني |
| Zod | Validation | مجاني |
| gitleaks | Secrets | مجاني |
| npm audit | Dependencies | مجاني |
| Cloudflare Turnstile | Anti-Bot | مجاني |
| Upstash Redis | Rate Limit | مجاني (10K/day) |
| FingerprintJS | Device ID | مجاني (OSS) |
| Google Vision | Images | مجاني (1K/month) |
| Cloudflare WAF | DDoS | مجاني (basic) |

---

## 8. Known Dev-Only Vulnerabilities (مقبولة)

### braces — Stack exhaustion DoS
- **CVE:** GHSA-vfj7-8cjw-p6xm
- **الخطورة:** High (لكن dev-only)
- **المصدر:** `eslint-config-next` → `@next/eslint-plugin-next` → `fast-glob` → `micromatch` → `braces`
- **التأثير:** ❌ صفر في production — المكتبة بتُستخدم فقط في eslint (dev tools)
- **الحل:** انتظار تحديث من Next.js (مش عندنا)
- **القرار:** مقبول مؤقتاً — مش بيأثر على الإنتاج
- **التاريخ:** 2026-10-05

**ملاحظة:** أي ثغرة جديدة → تُراجع أسبوعياً. لو الـ production affected → إصلاح فوري.

---

## 8. المراجع

- AI_CONTRACT.md — القواعد
- ARCHITECTURE.md §15 — Security
- SACRED.md §11 — ممنوعات الأمان
- QUALITY.md — نظام الجودة
- LESSONS.md — التجارب

---

آخر تحديث: 2026-10-03
