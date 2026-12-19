# EAH — بيئة الاختبار قبل الإطلاق

> **تحديث نافذ — 2026-12-19:** قرار المالك يمنع إنشاء أي Auth users أو أنشطة أو عروض أو طلبات أو Fixtures اختبارية. لا تشغّل Seeder أو Cleanup أو Playwright/E2E أو متغيرات تفعيل الـSeed القديمة. تم تعطيل Seeder من نقطة دخوله، وWorkflow الـE2E يتوقف قبل تحميل أي مفاتيح أو تثبيت المتصفح. أي تعليمات تاريخية متبقية في هذا الملف أدناه لا تمنح إذنًا للتنفيذ.


> **قرار أمني نافذ — 2026-12-19:** مشروع QA المستقل موجود باسم `eah-qa`، لكنه ليس بيئة اختبار جاهزة. لا Backup/Restore موثقة ولا schema baseline معتمدة؛ لذلك تبقى كل عمليات DB writes وMigrations وpgTAP متوقفة. ويُمنع إنشاء الحسابات والأنشطة والـFixtures الوهمية في أي مشروع، كما أُزيلت أدوات Seed/Cleanup/E2E.

## الواقع المسجل لقاعدة EAH الأساسية

- آخر قراءة موثقة: Project Ref الأساسي هو `npmpiivmdksdirrumbmt` وحالته `ACTIVE_HEALTHY`.
- القراءة السابقة سجلت 50 نشاطًا و10 عروض؛ الأنشطة الموجودة تاريخية وتجريبية. لا تعتبرها دفعات QA جديدة ولا تحذفها أو تعدلها بناءً على البادئة.
- جدولا Registry `public.eah_qa_fixture_batches` و`public.eah_qa_fixture_records` لم يكونا موجودين وقت آخر فحص.
- نُفذت migrations أمنية محددة على قاعدة EAH خلال نافذة موافقة سابقة بتاريخ 2026-12-11؛ راجع أحدث إدخالات `docs/SECURITY.md` و`docs/ERROR_REGISTER.md` لأسمائها واختباراتها. هذا لا يعني أن كل migrations/حدود RLS اجتازت اختبار QA معزولًا، ولا يمنح إذنًا لمزيد من Seed أو Cleanup أو E2E أو migrations على EAH. وظيفة RLS في CI ما زالت تتخطى الاختبارات عند غياب مشروع QA منفصل.
- فحص حي بتاريخ 2026-12-11 أكد أن `search_businesses` يخفي كل بادئات QA، لكنه كشف أن القراءة المباشرة على `businesses.slug` تعيد 50 نشاطًا `qa-test-*` لكل من anon وauthenticated غير المالك بسبب سياسة `businesses_public_select` الواسعة مع Column Grants. أضيف ترحيل `20261211120000_restrict_direct_business_reads_to_public_anon.sql` واختبار `business-direct-read-role-boundary.test.sql` (7 assertions) إلى CI؛ لم يُطبقا على قاعدة EAH.
- فحص السياسات الفرعية وجد أن `branches_public_read` و`bl_read_public` لم يكونا يستخدمان `private.is_public_non_qa_business`. جدولا `business_branches` و`business_locations` فارغان حاليًا، ولم يثبت أي تسريب حالي. أضيفت migration `20261211121000_scope_branch_and_location_reads_to_public_businesses.sql` واختبار pgTAP (12 assertion) إلى CI مع ترحيل إنشاء الـHelper السابق؛ كما ضُيّقت سياسة `branches_owner_write` من `PUBLIC` إلى `authenticated`. لم تُطبق الترحيلات ولم تُشغّل الاختبارات. تظل قاعدة EAH الأساسية ممنوعة كهدف QA.
- لا توجد عملية Backup مكتملة وموثقة تصلح أساسًا لتغيير قاعدة EAH. ملف `qa:backup:prelaunch` خاص بنسخة أمان من EAH ولا يسمح باستعمال EAH كهدف Seeder أو Cleanup.

## حالة مشروع QA الحالي — 19 ديسمبر 2026

- مشروع Supabase المستقل: `eah-qa`، Project Ref `qtuiklyvlboazwcgyvoz`، حالته `ACTIVE_HEALTHY`.
- مخطط التطبيق `public` فارغ بحسب آخر قراءة موثقة: لا جداول أو Views أو Functions أو Policies أو migrations مطبقة. امتداد pgTAP متاح لكنه غير مثبت.
- لا توجد نسخة Backup/Restore خاصة بهذا المشروع تم التحقق منها، ولا توجد تجربة استعادة ناجحة أو Schema Baseline نظيفة قابلة لإعادة البناء.
- جرد Git الحالي: 141 ملف SQL ضمن مجلدي الترحيلات و34 ملف اختبار SQL. قائمة CI ذات 46 ملفًا عبارة عن حزمة hardening لقاعدة موجودة، وليست مسار bootstrap لقاعدة فارغة. راجع `docs/operations/QA_PROJECT_BOOTSTRAP_2026-12-16.md`.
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
4. تنفيذ اختبارات السياسات بعد اعتمادها باستخدام JWT claims محلية ومعاملات SQL تنتهي بـ`ROLLBACK` فقط، دون إنشاء Auth identities أو أنشطة، وبموافقة تشغيل منفصلة.
5. تسجيل نتيجة حقيقية. حتى ذلك الحين يظل RLS/pgTAP **NOT RUN / NOT VERIFIED**.

لا تُطبّق ترحيلات على قاعدة EAH الأساسية، ولا تستخدم قاعدة الإنتاج كهدف QA أو كوسيلة لتجربة إصلاح.

## حدود اكتشاف الأنشطة والموارد العامة — اكتشاف تاريخي وتحقق حي 2026-12-11

- اكتُشف في 2026-12-05 أن RPC البحث العام كان يعرض الأنشطة التجريبية المنشورة مباشرة رغم إخفائها في بعض مسارات Next.js. عولجت هذه الثغرة سابقًا ضمن نافذة تغييرات قاعدة البيانات التي وافق عليها المالك، كما هو موثق في قسمَي `Public discovery and private configuration RPC hardening` و`Public child-resource privacy and parent visibility` داخل `docs/SECURITY.md`.
- التحقق الحي للقراءة فقط في 2026-12-11 أكد أن تعريف `public.search_businesses` يستبعد `demo-*` و`qa-test-*` و`eah-qa-test-*`. واستدعاء RPC تحت دور `anon` أعاد صفر نشاط تجريبي من السجلات التاريخية الحالية. هذا دليل على مسار البحث فقط؛ لا يعتبر بديلًا عن pgTAP الشامل لكل جدول تابع أو دور.
- لا تُعد تطبيق migrations القديمة على قاعدة EAH الأساسية. القاعدة الأساسية ممنوعة الآن كهدف QA؛ كل تشغيل Seeder/Cleanup/E2E/pgTAP أو migrations اختبارية يجب أن يكون على مشروع Supabase غير إنتاجي مستقل.
- بالنسبة لمشروع QA جديد، راجع ترتيب migrations واختبارات الخصوصية في `docs/qa/README.md`. يجب تطبيق سلسلة الحدود العامة أولًا، ثم اختبارات `can-interact-scope` و`public-qa-fixture-boundary`، وبعدها Registry وSeeder فقط عند اجتياز كل البوابات.
- أضيفت إلى Git فقط، ولم تُطبق على أي قاعدة في هذه المراجعة، ترحيلات `20261211113000_grant_server_reads_for_badges_and_standing_events.sql` و`20261211114000_index_reviewed_foreign_key_columns.sql` و`20261211115000_harden_start_chat_and_partner_invitation_transitions.sql`. لكل منها اختبارات pgTAP مخصصة؛ تحقق منها على QA مستقل قبل اعتماد أي تطبيق على قاعدة المنتج.
- امتداد `pgtap` غير مثبت على قاعدة EAH الأساسية حسب الفحص السابق؛ لا تثبته عليها بغرض الاختبار. ثبّته داخل QA المستقل فقط بعد Backup خاص به وتأكيد Project Ref.
- اختبارات الحدود العامة يجب أن تغطي إخفاء البادئات الثلاث، ورفض القراءة المباشرة للبيانات الداخلية، وبقاء الأنشطة العامة الحقيقية قابلة للاكتشاف، وعدم تسرب العروض والوسائط وطرق التواصل والموارد التابعة. كل Sentinels تنشأ داخل Transaction وتنتهي بـ`ROLLBACK`.
- فحص Seeder بعد نجاح pgTAP يعيد التحقق عبر المفتاح العام من `is_public_non_qa_business` وREST وRPC البحث والعروض والموارد التابعة قبل إنشاء الحسابات أو تسجيل دفعة الاختبار. هذا حاجز إضافي ولا يستبدل pgTAP.

## فحص RPC والحدود العامة — سجل الاكتشاف التاريخي 2026-12-05

- وصف الخلل الأصلي أعلاه هو سجل اكتشاف تاريخي، وليس وصفًا للحالة الحية الحالية. لا تزال بوابة QA المستقلة مطلوبة قبل اعتماد سلامة RLS كاملة أو بدء دورة الاختبار.
## سيناريوهات التحقق — مرجع تاريخي غير قابل للتنفيذ

### زائر
- [ ] الصفحة الرئيسية والاستكشاف وتفاصيل النشاط المنشور داخل وضع QA المحلي.
- [ ] المسودة لا تظهر في البحث أو التفاصيل العامة.
- [ ] بيانات phone/WhatsApp الخاصة لا تظهر في HTML أو RSC/API.
- [ ] تعطيل وضع المعاينة وإثبات أن QA لا تظهر خارج development.

### المشتري
- [ ] تسجيل دخول بالحساب التجريبي.
- [ ] المفضلة والمتابعة والتقييم والتعليق وكشف التواصل وفق الصلاحيات.
- [ ] رفض التفاعل للحساب المقيد مع بقاء الوظائف المسموحة فقط.
- [ ] منع انتقال العميل لواجهات الأدمن أو البايع.

### البايع
- [ ] البايع يرى نشاطه المرتبط فقط، ولا يستطيع قراءة أو تعديل نشاط البايع الآخر.
- [ ] إحصائيات اليوم بتوقيت Africa/Cairo.
- [ ] دورة الطلبات، حالة الاتصال، الأوفلاين والطابور ومنع تكرار العمليات.
- [ ] الاشتراك Basic مقابل Featured trial وحالات الانتهاء والإلغاء.

### الأدمن
- [ ] إنشاء نشاط بلا مالك ثم ربط مستخدم موجود اختياريًا دون طلب هاتفه الشخصي.
- [ ] الصور: الشعار والغلاف والمعرض والقائمة؛ فشل الحفظ والتنظيف التعويضي.
- [ ] يبدأ النشاط مسودة ولا يظهر للعامة قبل النشر الصريح.
- [ ] النشر ثم البحث والصفحة العامة في وضع QA المحلي، مع إثبات عدم التسرب خارجه.
- [ ] لا تُغيّر اختبارات الدخول كلمة مرور الأدمن الحالي ولا دوره ولا ملفه.

## إثبات الجودة

- اختبارات سياسة الحارس وRegistry: `npm run qa:test`.
- رحلات الواجهة/E2E: **موقوفة** بقرار المالك؛ لا تستخدم Batch جاهزة أو حساب أدمن محليًا. يلزم مسار بديل لا ينشئ بيانات وهمية قبل إعادة تفعيلها.
- اختبارات pgTAP/RLS/Advisors ليست ناجحة حتى يتم تنفيذها فعليًا على القاعدة ومراجعة نتيجتها. وجود `service_role` أو نجاح Build لا يثبت صحة RLS.
- لم تُنفذ أي Seed batch بعد، ولم يُثبت تشغيل E2E أو RLS على بيانات جديدة. لا تغيّر أي خانة إلى Passed قبل وجود SHA وProject Ref وbatch ونتيجة فعلية وتنظيف ناجح.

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
