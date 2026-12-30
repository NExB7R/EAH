# EAH — بيئة الاختبار قبل الإطلاق

> **آخر حالة موثقة — 2026-12-30:** مشروع QA `qtuiklyvlboazwcgyvoz` نشط على PostgreSQL 17.12 ويحتوي **85 جدول تطبيق في public وعلاقة تطبيق واحدة في private**. لكن سجل migrations الخاص بالتطبيق فارغ، و`web/supabase/qa-baseline/manifest.json` ما زال `NOT_READY`، ومصدر المخطط/بصماته وRestore إلى PostgreSQL 17 معزول غير مثبتة. لذلك تظل اختبارات قاعدة البيانات وRLS/pgTAP **NOT RUN / SKIPPED**، وتظل QA مجمدة: لا DDL أو migrations أو ACL/RLS أو pgTAP أو E2E يكتب بيانات أو Fixtures. هذه الحالة تُحدّث أعلاه وتُقدّم على كل اللقطات التاريخية أدناه التي تصف QA بأنها بلا جداول تطبيق؛ لا تستنتج من وجود الجداول أن مصدرها أو ترتيب migrations موثوق.


> **تحديث نافذ — 2026-12-19:** قرار المالك يمنع إنشاء أي Auth users أو أنشطة أو عروض أو طلبات أو Fixtures اختبارية. لا تشغّل Seeder أو Cleanup أو Playwright/E2E أو متغيرات تفعيل الـSeed القديمة. تم تعطيل Seeder من نقطة دخوله، وWorkflow الـE2E يتوقف قبل تحميل أي مفاتيح أو تثبيت المتصفح. أي تعليمات تاريخية متبقية في هذا الملف أدناه لا تمنح إذنًا للتنفيذ.


> **قرار أمني نافذ — 2026-12-19:** مشروع QA المستقل موجود باسم `eah-qa`، لكنه ليس بيئة اختبار جاهزة. لا Backup/Restore موثقة ولا schema baseline معتمدة؛ لذلك تبقى كل عمليات DB writes وMigrations وpgTAP متوقفة. ويُمنع إنشاء الحسابات والأنشطة والـFixtures الوهمية في أي مشروع، كما أُزيلت أدوات Seed/Cleanup/E2E.

## تحديث QA ومطابقة صلاحيات الجداول الافتراضية — 23 ديسمبر 2026

مشروع `eah-qa` نشط على PostgreSQL 17.12، لكن لا توجد فيه علاقات أو دوال EAH داخل `public` أو `private` ولا سجلات migrations للتطبيق. مخططات Supabase الداخلية المُدارة ما زالت موجودة. لا يوجد QA Backup/Restore أو clean-install Schema Baseline قابل لإعادة الإنشاء.

فحص `pg_default_acl` للقراءة فقط وجد أن `postgres` يمنح أدوار المتصفح كل امتيازات الجدول الثمانية افتراضيًا في QA، بينما Production يمنحها فقط `MAINTAIN/TRUNCATE/TRIGGER`. عالج هذا الفرق في QA قبل إنشاء أول جدول تطبيق؛ لا تشغّل workflow الحالي لأنه يطبق DDL.

Default ACL الخاصة بـ`supabase_admin` مُدارة من Supabase ولا يستطيع `postgres` تعديلها. لا توجد حاليًا جداول أو دوال عامة مملوكة لهذا الدور في أي من البيئتين؛ حافظ على الامتدادات والكائنات المُدارة خارج `public`. QA تفتقد `pgtap` و`fuzzystrmatch` وإصدار `supabase_vault` أحدث patch من Production؛ لم يتم تغيير أي امتداد.

على المصدر `d1de9f8)، اختبار الكتالوج يخطط 111 assertion؛ Quality Gate وCodeQL وInvariants وContext Map وFull Git History Secret Scan نجحت. DB companion ما زال `NOT RUN` وRLS/pgTAP `SKIPPED`; لم تُنفذ assertions على قاعدة حية. لم تحدث أي grants أو defaults أو schema أو data أو extension تغييرات.

## إيقاف one-off تاريخي — 21 ديسمبر 2026

ملف `docs/migrations/2026-09-25-normalize-profiles.sql` كان يحدّث بيانات ملفات شخصية ويضيف دورًا لمعرّف حساب اختبار ثابت. تم تحويله إلى stub يرفع استثناء، مع `END;` سليم. لا تُعد تشغيله، ولا يُعتبر جزءًا من clean-install bootstrap. اختبار `qa:test` يحرس هذا الملف مع ملفي التحقق وخمسة ملفات rollback (8 مسارات صريحة).

## جرد ملفات SQL — 21 ديسمبر 2026

الجرد الكامل للشجرة يحتوي 196 ملف SQL: 112 في `docs/migrations/`، و30 في `web/supabase/migrations/`، و35 اختبارًا في `web/supabase/tests/`، و20 ملف SQL تاريخيًا معطلًا (19 ancillary + ملف one-off ضمن docs/migrations) في `docs/qa/` و`docs/rollback/` و`docs/seeds/`. هذه القائمة ليست خط أساس قابلًا للتنفيذ. راجع [SQL Baseline Inventory](./operations/SQL_BASELINE_INVENTORY_2026-12-21.md) و[Database Migration Ledger](./DATABASE_MIGRATION_LEDGER.md).

## آخر تحديث اتصال QA — 21 ديسمبر 2026

نجح اتصال Supabase integration في فحوص كتالوج للقراءة فقط على المشروع المستقل `eah-qa`. قاعدة التطبيق `public` فارغة: صفر جداول وViews وFunctions وSequences وPolicies، ولا سجل migrations؛ كما أن Auth users/identities وStorage buckets/objects تساوي صفرًا. PostgreSQL 17.12 وحالة المشروع ACTIVE_HEALTHY.

اتصال `psql` من شبكة جهاز التطوير لا يصل إلى Session Pooler على 5432 أو Transaction Pooler على 6543 (TCP timeout). لوحة Network Restrictions تسمح بجميع عناوين IP؛ لا تغيرها ولا تكرر Reset لكلمة المرور بسبب هذا الخطأ. فشل TCP يحدث قبل مصادقة PostgreSQL.

هذا يتيح متابعة الاستعلامات الإدارية الموثّقة للقراءة فقط، لكنه لا يوفر `pg_dump` ولا Backup قابلًا للاستعادة. لا DDL أو DML أو migrations أو pgTAP حتى اكتمال Backup/Restore وخط أساس Schema. راجع [تقرير اتصال QA](./operations/QA_CONNECTIVITY_RECHECK_2026-12-21.md).

## الواقع المسجل لقاعدة EAH الأساسية

- آخر قراءة موثقة: Project Ref الأساسي هو `npmpiivmdksdirrumbmt` وحالته `ACTIVE_HEALTHY`.
- القراءة السابقة سجلت 50 نشاطًا و10 عروض؛ الأنشطة الموجودة تاريخية وتجريبية. لا تعتبرها دفعات QA جديدة ولا تحذفها أو تعدلها بناءً على البادئة.
- جدولا Registry `public.eah_qa_fixture_batches` و`public.eah_qa_fixture_records` لم يكونا موجودين وقت آخر فحص.
- نُفذت migrations أمنية محددة على قاعدة EAH خلال نافذة موافقة سابقة بتاريخ 2026-12-11؛ راجع أحدث إدخالات `docs/SECURITY.md` و`docs/ERROR_REGISTER.md`. هذا لا يثبت سلامة كل حدود RLS. وظيفة RLS في CI مشروطة بمتغير `EAH_RLS_TESTS_ENABLED=true`، وتظل معطلة حتى Backup/Restore وSchema Baseline وموافقة DDL المنفصلة.
- فحص حي بتاريخ 2026-12-11 أكد أن `search_businesses` يخفي بادئات QA، لكنه كشف أن القراءة المباشرة على `businesses.slug` تعيد 50 نشاطًا تاريخيًا `qa-test-*` بسبب سياسة `businesses_public_select` وColumn Grants. ترحيل `20261211120000_restrict_direct_business_reads_to_public_anon.sql` ما زال غير مطبق على قاعدة EAH؛ الاختبار السلوكي القديم المرتبط به مستبعد الآن لأنه ينشئ صفوف اختبار.
- فحص السياسات الفرعية وجد أن `branches_public_read` و`bl_read_public` لا يستخدمان `private.is_public_non_qa_business`. أضيفت migration `20261211121000_scope_branch_and_location_reads_to_public_businesses.sql` في Git فقط. اختبار الـ12 assertion القديم كان ينشئ أنشطة وفروعًا ومواقع وهمية، لذا استُبعد ووُسم DO NOT EXECUTE؛ توجد بدائل كتالوجية read-only لكنها لا تثبت سلوك الصفوف. لم تُطبق الترحيلات ولم تُشغّل اختبارات قاعدة البيانات.
- لا توجد عملية Backup مكتملة وموثقة تصلح أساسًا لتغيير قاعدة EAH. ملف `qa:backup:prelaunch` خاص بنسخة أمان من EAH ولا يسمح باستعمال EAH كهدف Seeder أو Cleanup.

## لقطة تاريخية — 19 ديسمبر 2026 (استُبدلت بنتيجة 21 ديسمبر أعلاه)

- مشروع Supabase المستقل: `eah-qa`، Project Ref `qtuiklyvlboazwcgyvoz`، metadata بحالة `ACTIVE_HEALTHY` على PostgreSQL `17.12.0.002` في `eu-central-1`. فشل موصل SQL في قراءة 19 ديسمبر لقطة تاريخية؛ حل محله فحص Supabase integration الناجح للقراءة فقط يوم 21 ديسمبر.
- مخطط التطبيق `public` فارغ بحسب آخر قراءة موثقة: لا جداول أو Views أو Functions أو Policies أو migrations مطبقة. امتداد pgTAP متاح لكنه غير مثبت.
- لا توجد نسخة Backup/Restore خاصة بهذا المشروع تم التحقق منها، ولا توجد تجربة استعادة ناجحة أو Schema Baseline نظيفة قابلة لإعادة البناء.
- لقطة جرد Git في 21 ديسمبر: 196 ملف SQL؛ 142 migration-path entries، و35 ملف اختبار SQL، و19 ملف QA/rollback/seed متقاعد fail-closed. قائمة CI ذات 46 ملفًا حزمة hardening لقاعدة موجودة، وليست مسار bootstrap لقاعدة فارغة. راجع `docs/operations/QA_PROJECT_BOOTSTRAP_2026-12-16.md`.
- لذلك **لا تشغّل** على QA أي DDL أو DML أو Migration أو Extension install أو Registry أو Seed أو Cleanup أو pgTAP في الوضع الحالي.

## الاختبارات المسموحة حاليًا

- اختبارات Node المحلية غير المتصلة بقاعدة البيانات: `npm run qa:test`.
- فحوصات TypeScript وESLint وBuild وVitest وCodeQL وInvariants.
- اختبار الواجهة العامة دون قاعدة بيانات من Workflow مخصص، مع Supabase URL إلى المنفذ المحلي المغلق ومفاتيح Placeholder فقط.
- الفحص للقراءة فقط دون إدخال بيانات.

## اختبارات محظورة بقرار المالك

- إنشاء أي مستخدم Auth وهمي/مؤقت أو تغيير حساب حقيقي لاستخدامه كحساب اختبار.
- إنشاء أو نشر أو تعديل أنشطة أو عروض أو طلبات أو دفعات Fixtures تجريبية، وكذلك تثبيت Fixture Registry.
- تشغيل Seeder أو Cleanup أو `qa:fixtures` أو `qa:seed:accounts` أو Playwright E2E؛ أوامر npm أزيلت، والـentrypoints وملفات SQL التاريخية ترفض التنفيذ.
- استخدام `EAH_ALLOW_QA_ACCOUNT_SEED` أو `EAH_QA_ALLOW_FIXTURE_CLEANUP` أو `EAH_E2E_ADMIN_PHONE/PASSWORD` أو `DEMO_BYPASS_QA_FILTER` لهذه المسارات.

## شروط ما قبل أي اختبار RLS/pgTAP

1. الحصول على Backup خاص من مشروع QA نفسه ثم استعادة نسخة في بيئة معزولة وإثبات نجاح Restore.
2. بناء Schema Baseline من مصدر موثوق ومراجعته؛ لا تستنتج ترتيب التنفيذ من أسماء الملفات أو من قائمة CI.
3. مراجعة كل Structural Migration وData Migration على حدة، وفصل أي خطوة تتطلب بيانات أو مستخدمين أو سجلات اصطناعية.
4. بعد اعتماد Schema Baseline والترحيلات، شغّل فقط اختبارات الكتالوج read-only التي لا تنشئ صفوفًا تطبيقية. لا تستخدم `ROLLBACK` لتبرير إدخال أنشطة أو ملفات شخصية أو أي سجل اختبار.
5. تسجيل نتيجة حقيقية. حتى ذلك الحين يظل RLS/pgTAP **NOT RUN / NOT VERIFIED**.

لا تُطبّق ترحيلات على قاعدة EAH الأساسية، ولا تستخدم قاعدة الإنتاج كهدف QA أو كوسيلة لتجربة إصلاح.

## حدود اكتشاف الأنشطة والموارد العامة — سجل تاريخي وتحديث 2026-12-19

- سجل 5 ديسمبر 2026 يصف اكتشافًا تاريخيًا في `search_businesses`. تحقق القراءة فقط في 11 ديسمبر أثبت أن RPC يستبعد `demo-*` و`qa-test-*` و`eah-qa-test-*`، لكنه لم يثبت سلامة كل موارد الطفل أو صلاحيات القراءة المباشرة.
- فحص الإنتاج للقراءة فقط في 19 ديسمبر أعاد تأكيد أن سياسة القراءة المباشرة على `businesses` ما زالت أوسع من السياسة المراجعة في المصدر؛ القراءة العمودية لـ`slug` كشفت صفوف الأنشطة التاريخية التجريبية. ترحيل `20261211120000_restrict_direct_business_reads_to_public_anon.sql` ما زال غير مسجل كتطبيق على الإنتاج.
- السياسات الحية للفروع والمواقع لا تزال تعتمد شرط النشر دون المساعد المشترك. الترحيل `20261211121000_scope_branch_and_location_reads_to_public_businesses.sql` جاهز في Git فقط؛ لا توجد كتابة أو تطبيق حي.
- المساعد القانوني الوحيد في المصدر الحالي هو `private.is_public_non_qa_business(uuid)` مع `SECURITY DEFINER` و`search_path=''`; لا تنشئ نسخة عامة منه. سلسلة CI ترتب ترحيل المساعد الخاص `20261211095233...` قبل تصحيحات parent/child القديمة، والتصحيحات تستدعي المساعد الخاص.
- قائمة CI القديمة التي تنشئ sentinels لم تعد جزءًا من الاختبارات الآلية. يوجد الآن `security-boundary-catalog.test.sql` وفيه 83 assertion كتالوجية لا تنشئ صفوفًا تطبيقية، وQuality workflow يشغّل 26 ملف pgTAP فقط بعد فحصها ساكنًا، إضافة إلى `rls-audit.sql`.
- حارس `web/scripts/verify-rls-tests-read-only.mjs` يفحص DML/DDL وتغييرات الصلاحيات والتنفيذ الديناميكي في ملفات الاختبار المختارة وملف التدقيق. اجتاز الفحص السلبي المباشر لعبارات INSERT/UPDATE/DELETE/GRANT/CREATE/EXECUTE، وفحص المصدر الحالي أعاد صفر مخالفات.
- سبعة اختبارات سلوكية قديمة تعتمد على إدخال أنشطة أو فروع أو مواقع أو ملفات شخصية أو وسائط، وقد وُسمت **LEGACY — DO NOT EXECUTE** واستُبعدت من CI: `rls.test.sql`، `business-media-sync.test.sql`، `public-qa-fixture-boundary.test.sql`، `profiles-self-only-read.test.sql`، `start-chat-qa-boundary.test.sql`، `business-direct-read-role-boundary.test.sql`، `branch-location-qa-visibility.test.sql`. السلوك الذي يحتاج بيانات صفوف حقيقية يظل **NOT VERIFIED**.
- لا تفعّل `EAH_RLS_TESTS_ENABLED` الآن: وظيفة قاعدة البيانات ما زالت تنفذ سلسلة DDL على QA عند التفعيل، ومشروع QA لا يملك Backup/Restore موثقًا أو Schema Baseline كاملًا. لا تطبق أيًا من هذه الترحيلات على قاعدة EAH الأساسية.

## فحص RPC والحدود العامة — سجل الاكتشاف التاريخي 2026-12-05

- وصف الخلل الأصلي أعلاه هو سجل اكتشاف تاريخي، وليس وصفًا للحالة الحية الحالية. لا تزال بوابة QA المستقلة مطلوبة قبل اعتماد سلامة RLS كاملة أو بدء دورة الاختبار.
## سيناريوهات التحقق — عقود منتج تاريخية غير قابلة للتنفيذ حاليًا

> القائمة التالية تصف متطلبات يجب إثباتها مستقبلًا، وليست تعليمات تشغيل أو موافقة على إنشاء حسابات أو بيانات. لا تنفّذها عبر Fixtures أو Seeders أو حسابات حقيقية. أي عنصر يحتاج سجلًا أو حسابًا غير موجود يظل NOT VERIFIED حتى يُعتمد بديل لا ينشئ بيانات.

**الزائر:** عرض الأنشطة المنشورة فقط، عدم ظهور المسودات، وعدم كشف الهاتف أو واتساب الخاص في HTML/RSC/API.

**المشتري:** المفضلة والمتابعة والتقييم والتعليق وكشف التواصل وفق الصلاحيات، ومنع الانتقال إلى مسارات الأدمن أو البايع. لا تُنشئ حساب مشتري تجريبي.

**البايع:** عزل النشاط والطلبات والإحصائيات والاشتراكات عن باعة آخرين، مع اختبار عمليات عدم الاتصال والطوابير ومنع تكرار الطلبات. لا تستخدم حساب بايع حقيقي كحساب اختبار ولا تغيّر نشاطه.

**الأدمن:** إنشاء نشاط بلا مالك وربط مستخدم موجود اختياريًا، رفع الصور، إبقاء المسودة غير عامة، والنشر والبحث والصفحة العامة. لا تنشئ نشاطًا لهذا الغرض ولا تغيّر حساب الأدمن الحالي أو بياناته.

## إثبات الجودة

- آخر Quality Gate على checkpoint الموسع `f4245e45b7f69f5de7db933fcbee6c5782ac4853` نجح في [run 50476445016](https://github.com/NExB7R/EAH/actions/runs/50476445016): TypeScript، ESLint، Prettier، Stylelint، Webpack Build، QA safety، حارس وجهة قاعدة البيانات، حارس read-only SQL، حارس مصفوفة تغطية الاختبارات، **859 اختبارًا عبر 147 ملفًا**، npm audit الإنتاجي، Knip وjscpd. الحارس طبع `Verified 27 RLS/pgTAP files ...` وتحقق inventory من `34 = 26 read-only CI + 7 blocked legacy + 1 deferred behavioral`. npm audit: صفر ثغرات. ESLint: صفر أخطاء و33 تحذيرًا.
- CodeQL [50476445012](https://github.com/NExB7R/EAH/actions/runs/50476445012)، Invariants [50476444985](https://github.com/NExB7R/EAH/actions/runs/50476444985)، Context Map [50476445010](https://github.com/NExB7R/EAH/actions/runs/50476445010)، Full Git History Secret Scan [50476445020](https://github.com/NExB7R/EAH/actions/runs/50476445020) كلها SUCCESS.
- وظيفة `Database security tests NOT RUN — QA database not enabled` نجحت في تسجيل حالة NOT RUN، بينما وظيفة RLS/pgTAP الفعلية **SKIPPED**. هذا ليس اجتيازًا لـRLS أو pgTAP ولا اختبارًا حيًا للصلاحيات.
- `npm run qa:test` واختبارات Vitest هي اختبارات كود/حواجز محلية؛ لا تثبت سلامة القاعدة الحية. لا تعلن أي نتيجة RLS أو UI/Auth E2E قبل تنفيذ مسار مصرح وآمن مناسب.

## سجلات QA التاريخية

الـ50 نشاطًا والـ10 عروض الموجودة قبل هذا المسار ليست جزءًا من Registry الجديد. لا تستخدم `docs/seeds/cleanup.sql` ولا أي batch cleanup لحذفها. تنظيفها، إن لزم قبل الإطلاق، يحتاج جرد علاقات منفصلًا وموافقة مستقلة، ولا يُستخدم غياب owner كشرط للحذف أو الإخفاء.

## Live verification — 2026-12-06 (historical snapshot; superseded by the read-only review dated 2026-12-11)

- Supabase connector confirmed project `npmpiivmdksdirrumbmt` is `ACTIVE_HEALTHY` on Postgres 17.6.1.166 in `eu-central-1`. The connector can inspect the database with read-only SQL, but does not expose a downloadable full logical-backup artifact; it is not a replacement for the required local dump.
- The latest applied migration returned by Supabase is `20261106043104 rls_auth_initplan_optimization`. Later repository migrations dated 2026-11-20 through 2026-12-05 remain unapplied. Do not treat SQL files or CI checks as proof that live database protections are active.
- Supabase table inventory reports RLS enabled for all listed `public` tables. This does not prove that each policy is safe.
- A live read-only policy query reconfirmed broad policies: `profiles_authenticated_read` uses `true`; `businesses_public_select` allows every published row; `business_activities.activities_select_public`, `comment_likes.likes_public_read`, and `comment_thread_follows.ctf_read_all` use `true`; and `order_requests_customer_insert` permits `customer_profile_id IS NULL`. These require reviewed migrations and pgTAP verification after backup.
- Current Supabase security findings: no critical-severity Advisor findings were returned, but warnings include 14 SECURITY DEFINER functions executable by `anon`, 69 executable by `authenticated`, and leaked-password protection disabled. Do not blanket-revoke SECURITY DEFINER grants; inspect intended caller contracts function-by-function.
- Current performance findings include 149 multiple-permissive-policy findings and 4 RLS init-plan findings. These are separate from the immediate privacy-boundary fixes.
- Extension inventory shows `pgtap` is available (default version 1.3.3) but not installed.
- Local backup path did not complete: the Session Pooler URI was saved locally after project-ref validation; DNS resolved, but TCP to port 5432 timed out. Docker is not installed, and temporary Supabase CLI v2 execution terminated with `Illegal instruction`. No backup files or manifest were created.
- Supabase Free projects do not receive automatic daily backups. A manual CLI dump is required unless the owner chooses a paid backup option. The CLI dump excludes managed Auth/Storage objects, so those require separate recovery planning.
- No migration, extension installation, RLS/policy change, registry DDL, seed, cleanup, Auth/Storage write, or deployment was performed during this inspection.

## Column-grant verification — 2026-12-06

A second read-only query inspected column-level SELECT grants for `profiles` and `businesses`:

- `authenticated` can SELECT many profile columns across rows under the live `profiles_authenticated_read USING (true)` policy, including `gender`, `default_area`, `is_premium`, `legend_points`, `trust_score`, `trust_tier`, streak/activity counters, avatar/privacy preferences, and timestamps. The `phone` column was not in the returned SELECT grant list. This is still broader than the intended self-only profile contract.
- `anon` has a narrower public-column grant on `businesses`, but `authenticated` has a wider grant including `owner_profile_id`, `trust_score`, `trust_tier`, `trial_used`, moderation/rejection metadata, source and internal engagement fields. Because `businesses_public_select` also applies to `authenticated` for every published row, these columns require the pending business-boundary migration and pgTAP assertions before QA.
- These findings are policy/privilege metadata only; no profile or business row content was exported. Do not broaden grants or attempt ad-hoc policy changes. Apply the reviewed migrations only after the verified local backup gate.

## Remote encrypted backup preparation — 2026-12-06

- Owner approved preparing a GitHub-hosted backup workflow to avoid dependence on local Docker/CLI/network. Approval covers preparation only; no workflow run or database mutation is authorized by this record.
- Added `.github/workflows/prelaunch-encrypted-backup.yml`. It is manual-only (`workflow_dispatch`), restricted to `main`, requires the exact input `BACKUP-EAH-PRELAUNCH`, validates EAH Session Pooler identity/port, invokes the existing guarded backup script, age-encrypts before upload, uploads ciphertext plus checksum only, and removes plaintext from the ephemeral runner.
- The public repository means Actions artifacts are downloadable by repository readers. Therefore plaintext SQL must never be uploaded. The artifact is age-encrypted to a public recipient whose private identity stays with the owner. Artifact retention is seven days; the owner must download and verify it promptly.
- Required GitHub Environment: `eah-prelaunch-backup`, deployment branch restricted to `main`; environment secrets: `SUPABASE_DB_URL` (EAH Session Pooler URI) and `EAH_BACKUP_AGE_RECIPIENT` (public age recipient only). The agent cannot create/read GitHub secrets; the owner must enter them in repository Settings → Environments.
- The workflow has **not** been run; no backup artifact or manifest exists. It does not run migrations, install extensions/registry, seed/clean fixtures, modify Auth/Storage, or deploy.
- The CLI dump covers application roles/schema/data but excludes managed Auth/Storage; it is not PITR or a full platform recovery. This historical EAH backup workflow does not authorize QA writes; all fixture operations require a dedicated non-production Supabase project.
