# EAH — سياسة QA الحالية وما قبل الإطلاق

## Latest automated checkpoint — 19 December 2026

Current `main` source SHA: `f5d672a25bf08aa59168cb96272a415288ef83d0`. Quality Gate [50495833150](https://github.com/NExB7R/EAH/actions/runs/50495833150), CodeQL [50495833213](https://github.com/NExB7R/EAH/actions/runs/50495833213), Invariants [50495833182](https://github.com/NExB7R/EAH/actions/runs/50495833182), Context Map [50495833145](https://github.com/NExB7R/EAH/actions/runs/50495833145), and Full Git History Secret Scan [50495833154](https://github.com/NExB7R/EAH/actions/runs/50495833154) all passed. Vitest: 147 files / 859 tests; read-only SQL scanner: 11/11; scan: 27 SQL files; inventory: 26 selected + 7 blocked + 1 deferred. Production npm audit: 0 vulnerabilities.

The database RLS/pgTAP job is still SKIPPED / NOT RUN. No QA or production SQL was executed. The new QA DDL job is manual-only and requires four false-default confirmations plus `EAH_RLS_TESTS_ENABLED=true` and Environment `eah-qa-ddl`; owner must configure required reviewers. QA backup/restore and a clean-install schema baseline remain unverified.

**Additional launch blocker:** the 15 December live schema audit found no `business_media_one_published_primary_per_business` partial unique index for one published primary logo/cover per activity, and no migration creating that invariant exists on current `main`. Treat first-row upload concurrency as open until a fail-closed duplicate preflight, QA-only migration and concurrent test are approved and completed. The production database was not re-read for this index during this source-only checkpoint.

---


**آخر تحديث:** 19 ديسمبر 2026  
**الحالة:** **NO-GO** لأول نشاط حقيقي أو نشر عام.

## 1. حظر البيانات التجريبية

قرار المالك نافذ على كل البيئات، بما فيها مشروع QA المستقل:

- ممنوع إنشاء أي حساب Auth وهمي/مؤقت أو Profile اختبار.
- ممنوع إدخال أنشطة أو عروض أو طلبات أو فروع أو وسائط أو تعليقات أو أي Fixtures تطبيقية، حتى داخل معاملة تنتهي بـ`ROLLBACK`.
- ممنوع Seeder وCleanup وRegistry وE2E الذي ينشئ حسابات أو بيانات.
- لا تستخدم حسابًا حقيقيًا كبديل للاختبار، ولا تغيّر بياناته أو دوره أو نشاطه.
- لا ترفع ملفات إلى Storage أو Cloudinary لأغراض الاختبار.

أي اختبار يحتاج صفًا تطبيقيًا غير موجود يجب أن يبقى **NOT VERIFIED**. لا تُنشئ بيانات وهمية لتجميل نتيجة الاختبار.

## 2. ما المسموح حاليًا

المسموح هو الفحص الذي لا يغيّر مخططًا أو بيانات:

- قراءة Supabase project/migration/catalog/Advisor metadata.
- استعلامات `SELECT` فقط على قاعدة الإنتاج، من دون لمس بياناتها.
- مراجعة المصدر والـRLS policies وgrants وتعريفات RPC.
- اختبارات SQL تقرأ كتالوج PostgreSQL وتستخدم `SET LOCAL ROLE` أو JWT claims مؤقتة فقط، بشرط ألا تُدخل أو تحدّث أو تحذف صفوفًا تطبيقية وألا تنفذ DDL أو تغيّر grants.
- اختبارات الكود وStatic analysis وBuild التي لا تتصل بقاعدة حقيقية.

**الاختبار الكتالوجي لا يثبت سلوك الصفوف الفعلي.** سيظل اختبار عزل الصفوف وعمليات الواجهة غير متحقق إذا كان إثباته يتطلب بيانات غير موجودة.

## 3. وضع مشروع QA

المشروع المنفصل `eah-qa` ذو Project Ref `qtuiklyvlboazwcgyvoz` يظهر في metadata بتاريخ 19 ديسمبر بحالة `ACTIVE_HEALTHY` على PostgreSQL `17.12.0.002` في `eu-central-1`. لكن استعلامات SQL/catalog فشلت في المصادقة بحساب `supabase_read_only_user`، لذلك Schema الحالي غير متحقق. آخر فحص لمحتوى القاعدة بتاريخ 16 ديسمبر وصف مخطط التطبيق بأنه فارغ وامتداد pgTAP غير مثبت؛ لا تعتبر خطأ مصادقة موصل القراءة دليلًا على توقف المشروع.

لا DDL ولا ترحيلات على QA قبل استيفاء كل الآتي:

1. Backup خاص بمشروع QA نفسه، مع manifest وبصمات SHA-256.
2. Restore drill موثق يثبت أن النسخة قابلة للاستعادة.
3. Schema baseline كامل وقابل لإعادة الإنشاء من قاعدة فارغة، بعد مصالحة تاريخ الترحيلات.
4. مراجعة ترتيب migrations واعتماد آثارها على QA.
5. موافقة صريحة على عملية DDL المحددة.

ملف `qa:backup:prelaunch` الحالي موجّه إلى قاعدة EAH الأساسية؛ ليس Backup لمشروع QA، ولا يجوز استخدام EAH كهدف Seeder أو اختبار. كما أن الـmanifest الحالي يحصر النطاق في application schema/public data ويضع `auth_and_storage_included: false`. تفاصيل CLI dump أدناه يجب أن تُراجع قبل اعتبار أي نسخة شاملة.

### نطاق النسخة الاحتياطية ودليل الاستعادة

لا تعتبر نسخة QA مكتملة لمجرد نجاح `supabase db dump`. الـmanifest الموجود في `backup-prelaunch.mjs` يحدد صراحةً أن نطاق النسخة هو مخطط التطبيق وبياناته العامة لقاعدة EAH الأساسية، ويضبط `auth_and_storage_included: false`. هذه ليست أداة Backup لمشروع QA.

مرجع Supabase الحالي للـCLI يوضح أن تصدير المخطط الافتراضي يستبعد مخططات المنصة المُدارة مثل `auth` و`storage`. ودليل الاستعادة الحالي يوضح اختلاف بيانات Auth عن تعريفات المخطط، بينما ملفات Storage نفسها منفصلة عن بيانات PostgreSQL. يجب تسجيل إصدار CLI الدقيق والأوامر ونطاق الملفات والاستثناءات في manifest، ثم التحقق من Auth وسياسات/Triggers المخصصة وملفات Storage كلٌ على حدة بحسب ما يحتاجه المشروع، دون إنشاء أي حساب أو ملف جديد. لا تسمّ النسخة كاملة قبل أن يثبت Restore drill استعادة كل المكونات المطلوبة.

المراجع الرسمية: https://supabase.com/docs/reference/cli/supabase-db-dump وhttps://supabase.com/docs/guides/self-hosting/restore-from-platform

مصفوفة تغطية الاختبارات كاملةً: `docs/operations/RLS_TEST_COVERAGE_MATRIX_2026-12-19.md`.

## 4. اختبارات RLS وpgTAP

المسار الحالي في `.github/workflows/quality.yml` منفصل عن Quality Gate للتطبيق:

- تشغيل قاعدة البيانات مشروط بمتغير المستودع `EAH_RLS_TESTS_ENABLED=true`، ولا يجوز تفعيله حاليًا.
- يتطلب `EAH_QA_ALLOWED_PROJECT_REF` و`SUPABASE_DB_URL` المطابقين لمشروع QA المنفصل. الحارس يرفض مشروع EAH الأساسي وأي وجهة غير مطابقة.
- تسلسل CI يحتوي على 46 ملف SQL أمنيًا/تصحيحيًا لقاعدة لديها Schema التطبيق بالفعل؛ **ليس** clean-install baseline.
- بعد إعادة التنظيم أصبح أمر pgTAP يشغّل 26 اختبار pgTAP فقط، كلها اجتازت فحصًا ساكنًا يمنع DML/DDL وتغيير الصلاحيات. ويفحص الحارس أيضًا `rls-audit.sql` قبل تشغيله.
- أضيف `security-boundary-catalog.test.sql` ويحتوي 83 assertion كتالوجية عن السياسات والأدوار وgrants وRPCs؛ لا ينشئ أي صف تطبيقي.
- جرى توحيد مساعد الرؤية إلى `private.is_public_non_qa_business(uuid)`. يجب إنشاء المساعد الخاص قبل ترحيلات parent/child التي تستخدمه؛ لا تُنشئ نسخة public منه.
- سبعة اختبارات قديمة تكتب Fixtures أو تحاول DML تم استبعادها من المسار الآلي ووُسمت بأنها Legacy/Do Not Execute: `rls.test.sql`, `business-media-sync.test.sql`, `public-qa-fixture-boundary.test.sql`, `profiles-self-only-read.test.sql`, `start-chat-qa-boundary.test.sql`, `business-direct-read-role-boundary.test.sql`, `branch-location-qa-visibility.test.sql`.

فحص المصدر الساكن للـ26 اختبارًا أعاد **0 أوامر كتابة/DDL**. هذا ليس تشغيلًا لـpgTAP، ولا اجتيازًا حيًا لـRLS. لم تُطبق migrations ولم تُنفذ الاختبارات على QA أو الإنتاج.

### قفل تشغيل DDL داخل GitHub Actions

تم تقوية مسار قاعدة البيانات حتى لا يعمل تلقائيًا مع أي Push على `main`:

- تشغيل RLS/pgTAP الذي يطبق الترحيلات أصبح يدويًا فقط عبر `workflow_dispatch` على `main`.
- يلزم اختيار أربع موافقات منفصلة، وكلها Boolean وDefault=false: اعتماد تغيير Schema، تأكيد Backup/Restore لمشروع QA، تأكيد Schema Baseline ومصدر الترحيلات، وموافقة المالك على عملية DDL المحددة.
- يظل متغير `EAH_RLS_TESTS_ENABLED=true` مطلوبًا، ويستخدم الـJob بيئة GitHub باسم `eah-qa-ddl`.
- يجب على المالك ضبط Required reviewers وحماية البيئة من GitHub Settings قبل السماح بأي تشغيل. وجود اسم Environment في YAML وحده لا يثبت أن المراجعين مضبوطون.
- حارس SQL الجديد واختباراته يعززان اكتشاف أوامر الكتابة، لكنهما لا يغنيان عن مراجعة أي دوال تُستدعى من SELECT ولا يثبتان سلوك RLS على صفوف حقيقية.

التعديل البرمجي لا يعني تشغيل قاعدة QA. لا تُفعّل المتغير ولا تختَر التأكيدات ولا تشغّل DDL قبل تنفيذ Backup/Restore وSchema Baseline والمراجعة والموافقة الصريحة على التشغيل المحدد. لا يزال RLS/pgTAP **NOT RUN / NOT VERIFIED** حتى نجاح تشغيل معتمد على QA.

## 5. حقائق الإنتاج الحالية

- تاريخ migrations الحي يحوي 104 إصدارًا وآخره `20261211110948`.
- توجد 9 migrations تطبيقية لاحقة في Git غير مسجلة في تاريخ الإنتاج؛ يجب اختبارها على QA قبل اعتماد أي خطة Production.
- لا تزال حدود القراءة المباشرة لجدول `businesses` وقراءة الفروع/المواقع وكتابة المحادثات تحتاج تطبيق الإصلاحات المراجعة والتحقق منها.
- كل 85 جدولًا عامًا ظهر عليها RLS مفعّل، لكن ذلك وحده لا يثبت سلامة السياسات أو صلاحيات الأعمدة/RPC.
- لا تنفيذ DDL/DML أو migrations على الإنتاج في هذه المرحلة.

راجع التقرير المؤرخ: `docs/operations/READ_ONLY_LAUNCH_SECURITY_RECHECK_2026-12-19.md`.

## 6. Vercel والاستضافة

- فريق Vercel المرتبط بـEAH ما زال على Hobby؛ لا تستخدمه لاستضافة نشاط تجاري قبل خطة مؤهلة أو تأكيد مكتوب من Vercel.
- آخر Production deployment ظاهر يعود إلى 14 نوفمبر 2026 وعلى commit قديم، ولا يمثل الكود الحالي.
- Preview يحتوي عنوان QA ومفتاح النشر العام ومرجع QA، لكنه يفتقد مفتاح Service Role مستقلًا خاصًا بـQA. حارس `next.config.ts` و`preview-safety.ts` يرفض Preview دون هذا المفتاح. لا تُضعف الحارس ولا تنقل مفتاح الإنتاج إلى Preview.
- لا تنشئ Preview أو Production deploy قبل Backup/Restore وتهيئة QA وموافقة الاستضافة التجارية وحماية الوصول.

## 7. بوابة أول نشاط حقيقي

لا تضف أول نشاط حقيقي حتى تتحقق جميع الشروط:

1. إغلاق نتائج تدقيق الخصوصية والكتابة في الإنتاج عبر مسار QA آمن ومراجع.
2. إثبات RLS والـRPCs والـgrants، دون إنشاء حسابات أو بيانات وهمية.
3. اعتماد clean schema baseline وBackup/Restore لمشروع QA.
4. تثبيت صلاحيات GitHub والخصوصية والوصول.
5. حسم أهلية Vercel التجارية وإعداد Preview معزول ومحمي.
6. نجاح CI الحالي، ثم فحص بصري حقيقي للنسخة المعتمدة.

**الحالة الحالية: لا تضف نشاطًا بعد.** نجاح اختبارات الكود لا يُساوي جاهزية قاعدة البيانات أو الإطلاق.


### Business-media first-upload concurrency — source and live catalog recheck (19 Dec 2026)

- A read-only production query returned 0 rows in `business_media` and 0 duplicate published logo/cover groups. The existing image-column sync trigger and public SELECT policy are present.
- The partial unique index `business_media_one_published_primary_per_business` is absent. The table has RLS enabled; `anon` has no DML grants, but `authenticated` still has table-level INSERT/UPDATE/DELETE grants despite no matching write RLS policy. Code search found writes only in the admin/merchant server routes using the service-role client after identity/ownership checks; other data-layer uses are reads.
- The catalog-only test was expanded from 83 to 87 assertions to lock in the required partial index, browser-role write revocations, public media policy and hardened trigger. This is a source expectation only; live RLS/pgTAP remains NOT RUN.
- No migration is present to create the index or revoke the extra grants. The Supabase CLI needed to generate the migration was unavailable in this session, so no filename was invented. Do not apply a hand-written or unreviewed DDL change to production. The QA backup/restore, canonical schema baseline, CLI-generated QA migration and concurrent first-logo/cover validation are still required.
