# EAH — Current release status (26 December 2026, Cairo)

**PUBLIC / COMMERCIAL LAUNCH: NO-GO.** Production already contains real-user/business data. This checklist never authorizes cleanup, migrations, database writes, deployment, or deletion of existing records.

**Canonical live evidence:** [READ_ONLY_LAUNCH_RECHECK_2026-12-26.md](./operations/READ_ONLY_LAUNCH_RECHECK_2026-12-26.md). This 26 Dec block supersedes older database/hosting claims in the historical checklist below.

## Verified branch and CI state

- `develop`: `f7e9ae3abb886ff8dfbdf76f19fa8e66414b24e5`; `main`: `edd5a4f6f1356fb5b7703dcd1f3ec8ca7bd6f92e`; `production-release`: `f92a5b50b627660ef4036adff4fec152583530bc`.
- `develop` is 43 commits ahead / 3 behind `main`; no automatic promotion. All long-lived branches are unprotected; Rulesets inventory is empty. Owner: [GitHub Rulesets](https://github.com/NExB7R/EAH/settings/rules).
- **PR #151** remains Draft: [account updates/PWA](https://github.com/NExB7R/EAH/pull/151). Its exact-head source CI passed (157 test files / 921 tests), but signed-in role workflows, independent security review and installed PWA acceptance remain open.
- **PR #168** remains Draft: [account, points, Admin read boundaries and notification pagination](https://github.com/NExB7R/EAH/pull/168), exact head `9678951e80aba60d55bb46c11b82803cbe76b585`. **All five exact-head source checks passed:** Quality Gate (157 test files / 907 tests; TypeScript, ESLint, changed-file Prettier, Stylelint, webpack, Knip, jscpd; full dependency and production npm audit 0 vulnerabilities), CodeQL, Invariants, Full Git History Secret Scan, and Public UI Smoke (24/24 no-database Playwright). Public smoke validates public routes, responsive shell/navigation, touch targets, Arabic RTL manifest and 320px-to-desktop no-overflow; it does not test signed-in roles or live database operations. The informational full-repository Prettier baseline flags 452 legacy files; changed-file formatting passed. RLS/pgTAP and database-security checks are **SKIPPED / NOT RUN**. Real signed-in role acceptance and runtime validation remain open.
- **PR #167** remains Draft and contains this current read-only report/state refresh: [docs reconciliation](https://github.com/NExB7R/EAH/pull/167).
- **PR #166** is Draft and not dispatched. The QA restore workflow transfers an encrypted backup into temporary plaintext on an ephemeral GitHub-hosted runner; dispatch needs separate explicit owner approval: [restore drill](https://github.com/NExB7R/EAH/pull/166).
- **PR #156** is Draft, stale and non-mergeable. Its seven SQL remediations are source proposals only: [DB remediation draft](https://github.com/NExB7R/EAH/pull/156).

## Database and security gates

- Production `npmpiivmdksdirrumbmt`: ACTIVE_HEALTHY, 113 recorded migrations; latest `20261225031309`.
- QA `qtuiklyvlboazwcgyvoz`: ACTIVE_HEALTHY, contains 85 public application tables plus one private table, but **zero** migration ledger entries. Canonical schema baseline, provenance, disposable PG17 replay and restore proof remain **NOT VERIFIED**. All inspected public application tables have RLS enabled. RLS/pgTAP and live database-security CI are **SKIPPED / NOT RUN**, not passed.
- The older Production P0 about direct public business reads is superseded: Production now has an anon-only published-business policy excluding `demo-%`, `qa-test-%` and `eah-qa-test-%`. Keep the 50 existing QA/demo activities and related records; do not delete/unpublish/rename them.
- **Current P0: Production `order_requests` INSERT** is still directly available to authenticated users and is protected only by self-identity/registered-account policies; the full published/non-QA/eligible/operational-business validation is not enforced at the Production database boundary. Authenticated UPDATE is also granted, but the active state-guard trigger restricts buyers to post-delivery feedback and sellers to valid own-business order transitions. QA has the server-only eligibility trigger and browser INSERT revoked; Production does not. The corresponding source migration is not recorded in Production. Verify on recovered QA first; no Production SQL is approved.
- `private.phone_search_hmac_keys` has RLS disabled and a Supabase critical advisory, but read-only catalog checks found no direct SELECT grants to anon/authenticated/service_role. Private-schema Data API exposure is unverified. Do not blindly enable RLS or add grants.
- Production and QA have excessive browser-role table/default ACLs (MAINTAIN/TRUNCATE/TRIGGER); this is a least-privilege defect, not a demonstrated PostgREST table-wipe exploit. Review per-object after QA recovery; no blanket revokes.
- Targeted live SECURITY DEFINER review corrected older notes for several functions; the five anon-callable endpoints were reviewed as bounded public/aggregate/caller-scoped results. The full set of 43 authenticated-executable functions has **not** been exhaustively reviewed; no blanket EXECUTE revokes.
- `public.user_2fa` has zero rows in both projects. Production has no service-role SELECT grant; the app keeps setup/verification disabled and PR #168 removes the unsupported state-table read. No grant change made.
- Supabase organization `EAH` is currently on Free for Production and QA. Leaked-password protection requires Pro or above, so clearing this Auth warning requires an owner-approved plan upgrade and enabling the feature in Auth settings. No billing/Auth setting changed.

## Hosting, product and release gates

- Vercel project `eah` remains Hobby, `live=false`, SSO-protected; Git deployments remain locked. The last inspected READY deployment was an unaliased review Preview, not a public/Production release. Preview has QA URL/publishable key/allow-list and a Preview-targeted service-role entry, but values were not decrypted and QA/provider provenance is not certified.
- EAH's marketing/subscription model is commercial. Vercel Hobby is personal/non-commercial only; a commercially eligible plan is required before public/commercial hosting. No upgrade, billing, domain, environment or deployment setting was changed.
- Runtime error aggregates on the old Preview included account points, Admin metrics/businesses, notifications and 2FA. PR #168 contains source fixes, not yet deployed; runtime resolution must be verified after an approved Preview.
- Buyer/seller/Admin acceptance, notifications, orders/chat, image uploads, existing-session role tests, accessibility, performance and installed desktop/mobile PWA acceptance remain open.
- Durable order/comment uploads still require private signed direct upload ([issue #129](https://github.com/NExB7R/EAH/issues/129)); no upload or data-cleanup action is authorized.
- No Production/QA writes, migrations, RLS/grants/Auth/Storage mutations, secret decryption, deploy, DNS, billing or hosting-setting changes were performed in this review.

## Required order before launch

1. Complete exact-head CI and independent review for PR #168; separately test real signed-in buyer/seller/Admin journeys on protected QA Preview. Keep it Draft until acceptance.
2. Obtain explicit owner approval before dispatching PR #166's QA export/restore drill.
3. Verify the QA backup restore, canonical migration lineage and clean PG17 baseline; only then run approved RLS/pgTAP and default-ACL tests.
4. Validate the order-request server-only write boundary and the remaining per-object/function remediations on recovered QA. Reconcile source/applied migrations before any Production change.
5. Enable GitHub branch protection and required PR checks. Keep the Vercel deployment lock and SSO protection.
6. Resolve commercially eligible hosting, verify Preview credentials are QA-only, and test the actual application before any separate Production promotion/deploy approval.

**Release rule:** never promote `develop → main`, `main → production-release`, perform a Production deploy, write either database, or clean data until recovery, security, role-acceptance and hosting gates pass with separate explicit owner approval.

---

> **Historical material below:** retained for evidence continuity, including its original date and then-current findings. Where it conflicts with the 26 December snapshot above, the current report linked above is authoritative.


# EAH — قائمة اعتماد الإطلاق

**آخر مراجعة:** 25-12-2026  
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
- [ ] الأدمن ينشئ نشاطًا بلا مالك.
- [ ] الأدمن يربط مستخدمًا موجودًا كمالك اختياري وحيد دون طلب رقم هاتفه الشخصي.
- [ ] رفع الصور والشعار والغلاف والتحقق من الحفظ والفشل.
- [ ] المسودة لا تظهر للزائر؛ النشر المعتمد يظهر في البحث والتصنيفات والصفحة العامة.
- [ ] التصنيف المخصص يظهر في سلايدر الهيرو فقط بعد اعتماده ووجود نشاط منشور مؤهل.
- [ ] طلب تسجيل البايع ينشئ فرعًا رئيسيًا نشطًا، ويحفظ `business_locations` فقط عند إرسال زوج إحداثيات كامل، ويتراجع عن السجلات التابعة عند فشل خطوة مطلوبة.
- [ ] اختبار الدورة كاملة على QA: إنشاء الأدمن أو تقديم البايع ← فرع/موقع أساسي ← ربط اختياري ← صور ← نشر ← بحث ← صفحة عامة، مع اختبار rollback وفشل كل خطوة.

### 4. رحلتا البايع والمشتري
- [ ] البايع لا يصل إلا إلى النشاط المرتبط بحسابه وبالصلاحيات الصحيحة.
- [ ] المشتري يستكشف ويبحث ويفلتر ويفتح التفاصيل ويتواصل عبر المسارات المصرح بها.
- [ ] الزائر/المشتري/البايع المالك/البايع غير المالك/الحساب المقيد تم اختبارهم.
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

- فحص القراءة فقط بتاريخ 2026-12-02 رصد 50 نشاطًا منشورًا ببادئة `qa-test-*` و10 عروض مرتبطة بها في قاعدة EAH الأساسية.
- هذه السجلات ليست بيانات سوق حقيقية، لكنها موجودة في قاعدة المشروع المتصلة. يجب أن تظل مخفية عن المسارات العامة ولا تُحذف تلقائيًا.
- ممنوع تشغيل `docs/seeds/cleanup.sql` أو أي seed/cleanup/migration على القاعدة المتصلة. أي تغيير بيانات يتطلب جردًا وبيئة معزولة ومراجعة وموافقة مستقلة.

## طريقة إغلاق البنود

لكل بند مغلق اكتب في `ERROR_REGISTER.md`:
- ID والأولوية والحالة.
- SHA المحدد وروابط Actions أو سجل الاختبار.
- خطوات الاختبار والنتيجة والبيئة.
- لقطة الشاشة للمراجعة البصرية عند الحاجة.

الحالات الصحيحة: `OPEN`, `IN PROGRESS`, `FIXED — VERIFY`, `VERIFIED`, `BLOCKED — INFRA`.  
لا تعتبر `SKIPPED` أو `NO RUN` أو وجود الكود دليل نجاح.
