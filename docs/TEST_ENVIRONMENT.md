# EAH — بيئة الاختبار قبل الإطلاق

> **تحديث الحالة — 2026-12-09:** الحالة الحية الأحدث والنتائج المؤكدة موجودة في `docs/operations/LIVE_DATABASE_AUDIT_2026-12-09.md`. بعض ملاحظات الفحص أدناه تاريخية ولم تعد تصف الوضع الحالي بالكامل: إصلاحات EAH-003 إلى EAH-008 تحققت مباشرة في سياسات/صلاحيات EAH، لكن حدود ظهور أنشطة QA عبر `search_businesses` والموارد التابعة ما زالت غير مطبقة. pgTAP غير مثبت، ولا يوجد Backup خاص متحقق منه أو Registry أو Seed. لا تُجرِ أي كتابة أو Migration من هذا التوثيق وحده.


> **آخر مراجعة: 2026-12-05.** EAH لم تُطلق للجمهور بعد. تم اعتماد الاختبار المحدود على مشروع Supabase الحالي نفسه بدل إنشاء مشروع أو فرع جديد مدفوع. حارس Same-project prelaunch يمنع أي كتابة قبل Backup محلي خاص، مطابقة Project Ref، وعبارة موافقة صريحة.

## الواقع الحالي من القراءة المباشرة

- يوجد مشروع Supabase متصل واحد باسم EAH، Project Ref `npmpiivmdksdirrumbmt`، وحالته `ACTIVE_HEALTHY`.
- قاعدة العمل تحتوي على 50 نشاطًا و10 عروض، ومستخدم واحد فقط بدور `super_admin`، بالإضافة إلى بيانات إعدادات واشتراكات وسجلات تدقيق قائمة.
- هذه الـ50 نشاطًا الموجودين مسبقًا ذات بادئة QA تاريخية؛ لا تُعتبرهم الدفعات الجديدة ولا تحذفهم بناءً على الاسم أو البادئة.
- جدولا `public.eah_qa_fixture_batches` و`public.eah_qa_fixture_records` غير موجودين وقت الفحص. يجب تثبيتهما بعد إنشاء Backup فقط.
- لم يُنشأ أو يُعدّل أو يُحذف أي حساب أو نشاط أو طلب أو صورة أو سجل Supabase أثناء تجهيز مسار Same-project. لم تُطبق migrations أو تعديلات RLS أو إعدادات Auth أو Storage.
- كل جداول `public` التي تم جردها كانت RLS مفعلة، لكن ذلك لا يعني أن السياسات آمنة. فحص Supabase المباشر أظهر 14 تحذيرًا لدوال `SECURITY DEFINER` متاحة لـanon و69 للمستخدمين المسجلين، وتحذير Leaked Password Protection معطّل، وتحذيرات أداء وسياسات متعددة. هذه الملفات/المسارات تحتاج معالجة مستقلة.
- قراءة تعريف الدالة أكدت أن `can_interact(uuid)` تسمح بفحص standing لمستخدم آخر عبر EXECUTE واسع، وأن `check_trigger_status(text,text)` و`expire_standings()` لديهما صلاحيات تنفيذ أوسع من المطلوب. لا تُجرِ هذه الإصلاحات على القاعدة الحالية دون مراجعة migration واختبار أثرها.

## القرار الحالي وطريقة العزل

اختبار EAH على نفس القاعدة مقبول فقط لأنه لم يدخل السوق بعد، وبالشروط التالية:

1. توليد Backup محلي لهيكل وبيانات التطبيق باستخدام `npm run qa:backup:prelaunch`، مع `SUPABASE_DB_URL` محليًا.
2. حراسة Project Ref ثابتة: `npmpiivmdksdirrumbmt`، ومطابقة `EAH_QA_SUPABASE_URL` و`NEXT_PUBLIC_SUPABASE_URL` و`EAH_QA_ALLOWED_PROJECT_REF`.
3. تفعيل `EAH_QA_TARGET_MODE=same-project-prelaunch` وتأكيد المالك الحرفي: `I-ACKNOWLEDGE-EAH-PRELAUNCH-SAME-DB`.
4. إدخال مسار `manifest.json` من Backup حديث (7 أيام كحد أقصى). يتحقق الحارس من صلاحيات الملف والمجلد، ومحتوى manifest، وحجم وبصمة SHA-256 للملفات.
5. بعد Backup فقط، تطبيق migration `2026-11-20-can-interact-scope-authenticated-user.sql` أولًا، ثم migrations حدود النشاط الأب والموارد التابعة وRPC البحث بالترتيب الموضح في `docs/qa/README.md`. ثبّت امتداد `pgtap` في schema `extensions` ثم اجتز اختبار `can-interact-scope.test.sql` (9 assertions) واختبار `public-qa-fixture-boundary.test.sql` (86 assertions)، بإجمالي 95 assertion. لا تثبيت Registry ولا Seed قبل نجاحهما.
6. بعد نجاح pgTAP، تثبيت `docs/qa/fixture-registry.sql` والتحقق من وجود الجدولين وRLS وservice_role grants.
7. لا يكتب Seeder إلا بيانات batch جديدة. لا يستخدم حساب الأدمن الحالي كFixture ولا يغير بياناته؛ يطابق هاتف الأدمن المحلي مع Profile وAuth وRPC قبل استعماله كفاعل.
8. جميع أنشطة QA تستخدم `eah-qa-test-<batch>-...`، وتظهر في التطوير المحلي فقط مع `NODE_ENV=development` و`DEMO_BYPASS_QA_FILTER=true`. قبل أي كتابة، يختبر Seeder عبر anon/publishable key أن helper العام وREST وRPC البحث والعروض والموارد التابعة لا تكشف عينة QA تاريخية. وبعد إنشاء الدفعة كاملة يعيد الفحص على كل نشاط جديد وعروضه وكل موارده التابعة قبل تحويل batch إلى `ready`؛ أي تسرب يحولها إلى `cleanup_failed`.
9. التنظيف محصور بالـIDs المسجلة في Registry وبعبارة تأكيد خاصة بالدفعة؛ لا يمس سجلات QA التاريخية أو الأنشطة الحقيقية. زيادة `order_counters` تبقى محفوظة عمدًا ولا تُخفض أبدًا.

### حدود Backup

أداة Supabase CLI تستبعد المخططات المُدارة مثل Auth وStorage؛ Backup الناتج يغطي schema/roles/data الخاصة بالتطبيق، لكنه ليس نسخة كاملة ولا استعادة Point-in-Time مثبتة. Seeder الحالي لا يرفع Storage objects ولا يغير حساب الأدمن، لكنه ينشئ هويات Auth جديدة فقط ويُسجلها بالدفعة لحذفها لاحقًا. لا تستخدم Backup هذا كخطة استعادة كاملة لمحتوى Auth أو Storage.

## متغيرات التشغيل المحلية

- `SUPABASE_DB_URL`: اتصال PostgreSQL المستخدم لأمر Backup فقط.
- `EAH_QA_SUPABASE_URL`: عنوان Supabase للهدف الحالي.
- `EAH_QA_ALLOWED_PROJECT_REF=npmpiivmdksdirrumbmt`.
- `EAH_QA_SERVICE_ROLE_KEY`: مفتاح Service Role محلي لـSeeder/Cleanup؛ لا تحفظه في Git ولا تشاركه.
- `SUPABASE_SERVICE_ROLE_KEY`: يجب أن يساوي نفس المفتاح محليًا حتى تستخدم صفحات التطبيق ومسارات السيرفر نفس قاعدة EAH.
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` أو `NEXT_PUBLIC_SUPABASE_ANON_KEY`: مفتاح عام للقراءة فقط يستخدمه Seeder لاختبار حدود anon قبل الكتابة.
- `NEXT_PUBLIC_SUPABASE_URL`: يجب أن يطابق الهدف نفسه.
- `EAH_QA_TARGET_MODE=same-project-prelaunch`.
- `EAH_PRELAUNCH_CONFIRMATION=I-ACKNOWLEDGE-EAH-PRELAUNCH-SAME-DB`.
- `EAH_PRELAUNCH_BACKUP_MANIFEST`: المسار المحلي المطلق لملف manifest الذي أنشأته أداة Backup.
- `EAH_ALLOW_QA_ACCOUNT_SEED=yes`: تفعيل Seeder بعد تحقق جميع الشروط.
- `EAH_QA_ALLOW_FIXTURE_CLEANUP=yes`: السماح بالتنظيف الحقيقي فقط مع عبارة تأكيد الدفعة.
- `DEMO_BYPASS_QA_FILTER=true`: معاينة الأنشطة المنشورة التجريبية داخل خادم development المحلي فقط.
- `EAH_E2E_ADMIN_PHONE` و`EAH_E2E_ADMIN_PASSWORD`: بيانات دخول الأدمن الحالي للاختبار المحلي فقط؛ لا تخزن في Git أو ملف بيانات الاعتماد.

التفاصيل والأوامر خطوة بخطوة في `docs/qa/README.md`.

## بوابة تسرب البيانات العامة — اكتشاف 2026-12-05

القراءة المباشرة لتعريف `public.search_businesses` في قاعدة EAH الحالية أثبتت أنه يرجع الأنشطة المنشورة دون استثناء `qa-test-*` أو `eah-qa-test-*`. بعض مسارات التطبيق كانت تخفي هذه البادئات في طبقة Next.js، لكن RPC مباشرة ظلت غير محمية. لذلك لا يجوز إنشاء أي Fixture منشور قبل تطبيق أربع migrations بالترتيب التالي على نفس EAH بعد Backup:

1. `docs/migrations/2026-11-20-can-interact-scope-authenticated-user.sql` — يقصر `can_interact(uuid)` على حساب المستدعي، ويمنع anon من التنفيذ، مع السماح لـservice_role بعد تفويض الخادم.
2. `docs/migrations/2026-12-02-public-business-qa-boundary.sql` — ينشئ `is_public_non_qa_business` ويضبط سياسة قراءة النشاط الأب والعروض والوسائط وطرق التواصل العامة
3. `docs/migrations/2026-12-02-public-child-qa-boundary.sql` — يضبط سياسات الفروع والمواقع والتعليقات والتقييمات والتفاعلات والبيانات التابعة
4. `docs/migrations/2026-12-02-public-search-definer-hardening.sql` — يحدّث RPC البحث ويقوي صلاحيات ومسارات SECURITY DEFINER

امتداد `pgtap` متاح في المشروع لكنه غير مثبّت حاليًا. بعد Backup والمigrations، نفذ `CREATE EXTENSION IF NOT EXISTS pgtap WITH SCHEMA extensions` مرة واحدة، ثم شغّل `web/supabase/tests/can-interact-scope.test.sql` و`web/supabase/tests/public-qa-fixture-boundary.test.sql` باستخدام `pg_prove`. يحتوي الاختبار الأول على 9 assertions والثاني على 86 assertion، ويغطي الاختبار الثاني البادئتين القديم والجديد، ورفض القراءة المباشرة لحساب authenticated من غير مالك، وإبقاء السجلات العامة الحقيقية ظاهرة، وحواجز RPC وحقول إشعار الرد على التقييم. جميع Sentinels تُنشأ في Transaction وتنتهي بـROLLBACK. لا تثبت Registry ولا تبدأ Seeder إذا فشل assertion واحد.

بعد تركيب Registry، يكرر Seeder فحصًا حيًا عبر مفتاح anon/publishable: يجب أن ترجع دالة `is_public_non_qa_business` قيمة false لعينة QA تاريخية، ولا يظهر النشاط في REST، ولا يرجع RPC البحث صفًا يحمل أي بادئة QA، ولا تظهر العروض والموارد العامة التابعة. هذا الفحص للقراءة فقط ويحدث قبل تسجيل batch أو إنشاء حساب. لا يثبت هذا وحده كل جوانب RLS؛ pgTAP هو بوابة قاعدة البيانات، وفحص Seeder هو حاجز إضافي يمنع الخطأ التشغيلي.

**الحالة وقت المراجعة:** هذه migrations ما زالت في Git فقط ولم تُطبق على EAH. لا Backup حي ولا Registry ولا Seed batch. لا تعتبر حد البحث العام أو حد الموارد التابعة مفعّلًا حتى تطبيق SQL وتشغيل الاختبار على قاعدة المشروع نفسها.

## فحص RPC والحدود العامة المكتشف — 2026-12-05

تعريف `public.search_businesses` الحي في قاعدة EAH كان يرجع الأعمال المنشورة دون استبعاد بادئتي `qa-test-*` و`eah-qa-test-*`. هذا خلل مستقل عن فلاتر صفحة Next.js، ويمنع Seed الأنشطة المنشورة حتى إصلاحه في قاعدة البيانات.

الحل المخطط والملفات الموجودة في Git:
1. `docs/migrations/2026-12-02-public-business-qa-boundary.sql`
2. `docs/migrations/2026-12-02-public-child-qa-boundary.sql`
3. `docs/migrations/2026-12-02-public-search-definer-hardening.sql`

جرى إصلاح `reply_to_review` داخل Migration البحث لتستخدم `notification_type` و`deep_link` و`review_reply` بدل أسماء أعمدة غير موجودة في جدول الإشعارات. واختبار pgTAP تم توسيعه ليتأكد من إخفاء البادئتين معًا. لم تُطبق migrations على قاعدة EAH حتى الآن. امتداد PGTAP غير مثبت وقت المراجعة.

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
- The CLI dump covers application roles/schema/data but excludes managed Auth/Storage; it is not PITR or a full platform recovery. A verified downloaded/decrypted manifest is still required before any guarded same-project QA operation.
