# EAH — بيئة الاختبار قبل الإطلاق

> **قرار أمني نافذ — 2026-12-11:** قاعدة Supabase الأساسية الخاصة بـEAH ليست بيئة QA. Seeder وCleanup وE2E وملفات RLS/pgTAP يجب أن تستهدف مشروع Supabase منفصلًا غير إنتاجي. حارس الكود يرفض Project Ref الأساسي بلا استثناء، حتى مع Backup أو متغيرات الموافقة القديمة. لا توجد حتى الآن قاعدة QA مستقلة مؤكدة؛ لذلك تظل كل عمليات الكتابة وmigrations وRLS tests متوقفة.

## الواقع المسجل لقاعدة EAH الأساسية

- آخر قراءة موثقة: Project Ref الأساسي هو `npmpiivmdksdirrumbmt` وحالته `ACTIVE_HEALTHY`.
- القراءة السابقة سجلت 50 نشاطًا و10 عروض؛ الأنشطة الموجودة تاريخية وتجريبية. لا تعتبرها دفعات QA جديدة ولا تحذفها أو تعدلها بناءً على البادئة.
- جدولا Registry `public.eah_qa_fixture_batches` و`public.eah_qa_fixture_records` لم يكونا موجودين وقت آخر فحص.
- نُفذت migrations أمنية محددة على قاعدة EAH خلال نافذة موافقة سابقة بتاريخ 2026-12-11؛ راجع أحدث إدخالات `docs/SECURITY.md` و`docs/ERROR_REGISTER.md` لأسمائها واختباراتها. هذا لا يعني أن كل migrations/حدود RLS اجتازت اختبار QA معزولًا، ولا يمنح إذنًا لمزيد من Seed أو Cleanup أو E2E أو migrations على EAH. وظيفة RLS في CI ما زالت تتخطى الاختبارات عند غياب مشروع QA منفصل.
- فحوص السياسات السابقة وجدت دوال `SECURITY DEFINER` وسياسات عامة أوسع من المقصود. تظل هذه المخاطر قائمة في Runtime إلى أن تُختبر migrations على قاعدة QA منفصلة ثم يتم اعتماد إجراء قاعدة البيانات المناسب.
- لا توجد عملية Backup مكتملة وموثقة تصلح أساسًا لتغيير قاعدة EAH. ملف `qa:backup:prelaunch` خاص بنسخة أمان من EAH ولا يسمح باستعمال EAH كهدف Seeder أو Cleanup.

## هدف QA المسموح

1. يجب توفير مشروع Supabase مستقل غير إنتاجي، مع Project Ref وعنوان URL ومفاتيح منفصلة تمامًا عن EAH.
2. يجب أن يتطابق `EAH_QA_SUPABASE_URL` و`NEXT_PUBLIC_SUPABASE_URL` و`SUPABASE_URL` و`EAH_QA_ALLOWED_PROJECT_REF` مع مشروع QA نفسه.
3. الحارس يرفض مشروع EAH الأساسي `npmpiivmdksdirrumbmt` حتى لو تطابق معه allow-list أو وُجد Backup. تم إلغاء `same-project-prelaunch` وعبارات التأكيد القديمة نهائيًا.
4. قبل أي DDL/DML في QA، احفظ نسخة احتياطية خاصة من مشروع QA نفسه. لا تستخدم نسخة EAH أو مفاتيحها لتجاوز الحارس.
5. طبّق migrations بالترتيب الوارد في `docs/qa/README.md` على QA فقط، وثبّت pgTAP في QA فقط، ثم اجتز الاختبارات قبل Registry أو Seed.
6. لا تثبّت Registry أو تنشئ حسابات أو أنشطة إلا بعد مراجعة Project Ref والـBackup، نجاح RLS/pgTAP، وموافقة صريحة على تشغيل دفعة الاختبار.
7. معاينة Netlify الخاصة ليست قاعدة بيانات مستقلة. لا تغيّر Site Protection ولا تضف مفاتيح QA أو متغيرات bypass إلى الاستضافة.

## متغيرات التشغيل المحلية

- `EAH_QA_SUPABASE_URL`: عنوان مشروع QA غير الإنتاجي فقط.
- `EAH_QA_ALLOWED_PROJECT_REF`: Project Ref نفسه لمشروع QA المنفصل.
- `EAH_QA_SERVICE_ROLE_KEY`: مفتاح Service Role الخاص بمشروع QA فقط.
- `NEXT_PUBLIC_SUPABASE_URL` و`SUPABASE_URL`: يجب أن يشيرا إلى مشروع QA أثناء تشغيل Seeder/E2E.
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` أو `NEXT_PUBLIC_SUPABASE_ANON_KEY`: المفتاح العام لمشروع QA لاختبارات القراءة.
- `SUPABASE_SERVICE_ROLE_KEY`: يساوي مفتاح QA المحلي فقط عند الحاجة إلى server actions في بيئة QA.
- `EAH_ALLOW_QA_ACCOUNT_SEED=yes`: opt-in محلي بعد اجتياز الحواجز.
- `EAH_QA_ALLOW_FIXTURE_CLEANUP=yes`: opt-in محلي لتنظيف batch مسجل فقط.
- `DEMO_BYPASS_QA_FILTER=true`: تطوير محلي فقط، ولا يتجاوز RLS أو قيود قاعدة البيانات.
- `EAH_E2E_ADMIN_PHONE` و`EAH_E2E_ADMIN_PASSWORD`: حساب أدمن اختباري في مشروع QA فقط؛ لا تستخدم بيانات دخول أدمن EAH الأساسية.

لا تنسخ Connection Strings أو مفاتيح Service Role إلى Git أو الشات أو Netlify. لا تبدأ أي أمر QA ما لم يكن مشروع QA مستقلًا موجودًا ومتطابقًا في كل المتغيرات.

## بوابة تسرب البيانات العامة — اكتشاف 2026-12-05

القراءة المباشرة لتعريف `public.search_businesses` في قاعدة EAH الحالية أثبتت أنه يرجع الأنشطة المنشورة دون استثناء `demo-*` أو `qa-test-*` أو `eah-qa-test-*`. بعض مسارات التطبيق كانت تخفي هذه البادئات في طبقة Next.js، لكن RPC مباشرة ظلت غير محمية. لذلك لا يجوز إنشاء أي Fixture منشور قبل تطبيق أربع migrations بالترتيب التالي داخل مشروع QA منفصل بعد Backup خاص به، ولا تُطبقها على قاعدة EAH الأساسية:

1. `docs/migrations/2026-11-20-can-interact-scope-authenticated-user.sql` — يقصر `can_interact(uuid)` على حساب المستدعي، ويمنع anon من التنفيذ، مع السماح لـservice_role بعد تفويض الخادم.
2. `docs/migrations/2026-12-02-public-business-qa-boundary.sql` — ينشئ `is_public_non_qa_business` ويضبط سياسة قراءة النشاط الأب والعروض والوسائط وطرق التواصل العامة
3. `docs/migrations/2026-12-02-public-child-qa-boundary.sql` — يضبط سياسات الفروع والمواقع والتعليقات والتقييمات والتفاعلات والبيانات التابعة
4. `docs/migrations/2026-12-02-public-search-definer-hardening.sql` — يحدّث RPC البحث ويقوي صلاحيات ومسارات SECURITY DEFINER

امتداد `pgtap` متاح في المشروع لكنه غير مثبّت حاليًا. بعد Backup والمigrations، نفذ `CREATE EXTENSION IF NOT EXISTS pgtap WITH SCHEMA extensions` مرة واحدة، ثم شغّل `web/supabase/tests/can-interact-scope.test.sql` و`web/supabase/tests/public-qa-fixture-boundary.test.sql` باستخدام `pg_prove`. يحتوي الاختبار الأول على 9 assertions والثاني على 88 assertion، ويغطي الاختبار الثاني البادئتين القديم والجديد، ورفض القراءة المباشرة لحساب authenticated من غير مالك، وإبقاء السجلات العامة الحقيقية ظاهرة، وحواجز RPC وحقول إشعار الرد على التقييم. جميع Sentinels تُنشأ في Transaction وتنتهي بـROLLBACK. لا تثبت Registry ولا تبدأ Seeder إذا فشل assertion واحد.

بعد تركيب Registry، يكرر Seeder فحصًا حيًا عبر مفتاح anon/publishable: يجب أن ترجع دالة `is_public_non_qa_business` قيمة false لعينة QA تاريخية، ولا يظهر النشاط في REST، ولا يرجع RPC البحث صفًا يحمل أي بادئة QA، ولا تظهر العروض والموارد العامة التابعة. هذا الفحص للقراءة فقط ويحدث قبل تسجيل batch أو إنشاء حساب. لا يثبت هذا وحده كل جوانب RLS؛ pgTAP هو بوابة قاعدة البيانات، وفحص Seeder هو حاجز إضافي يمنع الخطأ التشغيلي.

**الحالة وقت المراجعة:** هذه migrations ما زالت في Git فقط ولم تُطبق على EAH. لا Backup حي ولا Registry ولا Seed batch. لا تعتبر حد البحث العام أو حد الموارد التابعة مفعّلًا حتى تطبيق SQL وتشغيل الاختبار على قاعدة المشروع نفسها.

## فحص RPC والحدود العامة المكتشف — 2026-12-05

تعريف `public.search_businesses` الحي في قاعدة EAH كان يرجع الأعمال المنشورة دون استبعاد بادئتي `qa-test-*` و`eah-qa-test-*`. هذا خلل مستقل عن فلاتر صفحة Next.js، ويمنع Seed الأنشطة المنشورة حتى إصلاحه في قاعدة البيانات.

الحل المخطط والملفات الموجودة في Git:
1. `docs/migrations/2026-12-02-public-business-qa-boundary.sql`
2. `docs/migrations/2026-12-02-public-child-qa-boundary.sql`
3. `docs/migrations/2026-12-02-public-search-definer-hardening.sql`

جرى إصلاح `reply_to_review` داخل Migration البحث لتستخدم `notification_type` و`deep_link` و`review_reply` بدل أسماء أعمدة غير موجودة في جدول الإشعارات. واختبار pgTAP تم توسيعه ليتأكد من إخفاء البادئات الثلاث `demo-*` و`qa-test-*` و`eah-qa-test-*` معًا. لم تُطبق migrations على قاعدة EAH الأساسية. اختبارات قاعدة البيانات يجب أن تعمل على مشروع QA مستقل فقط. امتداد PGTAP غير مثبت وقت المراجعة.

بعد تثبيتها، يتأكد Seeder قراءةً فقط أن `is_public_non_qa_business` ترجع false لعينة QA، وأن قراءة anon المباشرة للنشاط لا تعيد صفًا، وأن RPC البحث لا تعيد أي نشاط QA، وأن العروض المنشورة والموارد العامة التابعة مخفية. أي فشل يوقف الدفعة قبل التسجيل أو إنشاء الحسابات.

## سيناريوهات التحقق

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
- رحلات الواجهة: `npm run test:e2e` على localhost فقط، وبـbatch جاهزة وبيانات الأدمن محلية.
- اختبارات pgTAP/RLS/Advisors ليست ناجحة حتى يتم تنفيذها فعليًا على القاعدة ومراجعة نتيجتها. وجود `service_role` أو نجاح Build لا يثبت صحة RLS.
- لم تُنفذ أي Seed batch بعد، ولم يُثبت تشغيل E2E أو RLS على بيانات جديدة. لا تغيّر أي خانة إلى Passed قبل وجود SHA وProject Ref وbatch ونتيجة فعلية وتنظيف ناجح.

## سجلات QA التاريخية

الـ50 نشاطًا والـ10 عروض الموجودة قبل هذا المسار ليست جزءًا من Registry الجديد. لا تستخدم `docs/seeds/cleanup.sql` ولا أي batch cleanup لحذفها. تنظيفها، إن لزم قبل الإطلاق، يحتاج جرد علاقات منفصلًا وموافقة مستقلة، ولا يُستخدم غياب owner كشرط للحذف أو الإخفاء.

## Live verification — 2026-12-06 (read-only; backup still blocked)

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
