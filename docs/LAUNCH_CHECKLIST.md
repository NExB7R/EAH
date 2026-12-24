# Current release status — 24 December 2026

**NOT READY — NO-GO for public marketing launch.** Production already contains real-user operational data. Nothing in this checklist authorizes deletion, cleanup, schema changes, deployment or migration of Production.

## Verified Git release model

- `develop` = QA integration: `6cb19cc03feceacfec08115f77d4d6041f6218ac` (fixes concurrent order attachment upload tracking; PR #136's Storage function-default regression remains merged at `4dc3a873325fdf2aa5879b8ef8f2692dd5bcbbd3`; latest active migration-source SHA remains `cce8227601fd9e8084ce76d6781943115fe67ac3`).
- `main` = stable Vercel Preview-only source: `16c490a75eed93ee09743a6369a52dc2517c22c4`.
- `production-release` = intended Vercel Production source: `f92a5b50b627660ef4036adff4fec152583530bc`.
- Branch protections remain absent on all three long-lived branches. Owner configuration is tracked in [issue #102](https://github.com/NExB7R/EAH).
- Production promotion and actual Production deployment remain separate owner-approved actions.

## Verified source changes and PWA review

- **PR #117 merged:** the QA-only ACL bootstrap is source-controlled and fail-closed. It changes defaults for future `public` tables/sequences only, preserving service-role DML/sequence access. It deliberately leaves function EXECUTE defaults unchanged; its function-only preflight and full postcondition prevent the table/sequence bootstrap from running while unsafe global/public function ACLs remain.
- **Current QA manifest remains NOT_READY.** The restore drill, canonical schema, complete migration inventory, default-ACL review evidence and external manifest digest are not verified. The ACL applier will stop before `psql`; no ACL SQL or schema DDL was run.
- **PR #121 is closed and superseded. PR #131 remains Draft:** current head `d46d91ef797872c4849332d54f845a16c359f4bf`, synchronized with current develop `6cb19cc03feceacfec08115f77d4d6041f6218ac`, exactly 18 feature-owned files. Secret Scan [51500174084](https://github.com/NExB7R/EAH/actions/runs/51500174084) and Invariants [51500174164](https://github.com/NExB7R/EAH/actions/runs/51500174164) passed; Quality Gate [51500173992](https://github.com/NExB7R/EAH/actions/runs/51500173992), CodeQL [51500173995](https://github.com/NExB7R/EAH/actions/runs/51500173995) and Public UI Smoke [51500173978](https://github.com/NExB7R/EAH/actions/runs/51500173978) are still running. Login/signup preserve safe local `next` paths; confirmation-required signup returns home until a session exists. Keep Draft pending exact-head CI, protected Preview and authenticated/PWA device acceptance.
- **PRs #122 and #123 were closed, not merged**, by the owner. PR #127/#133 merged docs-only launch/runbook updates; PR #136 merged test-only coverage for Storage function-default ACL preflight at `4dc3a873325fdf2aa5879b8ef8f2692dd5bcbbd3`.

## Database, hosting and runtime blockers

- QA `eah-qa` (`qtuiklyvlboazwcgyvoz`) is ACTIVE_HEALTHY on PostgreSQL 17.12 but still has zero EAH application tables and migrations. Encrypted backup checksum passed; remote restore proof remains NOT VERIFIED. RLS/pgTAP has not run.
- Read-only QA catalog: no global postgres function-default row (implicit PUBLIC EXECUTE remains); postgres schema-specific function defaults exist in `public` and `storage` with EXECUTE to browser roles. No private schema or EAH public/private functions currently exist; 24 Storage functions are owned by `supabase_storage_admin`, with three SECURITY DEFINER functions restricted. Other Storage functions show catalog EXECUTE and schema USAGE; this does not prove API exposure. Check Exposed Schemas and call paths first. See issue [#124](https://github.com/NExB7R/EAH/issues/124) and the detailed [QA function ACL inventory](operations/QA_FUNCTION_ACL_INVENTORY_2026-12-24.md).
- Function-default remediation remains blocked pending the caller-by-caller inventory in [issue #124](https://github.com/NExB7R/EAH/issues/124); do not blanket-revoke global `PUBLIC EXECUTE` or alter Supabase-managed Storage function grants.
- Production `npmpiivmdksdirrumbmt` has real-user data and 104 recorded migrations; ten source migrations remain absent from its ledger. Preserve all existing records and objects. No Production SQL, cleanup or migration is authorized. Track one-by-one QA verification and migration-ledger reconciliation in [issue #128](https://github.com/NExB7R/EAH/issues/128); broader advisor findings remain in [issue #20](https://github.com/NExB7R/EAH/issues/20).
- Netlify is detached; Vercel is the only intended host. Commercial eligibility and dashboard routing are unresolved. Git deployments remain disabled; no Preview or Production deployment/billing change occurred. Vercel project `eah` is `live=false`, SSO protection is enabled except custom domains, and password protection is disabled. Latest deployment is an old `main` build ERROR at SHA `63e14b5` because the QA-only Preview service-role key is absent; the fail-closed build guard remains intact. No deployment exists for the current `main` or `production-release` SHA. Track isolated Preview credentials and Dashboard read-back in [issue #130](https://github.com/NExB7R/EAH/issues/130).
- Function upload limits still conflict with EAH's 5 MiB image/attachment and 10 MiB voice paths; Issue #129 remains open for provider-neutral signed direct-upload architecture and protected Preview acceptance. The client-side concurrent attachment state race is fixed in develop commit `6cb19cc` with `PendingTaskCounter` and regression tests; this does not solve the 4.5 MB request-body limit.

- **Seasonal homepage integration is an open launch blocker:** the saved admin mode is not wired into the public resolver, admin links use `?season=` while homepage reads `campaignPreview`, and preview session checks cover only two of seven IDs. See [issue #126](https://github.com/NExB7R/EAH). `web/app/page.tsx` is protected by `docs/SACRED.md`; do not edit without explicit file-specific owner approval.

**Release rule:** No `develop → main` promotion, no `main → production-release` promotion, no Vercel Git deploy enablement, no Production deployment and no SQL write until QA restore/schema/RLS/pgTAP, the function-grant inventory, Production reconciliation, commercial hosting eligibility, branch protections, seasonal homepage integration and authenticated/PWA runtime acceptance are independently complete and the owner approves the exact action.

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
