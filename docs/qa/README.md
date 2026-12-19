# EAH — سياسة QA الحالية وما قبل الإطلاق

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

المشروع المنفصل `eah-qa` ذو Project Ref `qtuiklyvlboazwcgyvoz` موجود في سجل المشاريع. آخر قراءة موثقة في 16 ديسمبر رأت مخطط التطبيق فارغًا وامتداد pgTAP غير مثبت. في 19 ديسمبر لم أستطع إعادة التحقق من SQL endpoint عبر الاتصال المتاح بسبب فشل مصادقة قاعدة البيانات/حالة عدم توافر Advisor؛ لذلك لا أصفه بأنه جاهز أو أحكم بأنه محذوف.

لا DDL ولا ترحيلات على QA قبل استيفاء كل الآتي:

1. Backup خاص بمشروع QA نفسه، مع manifest وبصمات SHA-256.
2. Restore drill موثق يثبت أن النسخة قابلة للاستعادة.
3. Schema baseline كامل وقابل لإعادة الإنشاء من قاعدة فارغة، بعد مصالحة تاريخ الترحيلات.
4. مراجعة ترتيب migrations واعتماد آثارها على QA.
5. موافقة صريحة على عملية DDL المحددة.

ملف `qa:backup:prelaunch` الحالي موجّه إلى قاعدة EAH الأساسية؛ ليس Backup لمشروع QA، ولا يجوز استخدام EAH كهدف Seeder أو اختبار. كما أن الـmanifest الحالي يحصر النطاق في application schema/public data ويضع `auth_and_storage_included: false`. تفاصيل CLI dump أدناه يجب أن تُراجع قبل اعتبار أي نسخة شاملة.

43: A backup made for QA must not be declared complete merely because `supabase db dump` returned successfully. The existing `backup-prelaunch.mjs` manifest explicitly scopes itself to the primary EAH application schema/public data and sets `auth_and_storage_included: false`; it is not the QA backup tool.

Supabase's current CLI reference says the default schema dump excludes managed schemas such as `auth` and `storage`, while the current platform restore guide distinguishes schema definitions from data rows and describes Auth data in its example. Storage file objects are separate from database metadata. Record the exact CLI version, commands, dump contents, and exclusions in the manifest; separately verify Auth data/custom policies/triggers and Storage objects as applicable, without creating any new QA accounts or files. Do not call this a complete backup until the restore drill proves every required component.

Official docs: https://supabase.com/docs/reference/cli/supabase-db-dump and https://supabase.com/docs/guides/self-hosting/restore-from-platform

## 4. اختبارات RLS وpgTAP

المسار الحالي في `.github/workflows/quality.yml` منفصل عن Quality Gate للتطبيق:

- تشغيل قاعدة البيانات مشروط بمتغير المستودع `EAH_RLS_TESTS_ENABLED=true`، ولا يجوز تفعيله حاليًا.
- يتطلب `EAH_QA_ALLOWED_PROJECT_REF` و`SUPABASE_DB_URL` المطابقين لمشروع QA المنفصل. الحارس يرفض مشروع EAH الأساسي وأي وجهة غير مطابقة.
- تسلسل CI يحتوي على 46 ملف SQL أمنيًا/تصحيحيًا لقاعدة لديها Schema التطبيق بالفعل؛ **ليس** clean-install baseline.
- بعد إعادة التنظيم أصبح أمر pgTAP يشغّل 26 ملف اختبار فقط، كلها اجتازت فحصًا ساكنًا يمنع DML/DDL وتغيير الصلاحيات. ويفحص الحارس أيضًا `rls-audit.sql` قبل تشغيله.
- أضيف `security-boundary-catalog.test.sql` ويحتوي 83 assertion كتالوجية عن السياسات والأدوار وgrants وRPCs؛ لا ينشئ أي صف تطبيقي.
- جرى توحيد مساعد الرؤية إلى `private.is_public_non_qa_business(uuid)`. يجب إنشاء المساعد الخاص قبل ترحيلات parent/child التي تستخدمه؛ لا تُنشئ نسخة public منه.
- سبعة اختبارات قديمة تكتب Fixtures أو تحاول DML تم استبعادها من المسار الآلي ووُسمت بأنها Legacy/Do Not Execute: `rls.test.sql`, `business-media-sync.test.sql`, `public-qa-fixture-boundary.test.sql`, `profiles-self-only-read.test.sql`, `start-chat-qa-boundary.test.sql`, `business-direct-read-role-boundary.test.sql`, `branch-location-qa-visibility.test.sql`.

فحص المصدر الساكن للـ19 ملفًا أعاد **0 أوامر كتابة/DDL**. هذا ليس تشغيلًا لـpgTAP، ولا اجتيازًا حيًا لـRLS. لم تُطبق migrations ولم تُنفذ الاختبارات على QA أو الإنتاج.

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
