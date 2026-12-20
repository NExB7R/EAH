## Current verified handoff checkpoint — 20 December 2026

**Release decision: NO-GO.** Do not add the first real activity, apply Production migrations, enable public launch, or create a Vercel Preview yet.

### Verified source and CI
- `main` is at `a38d9a729ce87110459d5837b90af3f8a46ed893`. Quality Gate, CodeQL, Invariants, Context Map, and Full Git History Secret Scan all completed SUCCESS on that commit.
- The latest code-bearing PR #72 head `60ce6b9c49973793b7d52e95da1d658c532af904` passed Quality Gate, CodeQL, and Invariants. Quality Gate includes TypeScript, ESLint, Prettier, Stylelint, Webpack build, QA guard tests, SQL scanner/inventory guards, **147 test files / 859 tests**, production npm audit (0 vulnerabilities), Knip and jscpd. Subsequent PR commits are documentation-only.
- RLS/pgTAP remains SKIPPED / NOT RUN. Source/catalog assertions are not a database security pass.
- PR #72 remains DRAFT and unmerged: [business-media uniqueness and server-only writes](https://github.com/NExB7R/EAH/pull/72).

### Database and launch facts
- Production has 104 applied migration records; latest is `20261211110948`. Nine timestamped source migrations on `main` are not recorded in Production. The QA workflow now lists 47 migration files on `main`; PR #72 adds three staged migrations (business-media index/grant, chat/message column grants, and server-only review projection), for 50 files on that branch. Neither list is a clean-install schema baseline.
- The staged media migration revokes browser table-level INSERT/UPDATE/DELETE/TRUNCATE/MAINTAIN plus column-level INSERT/UPDATE and creates a partial unique published logo/cover index. A second staged migration revokes column-level INSERT/UPDATE on all columns of `chats` and `messages`, because these independent grants survive a table-level REVOKE. Neither has been merged or applied.
- Production contains 50 businesses, all published and all synthetic `qa-test-` rows; it contains zero real/non-QA businesses and zero owners. Related data: 10 offers, 50 contact methods, 3 active subscriptions. Ten related audit-log rows must be preserved. Exact scope/effects are recorded in `docs/operations/PRODUCTION_QA_DATA_CLEANUP_INVENTORY_2026-12-20.md`; no deletion was performed.
- Production has a **P1 direct parent-read exposure**: `anon` can read 41 columns and `authenticated` can read 57 columns from `businesses`; the current public policy applies to both roles and only checks publication. Read-only role checks returned all 50 synthetic activities for both. The source migration `20261211120000_restrict_direct_business_reads_to_public_anon.sql` is not in the Production ledger; the catalog test now verifies anon-only, published/non-QA scope with owner/admin policies retained.
- Branch/location child tables also have column-level SELECT grants for browser roles, while their live read policies only check publication and do not exclude QA parents. There are currently 0 branch/location rows linked to the 50 synthetic businesses. Source migration `20261211121000_scope_branch_and_location_reads_to_public_businesses.sql` fixes the policies through the private non-QA parent helper and preserves owner/admin access; it is absent from Production.
- Production chat/message table-level and column-level browser-write grants and permissive participant UPDATE policies remain live; `start_chat`, promo review, partner transitions, and merchant report still differ from their staged source fixes. Read-only evidence is in `docs/operations/READ_ONLY_LAUNCH_SECURITY_RECHECK_2026-12-19.md`.
- QA metadata is ACTIVE_HEALTHY, but SQL authentication fails. No verified QA backup/restore or canonical schema baseline exists. Do not enable the manual DDL job before all gates and owner approval.
- No Production/QA DDL or DML, backup/restore, seed, fake account, fixture, deletion, or deployment was performed.

### Hosting and release controls
- Vercel account remains Hobby, not eligible for EAH's planned commercial use. No trial/upgrade/payment/deployment was initiated.
- Vercel Preview has QA URL/publishable key/allow-list, but no QA-only `SUPABASE_SERVICE_ROLE_KEY`. Never copy the Production key into Preview.
- GitHub repository remains Public; owner review of repository visibility and collaborators remains open.
- Full Git-history Gitleaks scan passed on the recorded source snapshot; this does not replace rotation of any independently exposed credentials.
- The launch runbook now records the actual NO-GO gates: `docs/LAUNCH_DAY_RUNBOOK.md`.

### Non-negotiable test-data policy
No fake/disposable accounts, generated activities, fixtures, storage uploads, or rolled-back application-row writes. Keep row-level behavior that requires fixtures marked NOT VERIFIED. The first real activity is added only after QA validation and exact, backed-up cleanup of the synthetic Production catalogue.

---

### Authenticated RPC and chat/write boundary — fresh read-only production review, 19 December 2026

The 43 authenticated-executable SECURITY DEFINER functions were inventoried by name, signature, fixed search_path and return type; this is not yet a complete manual review of every body. A deeper review of the high-impact mutation paths found the following **live production** gaps. The relevant migration files and matching read-only catalog assertions already exist on `main`, but are not recorded in the production migration ledger.

1. **P1 — direct chat/message writes remain available.** `authenticated` has direct INSERT/UPDATE grants on `public.chats` and `public.messages`. RLS is enabled and registered-account restrictive policies are present, but the permissive policies `chats_customer_insert`, `messages_chat_insert`, `chats_participants_update`, and `messages_chat_update` still allow a registered participant to create their own chat row for a supplied business ID, post messages in that chat, and update chat/message rows in conversations they participate in. A fresh read-only count found **50 published businesses** with `demo-`, `qa-test-`, or `eah-qa-test-` slug prefixes. The chat insert policy does not test publication or those prefixes. The direct write path therefore bypasses the stricter RPC boundary and can create chat/message rows for QA/demo activities. `anon` has no DML grants. Source migration `20261216122000_make_chat_writes_rpc_only.sql` revokes browser-role INSERT/UPDATE while preserving reads and service-role writes.

2. **P1 — promo approval can be replayed.** The live `review_promo_post` SECDEF body updates a row by id without `status = 'pending'`; repeated approvals can each extend an active subscription by another 15 days. Source migration `20261216120000_make_promo_post_review_transition_idempotent.sql` enforces a single pending-to-approved/rejected transition and only applies the benefit after a successful transition. The function already has an in-body super-admin check; anon cannot execute it.

3. **High — chat creation RPC omits QA exclusion and has a first-contact race.** Live `start_chat` checks `is_published` only, not demo/QA slug prefixes, and uses SELECT-then-INSERT. The valid unique index `chats_business_id_customer_id_key` prevents duplicate rows, but a concurrent losing request can fail on the unique key instead of reusing the existing chat. Source migrations `20261211115000_harden_start_chat_and_partner_invitation_transitions.sql` and `20261216123000_make_start_chat_idempotent_under_concurrency.sql` add non-QA validation and conflict-safe row reuse/locking.

4. **High — partner invitation accept/reject can race.** Live `accept_partner_invitation` and `reject_partner_invitation` read a pending row without `FOR UPDATE` and update by id without rechecking pending status. Concurrent decisions can both observe pending and race to conflicting outcomes. The source migration `20261211115000_harden_start_chat_and_partner_invitation_transitions.sql` locks the row and performs a conditional pending-state transition.

5. **High — merchant report has no maximum date range.** Live `merchant_business_report` clamps `p_days` to at least one but has no upper limit, allowing unbounded historical scans. Source migration `20261216121000_bound_merchant_business_report_period.sql` clamps requests to 1–365 days.

The selected `security-definer-rpc-boundaries.test.sql` already contains read-only catalog assertions for these intended boundaries: chat/business QA filters, partner invitation locks, promo single-use transition and benefit ordering, report-period cap, direct chat/message write revocations, and unique-key plus ON CONFLICT/row-lock idempotency. These tests passed the source-only scanner and Quality Gate on `43b5485`; they have **not** run against a database because RLS/pgTAP remains SKIPPED / NOT RUN.

**No live changes were made.** No chats, messages, promo decisions, subscriptions, invitations, or other application rows were created or changed. All corresponding source migrations remain unapplied in Production pending QA backup/restore, a clean schema baseline and explicit QA DDL approval.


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
- تسلسل CI على `main` يحتوي حاليًا على 47 ملف SQL أمنيًا/تصحيحيًا لقاعدة لديها Schema التطبيق بالفعل؛ فرع Draft PR #72 يضيف ترحيل وسائط واحدًا ليصبح العدد 48 على ذلك الفرع. هذه القوائم **ليست** clean-install baseline.
- بعد إعادة التنظيم أصبح أمر pgTAP يشغّل 26 اختبار pgTAP فقط، كلها اجتازت فحصًا ساكنًا يمنع DML/DDL وتغيير الصلاحيات. ويفحص الحارس أيضًا `rls-audit.sql` قبل تشغيله.
- أضيف `security-boundary-catalog.test.sql` ويحتوي 87 assertion كتالوجية عن السياسات والأدوار وgrants وRPCs؛ لا ينشئ أي صف تطبيقي.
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
- The catalog-only test was expanded from 83 to 88 assertions to lock in the required partial index, browser-role write revocations, public media policy and hardened trigger. This is a source expectation only; live RLS/pgTAP remains NOT RUN.
- Draft PR #72 now contains `web/supabase/migrations/20261219202715_business_media_primary_unique_and_revoke_browser_dml.sql`, which fails closed on duplicate groups, creates the partial unique index, and revokes browser table/column write grants. It is **not merged or applied**. The QA backup/restore, canonical schema baseline, authenticated QA database run and concurrent first-logo/cover validation remain required. Do not apply this migration to Production.

- Business reviews: current Production has zero rows. Existing triggers protect pending state, delivered-order verification, self-review and moderation fields, but browser access is broader than needed and the public page reads via anon despite no anon SELECT policy. Draft PR #72 stages a server-only public review projection and a restricted authenticated insights-column allowlist; the 88-assertion catalog suite checks its ACL target. It remains unmerged/unapplied and has not run against QA.
