# EAH — بوابة الجاهزية الحالية للإطلاق

**Snapshot:** 2 January 2027 (Cairo). This is a launch gate, not release authorization.  
**الحالة:** `NOT READY — NO-GO`.  
لا نضيف أنشطة حقيقية جديدة، ولا نفتح التسويق العام أو Production، حتى تغلق بوابات قاعدة البيانات والأمان والاستعادة والنشر ورحلات الأدوار أدناه.

Production يحتوي بيانات تشغيلية يجب الحفاظ عليها. لا تُعامل السجلات الحالية كبيانات تجريبية ولا تحذف حسابات أو سجلات أو ملفات. لا يمنح هذا المستند إذنًا بتعديل Production أو QA أو Vercel/Billing/DNS أو النشر.

## الحالة المعتمدة حاليًا

- **Git:** `develop` = `b2aea3cdd6397eb0c95ed867427fd83a9e55ade2`; PR #234 merged `main` into `develop` with a preserved Merge Commit. `develop` is 75 commits ahead / 0 behind `main`; `main` is 7 commits ahead / 0 behind `production-release`. PR #230 remains Draft. All three long-lived branches remain unprotected; Rulesets is empty.
- **التصميم:** PR #233 is open/Draft at `d7b981b1e91f04ab8e34938ad19616560af1dd8b`. Exact-head Quality Gate, Public UI Smoke, CodeQL, Invariants and Full Git History Secret Scan passed. READY review build: https://eah-d96vmvkpk-eah-74a0.vercel.app . This is not Production; SSO protects deployment URLs. Small-phone/role/accessibility visual acceptance remains open.
- **الهوية والهيرو:** final shared lamp/smoke identity is integrated while retaining the story-led hero and section order. `HomeWishes` is absent from canonical `develop`. PRs #170, #190 and #229 were closed as superseded; original branches remain.
- **CI:** source-code checks are green. RLS/pgTAP and database security companion jobs are **SKIPPED / NOT RUN**, not PASS.
- **QA:** `qtuiklyvlboazwcgyvoz` is ACTIVE_HEALTHY/PostgreSQL 17, but contains 85 public application tables and a private table with 0 Supabase migrations recorded. `qa-baseline/manifest.json` is `NOT_READY`; private HMAC table RLS is disabled. Do not apply DDL or restore over persistent QA.
- **Production:** `npmpiivmdksdirrumbmt` is ACTIVE_HEALTHY with 114 recorded migrations (latest `20261227022707`). Preserve existing data; do not replay unregistered source migrations blindly.
- **ACL blocker:** browser roles retain `MAINTAIN` on 75/77 tables respectively and `TRUNCATE`/`TRIGGER` on eight public tables. Default privileges for future objects also need verified remediation. No live ACL migration was applied.
- **Restore blocker:** PR #225 is source-prepared but NOT RUN. Its QA source credential currently uses privileged `postgres`; no suitable catalog-only login is verified. Do not dispatch.
- **Hosting:** Vercel team/project is Hobby and reports `live=false`; deployment SSO is enabled, Git deployments remain locked, and `EAH_2FA_ENCRYPTION_KEY` is absent. No hosting settings, billing, DNS or secrets were changed.
- **Branch cleanup:** 177 remote refs are currently present (176 in the original inventory plus this handoff branch). Many branches without open PRs still contain unique commits. No branch was deleted; retain historical/recovery refs until an exact ancestry/content audit and approved removal list.

## بوابات الإطلاق المطلوبة

- **Current design review build:** Vercel deployment `dpl_DRLmSnHahSzXMvvBo98g5dE7gPLn` is `READY` from PR #233 exact head `d7b981b1e91f04ab8e34938ad19616560af1dd8b`: https://eah-d96vmvkpk-eah-74a0.vercel.app . This is a temporary SSO-protected review artifact, not the stable `main` preview or Production. Small-phone visual/accessibility and authenticated role acceptance remain outstanding.
- [ ] **قبول رحلات الأدوار والواجهات:** لا يوجد قبول موثق على Preview/QA موثّق للأدوار الحقيقية. تتطلب PRs #183–#187 جلسات اختبار منفصلة للمستخدم، وصاحب النشاط، والإدارة مع حالة محفوظة فعلية، ثم مراجعة بصرية على أصغر هاتف ولقطات قبل/بعد. Public UI Smoke لا يغطي المصادقة أو قواعد البيانات.
- [ ] **هوية PWA والتصميم العام:** راجع PR #233 على المعاينة الحالية: الهيرو القصصي، اللوجو المشترك، الهيدر/الفوتر/القوائم، التباعد، favicon/manifest/maskable، Android/iOS install/share previews، وحالات prefers-reduced-motion عند 320/360/390/414px.

### P0 — الأمن وسلامة البيانات
- [ ] **حوكمة Git (P0):** `main`, `develop` and `production-release` remain `protected=false`; repository Rulesets are empty. Current PR inventory: 27 open (including documentation PR #235) after PRs #170/#190/#229 were closed as superseded. PR #233 is Draft pending visual/role acceptance; PR #230 remains Draft. Require owner-enabled branch protection, mandatory reviews and CI, and no force-push/deletion before routine release operations.

- [ ] مراجعة تحذيرات Supabase الحية لكل من Production وQA: 5 دوال `SECURITY DEFINER` قابلة لـ`anon` و43 قابلة لـ`authenticated`، وتعطيل Leaked Password Protection؛ لا تسحب EXECUTE جماعيًا. عدد تعدد السياسات المتساهلة (114 في Production و110 في QA) تحذير أداء يحتاج تبسيطًا موجهًا بعد قياس، وليس دليل اختراق بمفرده. فحص Security Issues أعاد صفر Critical في Production، بينما `list_tables` في QA ما زال يعرض RLS-disabled advisory لجدول HMAC الخاص.
- [ ] تثبيت provenance لمخطط QA وسجل migrations، وبناء baseline قابل لإعادة الإنتاج مع SHA-256 inventory.
- [ ] مراجعة وتصحيح Default ACL على هدف QA معزول، ثم إثبات الصلاحيات الفعلية ووراثتها، بما يشمل schema/table/sequence/function ACLs.
- [ ] فحص إعداد Data API **Automatically expose new tables** على QA وProduction، واختبار وصول جدول مؤقت على هدف معزول مع التحقق من أن RLS وGrants وDefault ACL تعمل كما هو مقصود. وثّق حدود Supabase-managed `supabase_admin` بدل محاولة تغيير إعداد داخلي غير متاح.
- [ ] إثبات قائمة المخططات المكشوفة فعليًا في PostgREST، والتأكد من عدم كشف `private` بلا قصد؛ صلاحية schema `USAGE` وحدها لا تكفي للحكم على قابلية الوصول.
- [ ] تشغيل اختبارات RLS/pgTAP المعتمدة على هدف PostgreSQL 17 مؤقت ومعزول، وتغطية `anon` و`authenticated` و`service_role` ورحلات الملكية والإدارة. أي `SKIPPED` أو `NOT RUN` ليست `PASS`.
- [ ] مراجعة دوال SECURITY DEFINER و`search_path` وEXECUTE grants ودلالات كل RPC مع مستدعيه؛ لا تسحب صلاحيات جماعيًا بناءً على Advisor warnings.
- [ ] إنشاء مصفوفة تحقق قابلة للتتبع تربط ضوابط التطبيق المناسبة بـOWASP ASVS v5.0.0، وتوثّق ما ينطبق وما لا ينطبق على EAH؛ هذا معيار تحقق هندسي وليس ادعاء شهادة امتثال.
- [ ] ربط الحوكمة وإدارة الأصول والحماية والكشف والاستجابة والتعافي بدورة NIST CSF 2.0 المناسبة لحجم التشغيل، دون تحويل الإطار إلى بيروقراطية أو الادعاء بوجود اعتماد رسمي.

**مراجع المعايير:** [OWASP ASVS 5.0.0](https://asvs.owasp.org/)، [W3C WCAG 2.2](https://www.w3.org/TR/WCAG22/)، [Google Core Web Vitals](https://web.dev/articles/vitals)، [NIST CSF 2.0](https://www.nist.gov/cyberframework).
- [ ] مقارنة وترتيب هجرات Production المفقودة أو المنحرفة، ثم إعداد خطة ترقية منفصلة لكل تغيير مع rollback وفحوص بعد التطبيق. لا تُنفّذها أثناء هذه البوابة.
- [ ] استكمال مراجعة Auth: leaked-password protection، MFA/TOTP، rate limits، استرداد الحساب والجلسات وخصوصية أرقام الهواتف.
- [ ] إثبات الاستعادة من نسخ مشفرة: Database ثم Auth/Storage metadata وStorage object bytes وإعدادات الخدمات، مع RTO/RPO موثقين وخطوات تراجع مجربة.
- [ ] ترقية Workflow #225 إلى default branch `main` عبر PR مستقل معتمد، ثم إعداد اتصال QA بدور catalog/schema-only مخصص ومثبت فعليًا أنه لا يستطيع قراءة صفوف التطبيق؛ لا تستخدم `postgres` أو `supabase_read_only_user` أو `authenticator` لهذا الغرض. الـWorkflow المصدر الآن يشترط `main`، وSHA ثابتًا من 40 حرفًا، ويتحقق من `HEAD` وكون SHA ضمن تاريخ `develop`. لا dispatch قبل مراجعة المالك وموافقة Environment.

### P1 — المنتج ورحلات الأدوار
- [ ] اختبار انحراف `start_chat` في نسخة PostgreSQL مؤقتة: تزامن إنشاء أول محادثة مع إلغاء نشر النشاط أو تغيير الـslug، ومنع إنشاء محادثة بعد فقدان الأهلية، ومنع المحادثات المكررة، والتحقق من rollback. يجب استخدام بيانات اختبار مؤقتة داخل الهدف المعزول فقط؛ لا تكتب إلى QA أو Production. نجاح #225 لا يغلق هذا البند لأنه لا يطبق/يختبر هذه الهجرة.
- [ ] اختبار رحلة الزائر: اكتشاف/بحث/تصنيفات/تفاصيل/تواصل/خريطة من البداية إلى النهاية.
- [ ] اختبار المستخدم: التسجيل والدخول والتحقق واسترداد الحساب والمفضلة والمتابعة والتواصل والإشعارات والخصوصية.
- [ ] اختبار صاحب النشاط: تقديم النشاط، إنشاء/تعديل البيانات والفروع والموقع، رفع الصور، الطلبات والعروض والإعلانات والإحصاءات والصلاحيات.
- [ ] اختبار الإدارة: إنشاء نشاط بلا مالك، ربط مالك موجود اختياريًا، مراجعة/نشر/تعليق، إدارة الحسابات والبلاغات والإعدادات، وسجل التدقيق.
- [ ] اختبار حالات فشل كل خطوة والـrollback والتكرار والتزامن، دون إنشاء بيانات دائمة أو حسابات وهمية.
- [ ] تحقق بصري على شاشات هاتف صغيرة ومتوسطة وكبيرة، RTL، keyboard/screen-reader، 320px، reduced motion، ورفع الصور عبر شبكة بطيئة.
- [ ] اعتماد الأداء وفق Core Web Vitals الميدانية عند توافر عينة كافية: LCP ≤ 2.5s، INP ≤ 200ms، CLS ≤ 0.1 عند الشريحة المئوية 75.
- [ ] اعتماد WCAG 2.2 AA واختبار يدوي للتنقل بلوحة المفاتيح والتباين والتسميات وإدارة التركيز؛ لا ندّعي شهادة امتثال آلية.
- [ ] قبول PWA: التثبيت والتحديث المصرح به والعمل دون اتصال حيث يدعمه المنتج، والتحقق من الأيقونة والـmanifest ومشاركة الروابط.

### P1 — النشر والتشغيل
- [ ] التحقق من إعداد Vercel الفعلي: `main` للـPreview فقط، و`production-release` لمصدر Production، ومنع النشر التلقائي غير المقصود.
- [ ] إثبات عزل Preview عن Production في Supabase وCloudinary وUpstash وTurnstile وAI providers وكل secrets؛ لا تكشف القيم السرية.
- [ ] إنشاء معاينة خاصة من SHA معتمد، ثم اختبارها على الهاتف ورحلات الأدوار، لا الاكتفاء بأن حالة Deployment هي READY.
- [ ] إثبات مراقبة أخطاء التطبيق والمهام والخدمات الخارجية، وتنبيهات قابلة للتنفيذ وسجلات منقحة من PII والأسرار.
- [ ] توثيق الاستجابة للحوادث، التراجع عن إصدار، تدوير الأسرار، واستعادة الخدمة، ومسؤوليات التشغيل والوراثة الإدارية.
- [ ] تأكيد ملاءمة خطة Vercel للاستخدام التجاري قبل التسويق العام؛ لا تغيير Billing أو اشتراك دون موافقة صريحة.

### P2 — تحسينات ما بعد الإطلاق
- [ ] تصنيف PRs المتداخلة والقديمة وإغلاق/أرشفة ما ثبت superseded فقط بعد حفظ المرجع.
- [ ] تحسينات UX صغيرة ومثبتة القيمة؛ لا إعادة تصميم شاملة ولا ميزات إضافية غير مطلوبة.
- [ ] إزالة artifacts القديمة بعد مراجعة سياسة الاحتفاظ والاحتياجات الأمنية، دون حذف سجلات مطلوبة للتدقيق.

## سياسة التسليم

- كل بند مكتمل يحتاج SHA ورابط تشغيل واختبار ونتيجة قابلة للتحقق.
- لا تُعتبر قاعدة البيانات أو الاستعادة أو الأدوار جاهزة لأن الاختبارات المصدرية فقط نجحت.
- لا تُضاف أنشطة حقيقية أو بيانات تجارية مصطنعة. بعد اجتياز البوابة يبدأ Pilot محدود بأنشطة يضيفها المالك بنفسه.
- لا دمج إلى `main` أو `production-release` ولا نشر Production ولا تعديل بيانات Production إلا بقرار منفصل ومحدد بعد مراجعة خطة التغيير والتراجع.
- المصطلحات المرئية المعتمدة: الزائر، المستخدم، صاحب النشاط، الإدارة. لا تغيّر أسماء الأدوار التقنية دون مراجعة مستقلة.

**بوابة القرار الحالية: `NO-GO`.** لا يوجد تاريخ إطلاق معتمد إلى أن تغلق الأدلة المذكورة وتُعتمد مراجعة مستقلة للإصدار.

## السجل التاريخي
المحتوى التالي هو نسخة قائمة الإطلاق التي راجعت الحالة في 24 ديسمبر 2026. تحتفظ به للرجوع التاريخي فقط؛ البنود والـSHAs والتقييمات الواردة فيه لا تمثل الوضع الحالي وقد تم استبدال بعضها بالأدلة أعلاه. راجع `docs/SESSION_STATE.md` و`docs/operations/HOSTING_POLICY.md` و`docs/RELEASE_PROCESS.md` للحالة التشغيلية الحالية.

---

# سجل قائمة اعتماد الإطلاق التاريخية — 24 ديسمبر 2026


**آخر مراجعة:** 24-12-2026  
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
- [ ] طلب تسجيل صاحب النشاط ينشئ فرعًا رئيسيًا نشطًا، ويحفظ `business_locations` فقط عند إرسال زوج إحداثيات كامل، ويتراجع عن السجلات التابعة عند فشل خطوة مطلوبة.
- [ ] اختبار الدورة كاملة على QA: إنشاء الأدمن أو تقديم صاحب النشاط ← فرع/موقع أساسي ← ربط اختياري ← صور ← نشر ← بحث ← صفحة عامة، مع اختبار rollback وفشل كل خطوة.

### 4. رحلتا صاحب النشاط والمستخدم
- [ ] صاحب النشاط لا يصل إلا إلى النشاط المرتبط بحسابه وبالصلاحيات الصحيحة.
- [ ] المستخدم يستكشف ويبحث ويفلتر ويفتح التفاصيل ويتواصل عبر المسارات المصرح بها.
- [ ] الزائر/المستخدم/صاحب النشاط المالك/صاحب النشاط غير المالك/الحساب المقيد تم اختبارهم.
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

## تحديث اكتشاف الأعمال اللاحقة — 2 يناير 2027

- معاينة PR #233 الحالية مبنية من `d7b981b`، لكنها لا تشمل كل ما وُجد في فرع Claude `brand/1230-223345` ولا دفعات PRs #183–#197 و#206. راجع `docs/operations/CLAUDE_VISUAL_HANDOFF_2027-01-02.md` قبل أي دمج.
- ناقص من PR #233 حتى الآن: الشريط الجانبي المنظم للإدارة على سطح المكتب، وتطابق سلوك أول لمسة للشعار مع النسخة النهائية من Claude. لا تُعد إدخال `HomeWishes` أو الهيرو الأقدم أو Manifest الأقدم.
- PRs #183/#184/#185/#186/#187/#188/#189/#191/#197/#206 لها CI ناجح على رؤوسها المصدرية، لكنها متأخرة 28–31 commit عن `develop` الحالي. يلزم دمج انتقائي/إعادة تأسيس ورصد تداخل، ثم CI جديد على كل SHA، ثم UAT للمستخدم وصاحب النشاط والإدارة.
- [ ] مراجعة روابط معاينات Claude التاريخية والمقارنة البصرية، ثم تسجيل قبول المالك على الكمبيوتر والموبايل. لا دمج تلقائي لأي دفعة ولا حذف فروع المصدر قبل إعادة الفحص.
