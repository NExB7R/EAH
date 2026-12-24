# Current release status — 24 December 2026

**NO-GO — NOT READY FOR PUBLIC MARKETING LAUNCH**

Production is already used with real users. This status does not authorize treating existing Production rows, Auth accounts, Storage objects or audit history as test data, and it does not authorize cleanup or deletion.

**Current decision:** source-level controls are improving, but public release remains blocked until isolated QA is restored and proven, live default ACLs are corrected and independently verified, RLS/pgTAP passes on QA, Production security drift is tested on QA and separately approved, and hosting/role/PWA acceptance is complete.

- **Git and release branches:** `develop` is the QA integration branch at `b337d952ed698ebdf712cd8a2f92688424875fbb`; remote `main` is `961524a4124e9a5e0514325c2f4c8748d596728a` while the owner's last reported local clean main is `f92a5b50b627660ef4036adff4fec152583530bc`; `production-release` remains `f92a5b50b627660ef4036adff4fec152583530bc`. No release promotion or Production deployment occurred.
- **PR #114 — merged:** merge commit `8e6941dca920ed3d003751e2e2e2310bedbbfe23`. It adds a read-only, fail-closed check of postgres-owned default ACLs before QA schema DDL. Its final Quality Gate, CodeQL, Invariants and Full Git History Secret Scan passed. It does not alter the live database grants.
- **PR #121 — canonical Updates/PWA feature, Draft:** head `e395201cbfe22ebf7fbfebf334b5b770ebc871ab`, based on current `develop` `b337d952ed698ebdf712cd8a2f92688424875fbb`, exactly 16 feature-owned files. It adds signed-in Arabic release notes and explicit Update now/Later consent. First installation does not reload; an approved update reloads an already-controlled tab once; dismissing an update allows a later update prompt. Quality Gate, CodeQL, Invariants, Full Git History Secret Scan and Public UI Smoke all passed on the exact head. Codex code review completed with no major issues on the exact head; a separate security-review result was not recorded. RLS/pgTAP and the database security companion were SKIPPED / NOT RUN.
- **Superseded feature PRs:** #115 was closed by the owner in favor of #118; #109, #106 and #110 are also closed/superseded. Use #118 as the sole review target; do not reuse CI results from old heads.
- **Session-state documentation:** `docs/SESSION_STATE.md` is the canonical source for exact branch refs, PR status, CI evidence and the next gate. See PR #116 for this documentation-only refresh.
- **Supabase QA:** project `eah-qa`, ref `qtuiklyvlboazwcgyvoz`, is ACTIVE_HEALTHY on PostgreSQL 17.12 but has zero EAH application tables and no application migration ledger. Encrypted backup integrity passed; remote restore remains NOT VERIFIED; `pgtap` and `fuzzystrmatch` are not installed. The canonical manifest remains `NOT_READY`.
- **Live QA default ACL:** the latest read-only audit found postgres-owned defaults granting all eight table privileges to `anon`, `authenticated` and `service_role`. PR #114 adds a guard against browser-facing defaults and inherited browser roles, but does not revoke or change existing grants. Correct and independently verify the live defaults before any application DDL.
- **Supabase Production:** ref `npmpiivmdksdirrumbmt`, 104 recorded migrations and real-user data. Preserve existing records and objects. Ten source migrations remain unapplied; Production cleanup, tests, migrations and access changes are not authorized by this checklist.
- **Production security review (read-only, 24 December):** the recorded review found public QA/demo-prefixed business rows within the current discovery policy, broad column-level reads, direct authenticated write grants on selected chat/order tables, and missing transition/row-lock constraints in several server functions. These require QA validation and separate owner approval before Production changes. Do not delete rows by prefix.
- **Vercel:** project `eah` remains on Hobby, and EAH's commercial eligibility is unresolved. `web/vercel.json` disables Git deployments. No Preview or Production deployment exists or was created in this checkpoint. Dashboard Production Branch, Root Directory and environment routing remain unverified.
- **Preview secrets:** Preview still lacks verified QA-only `SUPABASE_SERVICE_ROLE_KEY`; third-party Preview credential ownership/provenance is not fully verified. Never copy Production credentials to Preview.
- **GitHub controls:** the repository is Public. The latest verified branch inventory recorded `develop`, `main` and `production-release` as unprotected with no active rulesets. Protect all three before release with required PR reviews/checks, no force-push/deletion and explicit owner approval for `production-release`.
- **PWA acceptance:** PR #121 is not merged and has not been accepted on a protected, authenticated Preview or a real installed desktop/Android/iOS PWA. Source/unit CI is not a substitute for buyer/seller/admin session testing, update consent, offline behavior and private-cache verification.
- **No changes made:** no QA or Production SQL/DDL/DML, migration, restore, Auth/Storage mutation, secret edit, Vercel setting, billing, DNS, domain or deployment change occurred.

The seasonal admin/homepage integration is also incomplete: admin links use `?season=`, the home route reads `campaignPreview`, only two of seven editions trigger the super-admin session check, and persisted `seasonal_edition_mode` is not read by the homepage. The required fix touches protected `web/app/page.tsx` and is awaiting explicit owner approval. See [seasonal integration record](SEASONAL_EDITION_2027.md) and [error register](ERROR_REGISTER.md).

See [Vercel Preview setup](operations/VERCEL_PREVIEW_SETUP_2026-12-16.md), [QA bootstrap report](operations/QA_PROJECT_BOOTSTRAP_2026-12-16.md), and [database migration ledger](DATABASE_MIGRATION_LEDGER.md).

---

# Hosting and release gates — current model (24 December 2026)

- Vercel is the only intended host. Team `eah-74a0` remains Hobby; commercial eligibility for EAH is unresolved. No plan upgrade or billing change is authorized here.
- Git roles: `develop` = QA integration; `main` = stable Preview source only; `production-release` = intended Production Branch. Feature/bugfix PRs target `develop`; only QA-accepted source moves to `main`; Production promotion requires a separate owner-approved PR and a separate manual deployment request.
- `web/vercel.json` continues to set `git.deploymentEnabled=false`. No Preview or Production deployment exists. Do not unlock Git deployments until commercial eligibility, QA restore/schema/default ACL/RLS, QA-only secrets, Dashboard routing and branch protections are all verified.
- Dashboard target still needs read-back: Production Branch `production-release`, Root Directory `web/`, SSO/Deployment Protection enabled, and only `main` allowed to create Preview. Keep `production-release` excluded from Git-triggered deployment; Production remains manual-only.
- QA `qtuiklyvlboazwcgyvoz` is ACTIVE_HEALTHY but has zero application tables and migrations. Restore and clean-install schema are NOT VERIFIED; default ACLs require live correction and independent verification. RLS/pgTAP remains SKIPPED / NOT RUN. Never target Production with QA tests or migrations.
- Preview has no verified QA-only `SUPABASE_SERVICE_ROLE_KEY`; third-party Preview secret provenance also remains unverified. Never copy the Production service-role key into Preview.
- GitHub branch protection remains an owner task. Require PRs and exact-head CI, prohibit force-push/deletion, and require explicit owner approval for Production-source changes.
- Netlify active source integration/configuration was removed from the repository; the external account/site was not disabled by that repository change.
- Vercel Function request-body compatibility remains a separate technical blocker for order attachments (5 MiB), comment images (up to 5 MiB), and audio/AI requests (up to 10 MiB) against the documented 4.5 MB Function request limit. Review a direct-upload architecture before release.
- Keep `middleware.ts` until a tested Next.js Proxy migration preserves CSP, Supabase session refresh and protected-route behavior.

---

# EAH — قائمة اعتماد الإطلاق

**آخر مراجعة:** 2026-12-24  
**الحالة:** `NOT READY — P0 BLOCKERS OPEN`  
**خطة التنفيذ التفصيلية:** [LAUNCH_PLAN.md](./LAUNCH_PLAN.md)

> هذه القائمة لا تعتبر الميزة مكتملة لمجرد وجود صفحة أو migration. كل علامة إكمال تحتاج SHA ونتيجة اختبار أو لقطة/سجل موثق في `PROGRESS.md` و`ERROR_REGISTER.md`.

**مرجع CI تاريخي:** سجل SHA `63b5ca50908bfcc8aaa6aeddb4586b0d726dd526` نتائج نجاح سابقة على Quality Gate وPublic UI Smoke وCodeQL وInvariants وContext Map. لا تعتبره أحدث نسخة حالية. الحالة الحالية لكل فرع وPR والفحوص الدقيقة موجودة في [SESSION_STATE.md](./SESSION_STATE.md) وتُراجع على SHA نفسه. فحوص RLS/pgTAP وQA التي تظهر `SKIPPED` ليست PASS.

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
