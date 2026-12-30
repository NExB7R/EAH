# Current release status — 30 December 2026 (Cairo)

**PUBLIC MARKETING LAUNCH: NO-GO.** Production and QA each retain an Auth account/profile/role record. A 30 December aggregate-only recheck found 0 business, branch, location, offer, order-request, chat, message and review rows in both projects. Preserve every existing record; the checks did not identify the account or establish whether it is an owner/test account. This checklist does not authorize cleanup, migrations, database writes, deployment, or deletion.

## Verified remote branch state

- develop: 4d581da75279d1f7b07e12cfe52b10e42d4216b7 (QA integration).
- main: ed47039ed19b940731df2715673eb4a89469d111 (stable Preview source only).
- production-release: f92a5b50b627660ef4036adff4fec152583530bc (intended Production source).
- All three long-lived branches are unprotected; no repository Rulesets were found. See [issue #102](https://github.com/NExB7R/EAH/issues/102).
- Remote compare: develop is 47 ahead / 7 behind main; main is 7 ahead / 0 behind production-release. Do not promote automatically.
- Five source checks passed on exact current develop SHA 4d581da: Quality Gate [52212446220](https://github.com/NExB7R/EAH/actions/runs/52212446220), CodeQL [52212446122](https://github.com/NExB7R/EAH/actions/runs/52212446122), Public UI Smoke [52212446204](https://github.com/NExB7R/EAH/actions/runs/52212446204), Secret Scan [52212446086](https://github.com/NExB7R/EAH/actions/runs/52212446086), Invariants [52212446132](https://github.com/NExB7R/EAH/actions/runs/52212446132). These do not include QA restore, RLS/pgTAP or load testing.

## Current P0 database and security gates

- **Fresh parent-business recheck (30 Dec, aggregate/catalog only):** `public.businesses` has 0 rows. The live `businesses_public_select` policy now matches the intended `TO anon` shape and excludes `demo-%`, `qa-test-%` and `eah-qa-test-%`; table-level SELECT is false for both browser roles, while column-level SELECT remains on 41 anon and 57 authenticated columns. The matching source migration `20261211120000` is still absent from the Production migration ledger, so this is an observed live-policy state, not proven migration lineage. Keep [issue #128](https://github.com/NExB7R/EAH/issues/128) open until source, grants and ledger are reconciled. No row values were read.
- Production migration inventory currently returns 114 applied entries through `20261227022707`; ten relevant timestamped source migrations remain unrecorded, including `20261211120000` (businesses) and `20261211121000` (branch/location boundary). The live policy state and migration ledger therefore require reconciliation. Review every missing source migration on restored isolated QA first; no Production SQL/migration is authorized.
- Production advisors currently report 5 anon and 43 authenticated SECURITY DEFINER execution warnings, 114 multiple-permissive-policy warnings, and leaked-password protection disabled. A fresh catalog sweep still finds anon MAINTAIN on 75 public tables and authenticated MAINTAIN on 77; both roles retain TRUNCATE and TRIGGER on 8 tables each. These are least-privilege blockers tracked in [issue #162](https://github.com/NExB7R/EAH/issues/162); do not apply blanket revokes.
- **P1 child-resource boundary:** Production `branches_public_read` is still `TO public` and checks only active branch + published parent; `bl_read_public` checks only published parent. Neither applies `private.is_public_non_qa_business`. Browser roles have column-level SELECT on 13 branch columns and 7 location columns (no table-wide SELECT); current branch/location row counts are 0. Source migration `20261211121000` is absent from the ledger. Do not onboard/publish a real activity until this boundary is validated on restored QA and the exact Production change has a separate approval.
- QA qtuiklyvlboazwcgyvoz is ACTIVE_HEALTHY on PostgreSQL 17.12 and contains application tables, but its migration ledger is empty; manifest is NOT_READY, remote PostgreSQL 17 restore is NOT_VERIFIED, and ACL review is incomplete. A fresh aggregate-only count found 1 Auth user/profile/role row and 0 core business/order/chat rows; no identity was read. Do not run QA DDL/migrations/RLS/pgTAP or fixture setup until restore and canonical baseline are verified. See [issues #124](https://github.com/NExB7R/EAH/issues/124) and [#158](https://github.com/NExB7R/EAH/issues/158).

## Hosting and capacity gates

- Vercel team is on Hobby; project metadata reports live=false, SSO enabled and Git deployments locked in web/vercel.json. Latest READY deployment is a feature Preview; no production-release deployment was returned. Current serving/routing was not independently verified.
- Vercel Terms (updated 19 Oct 2026) restrict Hobby to personal/non-commercial use. They also permit Model Training on Your Content for Hobby and trial Pro accounts by default unless the team opts out in settings; no opt-out state was checked. EAH public/commercial use and uploading owner/business content therefore require a separate terms/privacy decision and written provider permission for this exact use or an owner-approved eligible plan. No upgrade, billing, opt-out setting or deployment action is authorized. [Terms](https://vercel.com/legal/terms)
- Supabase organization is Free; leaked-password protection is Pro+ according to [Supabase documentation](https://supabase.com/docs/guides/auth/password-security). No plan or Auth setting changed.
- No capacity or concurrency claim is established. Vercel's [Production Checklist](https://vercel.com/docs/production-checklist) says load testing is permitted only on Enterprise with prior authorization. Never stress Production or Preview; use a separately approved isolated plan only after provider authorization.
- Private direct media uploads remain open under [issue #129](https://github.com/NExB7R/EAH/issues/129). No secrets were decrypted; Preview credential provenance is not verified merely because an environment variable name exists.

## Current release disposition

- **NO-GO** until the Production branch/location exposure boundary and migration drift, browser-role ACL/SECURITY DEFINER findings, QA restore/baseline/RLS, commercial hosting eligibility, private uploads, role journeys, recovery and monitoring gates are proven closed.
- A weighted readiness percentage and the current verify-launch API output are diagnostic aids, not a substitute for all release gates. Read the actual returned check count; do not hard-code “16/16”.
- Do not treat the first real activity, marketing content or social announcement as a test fixture. Add genuine activities with owner consent through the approved admin flow only after GO approval.

---

# EAH — قائمة اعتماد الإطلاق

**آخر مراجعة:** 30-12-2026  
**الحالة:** `NOT READY — P0 BLOCKERS OPEN`  
**مرجع الحالة التفصيلي:** [SESSION_STATE.md](./SESSION_STATE.md)

> هذه القائمة لا تعتبر الميزة مكتملة لمجرد وجود صفحة أو migration. كل علامة إكمال تحتاج SHA ونتيجة اختبار أو سجل موثق. فحوص RLS/pgTAP وQA التي تظهر `SKIPPED` أو `NOT RUN` ليست `PASS`.

## موردون والمقاطعة — بوابة قبل الإطلاق

هذه القائمة تتبع الحالة الموثقة في [PALESTINE_POLICY.md](./PALESTINE_POLICY.md) و[PALESTINE_MIGRATION_PLAN.md](./PALESTINE_MIGRATION_PLAN.md). **لا تعتبر هذه البوابة إذنًا بحذف أي تكامل قائم أو تعطيله.** هدف خطة الهجرة هو توعية المطورين بما يمكن استبداله مستقبلًا، وبأي بديل، وبشروط القبول قبل اتخاذ قرار من المالك.

- [ ] مراجعة الموردين والعقود والمعالِجين الفرعيين ومواقع البيانات قبل الإطلاق أو أي تجديد/إنفاق جديد.
- [ ] **الإبقاء على تكاملات الذكاء الاصطناعي الحالية في الكود:** Groq وGemini وOpenRouter وCerebras. لا تحذف أو تعطل أي مزود أو مفتاح بناءً على قائمة الإطلاق وحدها. الجرد project-level بتاريخ 2026-12-05 وجد `OPENROUTER_API_KEY` في البيئات الثلاث، ولم يجد `OPENROUTER_MODEL` أو مفاتيح Gemini/Groq/Cerebras المباشرة؛ لا يشمل ذلك متغيرات الفريق أو الملفات المحلية. القيم السرية لم تُقرأ.
- [ ] قبل إعلان المساعد جاهزًا للإطلاق، اختبر على بيئة آمنة أي مسار مزود مفعل ومفتاحه متاح، وتحقق من استجابة المساعد والأدوات والـfallback والمهل. أي انتقال إلى مزود آخر أو نموذج ذاتي الاستضافة يحتاج قرارًا منفصلًا واختبارات قبول وموافقة المالك؛ لا تنفذ انتقالًا الآن من هذه القائمة.
- [ ] **عدم إزالة Google Maps أو Google Authenticator أو Chrome Web Push/FCM:** حقل `map_url` الاختياري وروابطه القديمة محفوظة، وOSM يعمل كمكمل؛ Google Authenticator مجرد تطبيق TOTP متوافق لا يستخدم Google API؛ وسلوك Web Push الحالي يقبل endpoints المتصفحات بما فيها Chrome/FCM. راجع خطة الهجرة لأي قرار مستقبلي، ولا تغيّر السلوك دون موافقة واختبار.
- [ ] ترحيل الصور والروابط من Cloudinary إلى بنية بديلة بعد تدقيق الملكية والمضيف والتخزين والرفع والتحويل والحذف والنسخ الاحتياطي؛ يستمر التكامل الحالي إلى أن ينجح الترحيل ويُعتمد، ولا تغلق الحساب أو تحذف الروابط القديمة قبل التحقق والتراجع.
- [ ] قرار المالك بشأن رخصة EAH؛ المستودع عام لكن لا توجد رخصة معلنة حاليًا. لا تنشر LICENSE أو تسمح بإعادة استخدام الكود قبل حسم حقوقك.
- [ ] قرار موثق بخصوص انتقال GitHub/Microsoft؛ لا تنقل المستودع أو CI قبل حسم الرخصة واختبار workflows والنسخ الاحتياطي والتراجع.
- [ ] اختبار تشغيل Next.js خارج Vercel وقرار استضافة موثق قبل تغيير أي نشر قائم. حالة Vercel الحالية يجب أن تُراجع منفصلة؛ لا تفترض أن فشل الحساب يعني أن المشروع نُشر.
- [ ] مراجعة Supabase وCloudflare وUpstash وGroq وCerebras وOpen-Meteo وOpenStreetMap/OSMF/Tile CDN والملكية والكيانات القانونية ومناطق البيانات والمعالجين الفرعيين.
- [ ] تحديثات آمنة للتبعيات الانتقالية بعد تحديد الآباء: cross-spawn (critical)، ws (high)، و@typescript-eslint/* وfast-uri وminimatch وvite (moderate). اختبر كل تحديث ولا تستخدم `npm audit fix` عشوائيًا.

- [ ] لا يجوز إعلان EAH «مقاطعة بالكامل» قبل إغلاق البنود الحرجة وتدقيق الفوترة والبيئات الفعلية.

## P0 — موانع الإطلاق

### 1. الكود وCI
- [x] Quality Gate ناجح على SHA `ad1808aa0646f325404994a7be9cc645e6aa66ea` (TypeScript, ESLint, Prettier changed files, Stylelint, Webpack Build, Vitest: 51 ملفات / 329 اختبارًا، production audit, Knip, jscpd) — [run 47513450859](https://github.com/NExB7R/EAH/actions/runs/47513450859).
- [x] CodeQL وInvariants وContext Map ناجحة على SHA نفسه — [CodeQL](https://github.com/NExB7R/EAH/actions/runs/47513450903)، [Invariants](https://github.com/NExB7R/EAH/actions/runs/47513450904)، [Context Map](https://github.com/NExB7R/EAH/actions/runs/47513450876).
- [x] لا توجد اختبارات متخطاة موصوفة على أنها ناجحة؛ RLS/pgTAP متخطية وموسومة `BLOCKED — INFRA` وليست `PASS`.
- [x] إصلاح موثوقية الخروج من الحساب على SHA `03eb6135f6c9dbcdf9b68652954dec8ddf97e088` مع اختبارات API والواجهة؛ ينتظر تحقق Runtime/visual على معاينة خاصة.
- [ ] إصلاح ترتيب اختبار التصنيفات العربية في commit `092d8b6` أعقبه Quality Gate ناجح. حتى ظهور التشغيل، يظل `FIXED — VERIFY`.

### 2. قاعدة البيانات والأمان
- [ ] بيئة QA منفصلة عن قاعدة EAH المتصلة. لا تستخدم الإنتاج للاختبار أو seed أو cleanup.
- [ ] migrations الأمنية تُراجع وتُطبق على QA فقط، ثم pgTAP/RLS ينجح تحت anon وauthenticated وservice_role.
- [ ] إغلاق مراجعة SECURITY DEFINER و`search_path` وEXECUTE grants، خصوصًا `can_interact(uuid)` و`expire_standings()` و`check_trigger_status(text,text)`.
- [ ] مراجعة Auth leaked-password protection وrate limits وخصوصية الهاتف/واتساب.
- [ ] جرد الأسرار التاريخية وتدوير المتأثر منها، دون إعادة كتابة تاريخ Git تلقائيًا.
- [ ] backup واستعادة تجريبية موثقان قبل أي نشر عام.

### 3. رحلة إضافة النشاط ونشره
- [ ] الإدارة تنشئ نشاطًا بلا مالك.
- [ ] الإدارة تربط مستخدمًا موجودًا كمالك اختياري وحيد دون طلب رقم هاتفه الشخصي.
- [ ] رفع الصور والشعار والغلاف والتحقق من الحفظ والفشل.
- [ ] المسودة لا تظهر للزائر؛ النشر المعتمد يظهر في البحث والتصنيفات والصفحة العامة.
- [ ] التصنيف المخصص يظهر في سلايدر الهيرو فقط بعد اعتماده ووجود نشاط منشور مؤهل.
- [ ] طلب تسجيل صاحب النشاط ينشئ فرعًا رئيسيًا نشطًا، ويحفظ `business_locations` فقط عند إرسال زوج إحداثيات كامل، ويتراجع عن السجلات التابعة عند فشل خطوة مطلوبة.
- [ ] اختبار الدورة كاملة على QA: إنشاء الإدارة أو تقديم صاحب النشاط ← فرع/موقع أساسي ← ربط اختياري ← صور ← نشر ← بحث ← صفحة عامة، مع اختبار rollback وفشل كل خطوة.

### 4. رحلتا صاحب النشاط والمستخدم
- [ ] صاحب النشاط لا يصل إلا إلى النشاط المرتبط بحسابه وبالصلاحيات الصحيحة.
- [ ] المستخدم يستكشف ويبحث ويفلتر ويفتح التفاصيل ويتواصل عبر المسارات المصرح بها.
- [ ] الزائر/المستخدم/صاحب النشاط المرتبط بحسابه/الحساب غير المالك/الحساب المقيد تم اختبارهم.
- [ ] لا أرقام خاصة أو معلومات حسابات أو مسودات في HTML/JSON-LD/cache العام.

### 5. بيئة QA والإطلاق

- [ ] لا Preview لفرع `main` قبل أهلية Vercel التجارية أو موافقة مكتوبة، واستعادة QA، وإثبات المخطط الأساسي، وإصلاح الصلاحيات الافتراضية، واكتمال RLS/pgTAP.
- [ ] Vercel Production Branch = `production-release`، والجذر `web/`، وSSO وحماية المعاينة مفعّلان.
- [ ] بعد إغلاق البوابات فقط، اسمح لـ`main` وحده بالنشر Preview. اترك `production-release` خارج Git auto-deploy؛ وبعد طلب إصدار منفصل من المالك، انشر يدويًا الـSHA المعتمد فقط. امنع بقية الفروع.
- [ ] راجع أسرار Preview وتأكد أنها تخص QA فقط. لا تنسخ Production URL أو Service Role إلى Preview.
- [ ] اختبر الواجهة، رحلات الأدوار، الرفع، PWA وتنبيه التحديث على QA قبل اعتماد الإصدار.


## P1 — جودة تجربة الإطلاق

- [ ] صور فعلية عند 320 / 360 / 390 / 414 / 768 / 1280px للرئيسية والاستكشاف والتفاصيل والإضافة ولوحات الأدوار.
- [ ] لا يوجد scroll أفقي أو قص أو تداخل؛ عناصر اللمس واضحة ومناسبة.
- [ ] RTL، لوحة المفاتيح، focus، reduced motion، وأسماء الوصول تم اختبارها.
- [ ] حالات التحميل والفراغ والخطأ والنجاح وفشل رفع الصور والشبكة واضحة.
- [ ] قياس LCP ≤ 2.5s، INP ≤ 200ms، CLS ≤ 0.1 وتوثيق ظروف القياس.
- [ ] SEO: metadata, canonical, sitemap, robots, JSON-LD, share previews.

## P2 — مؤجل بعد إثبات الاستخدام

- [ ] المدفوعات والباقات.
- [ ] دورة الحملات الإعلانية المتقدمة والتحصيل والتقارير.
- [ ] السماح لـEAH AI بتنفيذ تغييرات؛ يظل مساعدًا للبحث والقراءة حتى تصميم أدوات آمنة ومصرح بها ومؤرشفة.
- [ ] التوسع الجغرافي خارج شبين القناطر.

## تنبيهات بيانات لا تُحذف

- فحص 2026-12-02 التاريخي رصد 50 نشاطًا منشورًا ببادئة `qa-test-*` و10 عروض في القاعدة الأساسية. لا تُحذف هذه الملاحظة التاريخية.
- إعادة الفحص التجميعية بتاريخ 2026-12-30 أعادت صفرًا في `businesses` و`business_branches` و`business_locations` و`offers` و`order_requests` و`chats` و`messages` و`business_reviews` في Production وQA. يوجد في كل مشروع صف واحد في `auth.users` و`profiles` و`user_roles`. لم تُقرأ أي قيم صفوف أو هويات، ولم يُعرف سبب اختلاف الأرقام التاريخية عن الحالية؛ يلزم reconciliation مع النسخ الاحتياطية والسجل قبل أي استنتاج.
- ممنوع تشغيل `docs/seeds/cleanup.sql` أو أي seed/cleanup/migration على القاعدة المتصلة. أي تغيير بيانات يتطلب جردًا وبيئة معزولة ومراجعة وموافقة مستقلة.

## طريقة إغلاق البنود

لكل بند مغلق اكتب في `ERROR_REGISTER.md`:
- ID والأولوية والحالة.
- SHA المحدد وروابط Actions أو سجل الاختبار.
- خطوات الاختبار والنتيجة والبيئة.
- لقطة الشاشة للمراجعة البصرية عند الحاجة.

الحالات الصحيحة: `OPEN`, `IN PROGRESS`, `FIXED — VERIFY`, `VERIFIED`, `BLOCKED — INFRA`.  
لا تعتبر `SKIPPED` أو `NO RUN` أو وجود الكود دليل نجاح.
