# EAH — إدارة المفاتيح والأسرار

> **الحالة:** Pre-Launch. كل القيم الحقيقية تبقى خارج Git. ملف `web/.env.example` يحوي أسماء المتغيرات وقيمًا توضيحية فقط.

## 1. تصنيف المتغيرات

### مفاتيح عامة — يمكن أن تصل إلى المتصفح
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` — هذا هو الاسم الذي تستخدمه حاليًا عملاء Supabase في التطبيق. لا تعتمد على `NEXT_PUBLIC_SUPABASE_ANON_KEY` وحده.
- `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME`
- `NEXT_PUBLIC_TURNSTILE_SITE_KEY`
- `NEXT_PUBLIC_VAPID_PUBLIC_KEY`
- `NEXT_PUBLIC_SITE_URL`

وجود بادئة `NEXT_PUBLIC_` يعني أن القيمة قد تُضمّن في JavaScript/HTML وتصبح قابلة للرؤية؛ لا تستخدمها لأي سر أو رمز وصول.

### أسرار الخادم فقط
- `SUPABASE_SERVICE_ROLE_KEY` — يتجاوز RLS؛ أعلى حساسية، لا يستخدم في Client Components أو المتصفح.
- `CLOUDINARY_API_KEY` و`CLOUDINARY_API_SECRET`.
- `UPSTASH_REDIS_REST_TOKEN`.
- `TURNSTILE_SECRET_KEY`.
- `VAPID_PRIVATE_KEY`.
- `GROQ_API_KEY`, `GEMINI_API_KEY`, `OPENROUTER_API_KEY`, `CEREBRAS_API_KEY` عند تفعيل مزود AI المعني.
- `EAH_VISITOR_SALT` و`CRON_SECRET` عند استخدام المسارات التي تعتمد عليهما.

### إعدادات/قيم تشغيل غير سرية
- `UPSTASH_REDIS_REST_URL` و`CLOUDINARY_CLOUD_NAME`.
- `OPENROUTER_MODEL` و`VAPID_SUBJECT`.
- `NODE_VERSION` و`NEXT_TELEMETRY_DISABLED` يضبطهما Netlify في إعداد البناء.

## 2. أماكن التخزين

- **محليًا:** `web/.env.local` فقط؛ الملف مستثنى من Git.
- **Netlify QA:** عبر Manage → Keys and secrets، مع تقييد القيم بفرع `main` في سياق `branch-deploy` فقط. لا تضع مفاتيح QA في Production أو Deploy Previews، ولا تستخدم بيانات EAH الأساسية لأغراض QA.
- **Vercel (إعادة تحقق 21 ديسمبر 2026، دون فك تشفير):** `SUPABASE_SERVICE_ROLE_KEY` يستهدف Production فقط. Preview يحتوي URL ومفتاح Supabase العام لمشروع QA ومرجع السماح `EAH_QA_ALLOWED_PROJECT_REF`، لكنه لا يحتوي Service Role key. لا تنسخ مفتاح Production إلى Preview أو Development؛ أضف مفتاح QA مستقلًا إلى Preview فقط بعد تجهيز قاعدة QA والنسخ الاحتياطي والموافقة.
- **Git:** `web/.env.example` للأسماء والقيم الوهمية فقط. يمنع وضع أسرار حقيقية في أي ملف committed.

## 3. متغيرات QA والاختبارات الموقوفة

قرار المالك بتاريخ 2026-12-19 أوقف كل مسارات إنشاء الحسابات والبيانات الوهمية والتنظيف واختبارات E2E المعتمدة عليها. لذلك لم تعد المتغيرات التالية مدعومة أو مسموحًا بتفعيلها: `EAH_ALLOW_QA_ACCOUNT_SEED`, `EAH_QA_ALLOW_FIXTURE_CLEANUP`, `EAH_E2E_BATCH_CODE`, `EAH_E2E_ADMIN_PHONE`, `EAH_E2E_ADMIN_PASSWORD`, `PLAYWRIGHT_BASE_URL` مع مسارات E2E القديمة، و`DEMO_BYPASS_QA_FILTER` لتشغيل Fixtures.

أزيلت أوامر `qa:seed:accounts` و`qa:fixtures` و`test:e2e` و`test:e2e:ui` من `package.json`. ملفات Seeder وCleanup ترفض التنفيذ، وإعداد Playwright الكامل يتوقف عمدًا. لا تضف هذه المتغيرات إلى `.env.local` أو GitHub/Vercel/Netlify، ولا تعِد إنشاء تلك الأوامر.

`SUPABASE_DB_URL` وبيانات اتصال مشروع QA ليست إعدادات تشغيل يومية؛ لا تُجهّز إلا لعملية Backup/Restore أو تحقق إداري محدد بعد موافقة منفصلة وخطة موثقة. لا توجد عملية Backup/Restore مكتملة لقاعدة QA حاليًا، ولا يُسمح باستعمال قاعدة EAH الأساسية كهدف اختبار.

## 4. قواعد أمنية ملزمة

1. لا تضع أي سر تحت اسم يبدأ بـ`NEXT_PUBLIC_`.
2. اعتبر Service Role مفتاحًا ذا صلاحية كاملة؛ خزّنه Server-only، وضيّق سياق إتاحته إلى فرع QA عند الحاجة.
3. مفاتيح Supabase العامة لا تكون آمنة إلا مع سياسات RLS صحيحة؛ لا تعتبر وجود المفتاح العام بديلًا عن مراجعة RLS/RPC.
4. لا تنسخ قيمة سرية من Vercel إلى Netlify عبر Git أو الشات. أدخلها يدويًا في مدير أسرار Netlify بعد التحقق من المصدر والصلاحية.
5. مفاتيح Turnstile يجب أن تتوافق كزوج Site Key/Secret Key مع hostname الخاص بالمعاينة. المفتاح العام ليس سرًا، لكن يجب أن يكون مفوضًا للنطاق الصحيح.
6. لا تفعّل مزود AI أو Push أو الرفع إذا كانت مفاتيحه غير جاهزة؛ أبقِ الميزة غير مفعّلة بدل قيم تجريبية أو أسرار غير موثقة.
7. إذا ثبت تسريب مفتاح، أوقف استخدامه ودوّره لدى المزود بعد مراجعة الاعتماديات، ثم حدّث البيئات المصرح بها. لا تطبع القيمة أثناء الفحص.

## 5. ما بعد الإطلاق

بعد موافقة المالك على الإطلاق فقط:
- وضع خطة تدوير دورية للمفاتيح الحساسة.
- فصل مفاتيح QA عن Production عند توفر بيئة وبيانات مستقلة.
- مراجعة التنبيهات وسجلات استخدام المفاتيح.
- توثيق مالك كل مفتاح، الغرض منه، وسياق النشر المسموح.

## Remote encrypted backup secrets — 2026-12-06

The manual GitHub Actions workflow uses a dedicated GitHub Environment named `eah-prelaunch-backup`, restricted to `main`, with only these environment secrets:

- `SUPABASE_DB_URL`: the EAH Session Pooler PostgreSQL URI on port 5432. Never print, commit, or share it.
- `EAH_BACKUP_AGE_RECIPIENT`: the public age encryption recipient. This is not a private key, but keep its use scoped to the backup environment.

The corresponding age **private identity** must remain under the owner's control and must never be stored in GitHub, Actions secrets, the repository, or artifacts. The workflow is manual-only, uploads ciphertext/checksum only, and does not perform database writes. Since the repository is public, never upload plaintext SQL or an unencrypted archive as an Actions artifact.

## Full Git history secret scan — 19 December 2026

A full-history Gitleaks workflow is now part of the repository. It checks out all refs with `fetch-depth: 0`, downloads a pinned Gitleaks 8.30.1 release, verifies its SHA-256 checksum, scans all reachable commits with redaction, and does not upload or retain a SARIF artifact.

Latest verified full-history scan on 21 December 2026 [run 50808005347](https://github.com/NExB7R/EAH/actions/runs/50808005347): **4,991 commits / 14.06 MB; no leaks found**. The `.gitleaksignore` contains four exact commit/file/rule/line fingerprints for historical 2FA test fixtures and three exact false-positive fingerprints for Git commit identifiers in Markdown hand-off records. The regression test enforces all seven exact entries and forbids wildcards or broad rule exclusions. The three documentation matches are Git object IDs, not credentials.

This scan result does not replace the requirement to keep the workflow enabled or to rotate any independently confirmed exposed credential. Repository visibility remains Public and still needs owner review.
