# EAH — بوابة الجاهزية الحالية للإطلاق
**Snapshot:** 2 January 2027 (Cairo); read-only recheck of GitHub, Vercel and Supabase. This checklist is a launch gate, not release authorization.
**آخر تحقق:** 1 يناير 2027 — القاهرة  
**الحالة:** `NOT READY — NO-GO`  
**الحكم:** لا نضيف أنشطة حقيقية جديدة ولا نفتح التسويق العام ولا نطلق Production حتى إغلاق بوابات البيانات والأمان والاستعادة والنشر والقبول التشغيلي أدناه.

Production يحتوي سجلات وحساب Auth واحدًا وبيانات إعدادات وتشغيل سابقة؛ يجب الحفاظ عليها. هذا لا يثبت استقبال مستخدمين أو أصحاب أنشطة خارجيين، ولا يبرر اعتبار السجلات بيانات تجريبية أو حذفها. هذه القائمة لا تمنح إذنًا بتعديل قاعدة إنتاج أو تغيير إعدادات استضافة أو نشر.

## الحالة المعتمدة حاليًا

- **GitHub:** `develop` latest checkpoint is `19811d85629f989d687dbdb9b2dda13ee245d6f6` (docs only); the latest runtime code merge is PR #228 at `1a9d8e24f4066f359e71d0bf909ed708574f88ff`, whose five post-merge push workflows all passed. `main` is `ed47039ed19b940731df2715673eb4a89469d111`; `production-release` is `f92a5b50b627660ef4036adff4fec152583530bc`. `develop` is 62 commits ahead / 7 behind `main` (diverged); `main` is 7 commits ahead / 0 behind `production-release`. PR #230 remains Draft. Do not merge the divergent develop history wholesale or deploy as a side effect of Git promotion.
- **قاعدة QA:** المشروع `qtuiklyvlboazwcgyvoz` نشط على PostgreSQL 17.12 ويحتوي 85 جدولًا عامًا مع RLS مفعّل عليها. لكن سجل Supabase migrations فارغ، وجدول `supabase_migrations.schema_migrations` غير موجود، و`qa-baseline/manifest.json` حالته `NOT_READY`. مصدر المخطط وسلسلة الهجرات غير مثبتين. لا تُجرِ DDL أو استعادة استبدالية على QA الحالي.
- **قاعدة Production:** المشروع `npmpiivmdksdirrumbmt` نشط ويحتوي 114 migration مسجلة؛ أحدث نسخة مسجلة `20261227022707`. مقارنة `develop` عند `4831fec253ef276b924ae4afc0e290685f65f63a` وجدت 34 ملف SQL مؤرخًا: 21 نسخة/اسمًا مطابقًا في ledger و13 غير مسجلة. هذا لا يعني أن آثار الـ13 غائبة كلها؛ تمت مطابقة آثار عدة منها حيًا كما هو موضح أدناه. جرد 1 يناير وجد حساب Auth واحدًا وسجلات إعدادات/تشغيل، لكنه لا يثبت وجود مستخدمين خارجيين أو نشاط تجاري فعلي. تعامل مع كل السجلات الحالية كبيانات تشغيلية يجب الحفاظ عليها. لا تستخدم Production للاختبارات أو بيانات التجربة أو التنظيف.
- **صلاحيات الجداول الحالية والمستقبلية:** فحص حي لـ85 جدولًا عامًا في Production وجد `MAINTAIN` لـ`anon` على 75 جدولًا ولـ`authenticated` على 77، كما يملكان `TRUNCATE` و`TRIGGER` على 8 جداول لكل منهما. Default ACL الخاصة بدور `postgres` في `public` تمنح امتيازات مماثلة لكائنات مستقبلية. هجرة ACL المصدرية غير مسجلة في Production؛ لا يُعد ذلك استغلالًا مباشرًا عبر PostgREST، لكنه بوابة least-privilege مفتوحة.
- **Default privileges في نموذج Supabase:** `supabase_admin` يحمل إعدادات افتراضية واسعة على كائنات `public` المستقبلية، وهو سلوك موصوف في وثائق Supabase ولا يثبت وحده وجود استغلال أو تجاوز RLS. يجب التحقق من إعداد Data API **Automatically expose new tables**، وقابلية الوصول الفعلية للجداول الجديدة، وامتيازات `TRUNCATE`/`TRIGGER`/`MAINTAIN` المتبقية. هجرة #219 تستهدف كائنات `postgres` فقط ولا تغيّر الإعدادات الداخلية المُدارة. لا نعدّ البوابة مغلقة قبل إثبات الإعدادات واختبار كائن مؤقت معزول.
- **مخطط private:** في QA وProduction، صلاحية `USAGE` على `private` ممنوحة لـ`anon` و`authenticated`، ولم يظهر منح مباشر على `private.phone_search_hmac_keys`. فحص الكتالوج والصلاحيات في 1 يناير أثبت أن RLS مفعّل على الجدول في Production (`FORCE RLS` معطّل، صف واحد موجود)، لكنه معطّل في QA (`FORCE RLS` معطّل، الجدول فارغ). لا يملك `anon` أو `authenticated` أو `service_role` صلاحيات مباشرة على الجدول في أي من المشروعين. إعداد PostgREST للمخططات المكشوفة ما زال غير مثبت؛ `USAGE` وحده لا يثبت الوصول عبر API.
- **هجرة الهاتف الخاصة:** QA ما زال لديه RLS معطّلًا على جدول HMAC، ويظهر تحذير RLS-disabled من Supabase، مع غياب منح مباشر للمتصفح والجدول فارغ. Production لديه RLS مفعّل بالفعل وصف واحد؛ لا تفترض أن تطبيق #214 مطلوب هناك. اختبر اختلاف QA ضمن نسخة PostgreSQL مؤقتة قبل أي تغيير دائم.
- **اختلاف قفل سجل النشاط في المحادثات:** `start_chat(uuid,text)` في QA يقفل سجل النشاط الأب `FOR SHARE` قبل إنشاء المحادثة؛ Production لا يطبق هذا القفل، رغم أن الدالة تحتوي `ON CONFLICT`/قفلًا لسجل المحادثة وتفحص النشر وبادئات QA. بصمة QA `95f31574cceae3dd21205810f5acfbdd30b9fbe752d6cb0f7e363086e352470b` وProduction `6089302a3ac10dd40dfe3168ae4b4b6d6b50d4f812b0f7ce6cdb495d1dcc55d3`. هجرة `20261224120000_lock_business_parent_during_chat_creation.sql` موجودة في `develop` وغير مسجلة في Production؛ اختبر تزامن تغيير النشر/slug مع أول محادثة على Restore مؤقت قبل أي ترقية.
- **الآثار الحية للهجرات غير المسجلة:** ثبت وجود عدة آثار منها في Production رغم غياب أرقامها عن ledger: صلاحيات service_role للقراءة من badge/standing، الفهارس الثلاثة، حدود دعوات الشراكة ومراجعة promo والتقارير، سحب كتابة المتصفح على chats/messages وorder_requests مع trigger تحقق نشط، وحدود `start_chat` للأنشطة المنشورة/غير التجريبية. لا يُعاد تطبيق أي منها بناءً على ledger وحده.
- **سياسات child resources:** `branches_public_read` (roles public) و`bl_read_public` (anon) لا تستعملان `private.is_public_non_qa_business`. كذلك `bl_read_owner_admin` لـ`authenticated` يسمح بقراءة مواقع أي نشاط منشور، لا المالك/الإدارة فقط؛ لذلك قد يرى المستخدم المسجّل مواقع نشاط QA/demo إذا نُشر بالخطأ. دالة الاستبعاد موجودة في Production وتستبعد `qa-test-%` و`demo-%` و`eah-qa-test-%`. Production حاليًا لديه 0 businesses/branches/locations، لذا لم تظهر صفوف مكشوفة، لكن يجب توحيد السياسات حول الدالة مع إبقاء وصول المالك/الإدارة واختبارها على هدف معزول قبل أول onboarding أو نشر نشاط.
- **استعادة البيانات:** لم يثبت Restore كامل لـDatabase + Auth + Storage objects + إعدادات الخدمات. مسار PR #225 يستهدف نسخة schema-only على PostgreSQL 17 مؤقتة، ولم يتم تشغيله. وهو ليس اختبار استعادة كاملًا.
- **Vercel:** الفريق على Hobby، وواجهة المشروع تعيد `live=false`، و`web/vercel.json` ما زال يقفل Git deployments. أحدث READY ظهر من `brand/1230-223345` وهدفه غير محدد؛ Deployments قديمة من `main` تحمل `target: production` ولم يظهر Deployment من `production-release`. إعداد Production Branch في Dashboard غير مثبت من واجهة القراءة. لا تفتح النشر قبل مطابقة هذا المسار.
- **مراقبة التوفر:** PR #227 يضيف فحص Liveness مجدولًا عبر GitHub Actions، وليس مزود مراقبة مستقلًا أو جاهزية Supabase. SSO في Vercel يحمي عناوين `*.vercel.app` الحالية، ولم يظهر نطاق مخصص؛ لذلك لا يوجد هدف عام غير محمي مثبت، ولم يُضبط `EAH_MONITOR_BASE_URL` ولم يبدأ الفحص.
- **التجربة الفعلية:** لا يوجد قبول موثق لكل رحلات الأدوار على QA ولا اختبار بصري حقيقي على الهواتف للأعمال التصميمية #204/#206. نجاح Public UI Smoke لا يغطي تسجيل الدخول أو الأدوار أو الرفع أو الدفع أو PWA المثبت.
- كما أن اتصال QA ما زال يقبل `postgres` المميز ولم تثبت أقل صلاحيات. فحص الأدوار أثبت أن `supabase_read_only_user` يمتلك `BYPASSRLS` وعضوية `pg_read_all_data` وصلاحية قراءة profiles وaudit_logs وجدول HMAC الخاص؛ لا تستخدمه بدل postgres لهذا الغرض. `authenticator` عضو في `service_role` وليس حساب قراءة معزولًا، و`pgbouncer` لا يملك grants كافية. يلزم دور قراءة كتالوج/مخطط مستقل، موثّق الصلاحيات، وبموافقة مالك QA قبل التشغيل. لا دمج ولا dispatch ولا GO.


**قرار توحيد مسار استعادة QA:** المقترحات القديمة #166 و#180 و#209 أُغلقت مع توضيح سبب الاستبدال، دون حذف فروعها أو تشغيل Workflows. #166 كان ينقل roles/schema/data من QA إلى runner؛ #180 كان مسار schema-only أقدم وموجّهًا إلى `main`؛ #209 كان نسخة وسيطة. #225 هو المسار الوحيد الحالي: ثلاثة ترحيلات مرتبة (سياسات child resources، HMAC RLS، public ACL) واختبارا pgTAP catalog-only. كل فحوص CI الخمسة نجحت على الرأس `0dd7e840737d5e9072e1f943cb55a16a555f5343` (164 ملف اختبار / 937 اختبارًا)، لكن DB companion = `NOT RUN` ولم يحدث restore أو pgTAP أو migration. الـWorkflow يطابق Environment عبر `main`، ويثبت `source_sha` ويتحقق من وجوده في تاريخ `develop`؛ لكنه ما زال داخل PR يستهدف `develop` ولا يظهر من Actions الافتراضي قبل ترقية مستقلة معتمدة إلى `main`. لا يوجد حساب دخول حالي مناسب لتصدير المخطط فقط؛ `postgres` مميز، و`supabase_read_only_user` يقرأ بيانات التطبيق ويتجاوز RLS، و`authenticator` يمكنه تبديل الدور إلى `service_role`. لذلك لا dispatch ولا تغيير credentials حتى اعتماد دور catalog-only من المالك. لا يوجد Restore مثبت حتى الآن.
- **تحديث نطاق #225:** أصبح الـdrill يختبر ثلاثة ترحيلات على النسخة المؤقتة فقط وبالترتيب: سياسات الفروع/المواقع واستبعاد QA/demo، ثم HMAC RLS، ثم public ACL. أول ترحيل يحتوي خمس assertions كتالوجية داخل `DO` ولا ينشئ fixtures؛ ما زالت مجموعتا pgTAP catalog-only كما هما. لا يشغّل هذا التعديل الـWorkflow ولا يكتب إلى QA أو Production.

## بوابات الإطلاق المطلوبة

- **Private UI Preview available:** Vercel deployment `https://eah-b8cbybql8-eah-74a0.vercel.app` is `READY` from PR #228 exact head `546ee33bd72e47ea69b1547925e2ef82cbed3fff`, with SSO protection. It includes the same application code now merged into `develop`; it is still a private review deployment, not the public/Production service. Visual review on small phones, authenticated user / صاحب النشاط / الإدارة journeys and accessibility acceptance are still outstanding.
- [ ] **قبول رحلات الأدوار والواجهات:** لا يوجد قبول موثق على Preview/QA موثّق للأدوار الحقيقية. تتطلب PRs #183–#187 جلسات اختبار منفصلة للمستخدم، وصاحب النشاط، والإدارة مع حالة محفوظة فعلية، ثم مراجعة بصرية على أصغر هاتف ولقطات قبل/بعد. Public UI Smoke لا يغطي المصادقة أو قواعد البيانات.
- [ ] **هوية PWA والتصميم العام:** راجع PR #170 و#190 على Preview قبل الترقية: الهيدر/الفوتر/القوائم، التباعد، ملفات favicon/manifest/maskable، Android/iOS install/share previews، وحالات prefers-reduced-motion.

### P0 — الأمن وسلامة البيانات
- [ ] **حوكمة Git (P0):** `main`, `develop` and `production-release` remain `protected=false`; repository Rulesets are empty. Current PR inventory: 29 open (25 Draft, 4 Dependabot updates). PR #230 is deliberately Draft; it must not merge ahead of the verified #228 UI correction and preview/role/device acceptance. PR #229 remains isolated to the highly diverged legacy Preview branch; PR #177 is an unreviewable mixed batch to `main`. Require owner-enabled branch protection, mandatory reviews and CI, and no force-push/deletion before routine release operations.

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
