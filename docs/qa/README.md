
### QA schema-only import and current blockers — 24 December 2026

- Owner imported only schema.sql from the encrypted prelaunch export into isolated eah-qa, then ran an owner-held upgrade/test script. Reported result: 365 passed / 54 failed. The SQL and named failure output are not tracked, so this is not reproducible acceptance evidence.
- This import is not a verified backup/restore. It created the application schema manually and did not establish an application migration ledger.
- Read-only audit: 85 public tables + one private table; all public tables have RLS; eight public tables have no policies; pgTAP 1.3.3 is installed. The queried tables businesses, business_media, site_designs, subscription_plans, business_subscriptions, ad_slots and ad_slot_pricing each contain zero rows.
- The postgres public default ACL still grants MAINTAIN, TRUNCATE and TRIGGER to anon/authenticated. The updated 114-check security catalog currently has 11 named failures; public child privacy is 28/30. Exact assertions and reasons are recorded in `docs/operations/QA_SCHEMA_IMPORT_REVIEW_2026-12-24.md`. The manifest is NOT_READY; remote PG17 restore proof, complete schema/source inventory, Default ACL evidence and external manifest hash are missing.
- Do not run further DDL/migrations or add fixtures. No fake Auth users or business records were created. The staged source branch now carries a fail-closed migration to restore only 14 reviewed system plans + 4 existing ad slots from non-personal Production configuration; it refuses partial/divergent values, creates no home_footer slot and invents no ad pricing. It remains unapplied until restore/baseline gates pass.
# EAH — سياسة QA الحالية وما قبل الإطلاق

## الحالة المعتمدة حاليًا — 23 ديسمبر 2026

**قرار الإطلاق: NO-GO.** لا أول نشاط حقيقي، ولا Production migration، ولا Preview قبل إغلاق بوابات قاعدة البيانات والاستضافة.

### Default ACL ومطابقة QA مع Production — مراجعة 23 ديسمبر 2026

- اختبار `security-boundary-catalog.test.sql` ما زال على **111 assertion**، وحارس التغطية يفرض هذه الخطة والـassertions الأربعة.
- على QA، إعداد `postgres` الافتراضي للجداول الجديدة داخل `public` يمنح `anon` و`authenticated` الامتيازات الثمانية: `SELECT/INSERT/UPDATE/DELETE/TRUNCATE/REFERENCES/TRIGGER/MAINTAIN`. على Production يمنح الافتراضي نفسه للأدوار المتصفحية فقط `MAINTAIN/TRUNCATE/TRIGGER`. QA أوسع من Production لأي جداول مستقبلية؛ لا تنشئ جداول التطبيق قبل إصلاح هذا الفرق ضمن خطة QA معتمدة.
- Default ACL الخاص بـ`supabase_admin` داخلي ومُدار من Supabase ولا يستطيع دور `postgres` تغييره. لا توجد حاليًا علاقات أو دوال مملوكة لهذا الدور داخل `public` في أي من المشروعين. الفحص المصدر يختبر ملكية الكائنات بدل مطالبة المشروع بإلغاء صلاحيات داخلية لا يملك التحكم فيها.
- QA تفتقد `pgtap` و`fuzzystrmatch`، وإصدار `supabase_vault` هو 0.3.2 على QA مقابل 0.3.1 على Production. لم يتم تثبيت أو تحديث أو حذف أي امتداد.
- على commit `d1de9f8`: Quality Gate [51386110962](https://github.com/NExB7R/EAH/actions/runs/51386110962)، CodeQL [51386111017](https://github.com/NExB7R/EAH/actions/runs/51386111017)، Invariants [51386110959](https://github.com/NExB7R/EAH/actions/runs/51386110959)، Context Map [51386111048](https://github.com/NExB7R/EAH/actions/runs/51386111048)، وFull Git History Secret Scan [51386111382](https://github.com/NExB7R/EAH/actions/runs/51386111382) SUCCESS.
- **حد التحقق:** DB companion = `NOT RUN` وRLS/pgTAP = `SKIPPED`. لم تُنفذ assertions ضد أي قاعدة، ولم تتغير grants/defaults أو المخطط أو البيانات أو الامتدادات.

### بوابة تشغيل قاعدة QA — مراجعة 23 ديسمبر 2026

- الـ workflow يدوي فقط: يتطلب تأكيد أربع خانات Boolean و`EAH_RLS_TESTS_ENABLED=true`، ثم يتحقق من Project Ref الخاص بـQA. هذا الحارس يرفض Production، لكنه لا يثبت وجود مخطط EAH أو baseline.
- `confirm_qa_schema_baseline` مجرد تأكيد يدوي حاليًا؛ لا يوجد ملف baseline معتمد أو Manifest ببصمة SHA-256 يتم فحصه قبل أول DDL. الخطوة التالية في الـworkflow هي إنشاء امتداد pgTAP، ثم تطبيق 47 migration/patch تفترض أن مخطط EAH موجود مسبقًا.
- لأن QA لا تحتوي جداول أو دوال EAH ولا سجل migrations، **ممنوع تشغيل الـworkflow حاليًا حتى لو كانت جميع خانات التأكيد مفعلة**. قد يثبت الامتداد ثم يفشل عند أول patch يعتمد على كائن غير موجود.
- المطلوب قبل أي تشغيل: Backup QA مشفر ومتحقق، Restore drill ناجح، baseline كامل ذو مصدر موثق وبصمة مطابقة، إصلاح Default ACL الخاص بدور `postgres` على QA، ثم إضافة verifier يفشل قبل pgTAP إذا غاب الملف أو اختلفت بصمته/المشروع/إصدار PostgreSQL. لا توجد تغييرات قاعدة بيانات أو hosting خلال هذه المراجعة.


#### حارس خط الأساس قبل أي DDL — 24 ديسمبر 2026

- أضيف `web/scripts/verify-qa-schema-baseline.mjs` إلى مسار RLS/pgTAP، ويعمل بعد التحقق من هوية قاعدة QA وقبل أي DDL. بعد نجاح التحقق، يطبق الـworkflow ملف `schema.sql` المعتمد أولًا، ثم migrations المثبتة في Manifest، ثم يثبت امتداد pgTAP قبل الاختبارات.
- يشترط الحارس Manifest حالته `VERIFIED` وبصمة Manifest خارجية من متغير بيئة GitHub `EAH_QA_SCHEMA_BASELINE_MANIFEST_SHA256`، ومخطط PostgreSQL 17، ومشروع QA المحدد، ودليل Restore على PostgreSQL 17 مؤقت ومعزول، ومراجعة Default ACL موثقة.
- يتحقق أيضًا من بصمة ملف `schema.sql`، وترتيب وبصمات ملفات migrations المدرجة، وعدم وجود تغييرات على مصادر SQL منذ commit خط الأساس. ويشترط تصنيف كل ملف SQL متتبع تحت `docs/migrations/` و`web/supabase/migrations/` مرة واحدة ببصمته وسبب الاستبعاد أو إدراجه في سلسلة التأسيس؛ كما يطابق قائمة التأسيس المرتبة مع كل الملفات المصنفة `apply` دون نقص.
- الملف الحالي `web/supabase/qa-baseline/manifest.json` متعمد أن يحمل `NOT_READY`، ولا يوجد ملف `schema.sql` معتمد أو متغير بصمة مضبوط. لذلك يظل تشغيل DDL مغلقًا ويفشل قبل أي كتابة حتى بعد تحديد كل خانات التأكيد.
- أضيفت 23 حالة اختبار Node بلا شبكة أو اتصال بقاعدة البيانات. لا يثبت ذلك Restore أو RLS/pgTAP ولا يغير أي قاعدة؛ إنه يمنع تجاوز غياب الأدلة بالضغط على التأكيدات فقط.

## الحالة الأساسية لـQA — 23 ديسمبر 2026

مشروع `eah-qa` نشط على PostgreSQL 17.12. الفحص الإداري للقراءة فقط يؤكد عدم وجود علاقات أو دوال EAH في `public` أو `private` ولا سجلات migrations للتطبيق. مخططات Supabase المُدارة مثل Auth وStorage وRealtime موجودة؛ لا تصف قاعدة المشروع كلها بأنها بلا جداول. تم إنشاء نسخة QA مشفرة في run `51440302867` واجتازت التحقق المحلي من الأرشيف والـManifest وبصمات الملفات. **Restore drill وclean-install schema baseline ما زالا غير موثقين**. لم يتم أي DDL أو DML.
### حالة QA الفعلية — مراجعة 23 ديسمبر 2026

QA تحتوي مخططات Supabase المُدارة، لكنها لا تحتوي علاقات أو دوال EAH داخل `public` أو `private`، ولا سجل migrations للتطبيق. QA تفتقد `pgtap` و`fuzzystrmatch`، و`supabase_vault` إصدار 0.3.2 مقابل 0.3.1 في Production؛ لا تغيّر الامتدادات قبل baseline وموافقة DDL. الأمر `qa:backup:prelaunch` يستهدف Production فقط وليس نسخة QA. نسخة QA المشفرة موجودة وتم التحقق من سلامتها؛ **الاستعادة وclean-install baseline لم يثبتا بعد**.

## الحالة المعتمدة حاليًا — 22 ديسمبر 2026

**قرار الإطلاق: NO-GO.** لا أول نشاط حقيقي، ولا Production migration، ولا Preview قبل إغلاق بوابات قاعدة البيانات والاستضافة.


### تحديث حدود إنشاء الطلبات — 22 ديسمبر 2026

- أضيف المصدر `20261222160000_restrict_order_requests_to_validated_server_writes.sql`: سحب INSERT من `PUBLIC/anon/authenticated` على مستوى الجدول والأعمدة، والإبقاء على قدرة `service_role`، وإضافة Trigger يتحقق من هوية المشتري والنشاط المنشور غير التجريبي والمالك البايع وإعدادات الطلب ونوافذ التشغيل تحت أقفال صفوف.
- تحوّل `submitOrder` إلى الإدخال عبر Server Action بعميل الخدمة بعد تحقق الجلسة ومحدد المعدل وبيانات الطلب والملفات المرفقة. لم يظهر استدعاء آخر ينشئ `order_requests` مباشرة في البحث الحالي عن callsites.
- زاد `security-boundary-catalog.test.sql` من 87 إلى **107 assertions**؛ أضيفت 20 assertion كتالوجية لا تنشئ أي صف. حارس التغطية يطلب الآن خطة 107 وكل assertions الجديدة ويشترط وجود migration داخل تسلسل QA اليدوي.
- أول Quality Gate بعد تغيير الاختبار فشل فقط لأن الحارس القديم ظل يتوقع 87. تم تصحيح regex/الخطة وإضافة assertions المطلوبة؛ نتائج إعادة التشغيل تسجل بعد اكتمالها.
- **لم تُطبق migration على Production أو QA.** قاعدة QA ما زالت بلا مخطط EAH، والنسخ الاحتياطي/الاستعادة وbaseline غير موثقين. RLS/pgTAP لا تزال **SKIPPED / NOT RUN**، ولا يُسمح بتفعيل workflow اليدوي أو إضافة بيانات تجريبية.

- آخر cross-role responsive UI checkpoint موثق: `b388c586ae4e3687a281c096c96cd61e2f26b387`؛ smoke العام 24/24 على `9eab53d`، ولا يوجد ادعاء باختبار جلسات الأدمن/البايع/المشتري الحقيقية.
- **آخر Quality Gate على hardening المصدر — 22 ديسمبر:** [51066942523](https://github.com/NExB7R/EAH/actions/runs/51066942523) على tooling `09de07a`: **SUCCESS** — 149/149 ملفات اختبار و871/871 اختبار وحدة، TypeScript، ESLint، Prettier للملفات المعدلة، Stylelint، Webpack، QA fixture safety (61/61)، DB target guard (8/8)، SQL scanner (13/13)، فحص 27 ملف SQL، inventory (34 test files: 26 read-only / 7 blocked legacy / 1 deferred)، كتالوج RLS 107 assertions، Knip وjscpd؛ Production-only npm audit: **0 vulnerabilities**.
- حارس كتالوج RLS أُصلح: 15 predicate مكررًا استُبدلت بفحوص مستقلة، وأضيفت قاعدة regression تمنع تكرار شرط `qual/with_check ILIKE` نفسه. هذه static/catalog evidence فقط وليست تشغيلًا لـRLS/pgTAP.

- CodeQL [51066942432](https://github.com/NExB7R/EAH/actions/runs/51066942432)، Invariants [51066942402](https://github.com/NExB7R/EAH/actions/runs/51066942402)، Context Map [51066942439](https://github.com/NExB7R/EAH/actions/runs/51066942439)، وFull Git History Secret Scan [51066942417](https://github.com/NExB7R/EAH/actions/runs/51066942417): **SUCCESS**. Public UI Smoke [51065372829](https://github.com/NExB7R/EAH/actions/runs/51065372829): **24/24 SUCCESS**.
- RLS/pgTAP على QA ما زالت **SKIPPED / NOT RUN**؛ لا تُعتبر فحوص الكود إثباتًا لأمان قاعدة البيانات.
- قاعدة QA eah-qa نشطة على PostgreSQL 17.12، لكن مخطط التطبيق فارغ: لا جداول أو Views أو Functions أو Sequences أو سياسات RLS في public، ولا migration ledger أو سجلات Auth/Storage.
- اتصال psql المحلي لا يصل إلى Session Pooler 5432 أو Transaction Pooler 6543. تكامل Supabase يتيح فحصًا إداريًا للقراءة فقط، لكنه لا ينتج Backup قابلًا للاستعادة.
- لا يوجد Backup/Restore موثّق ولا canonical schema baseline. لا DDL/DML/ترحيلات/pgTAP. Workflow قاعدة البيانات Manual-only وينفذ DDL؛ لا تشغّله لاختبار الاتصال.
- **إعادة فحص Production للقراءة فقط — 22 ديسمبر:** آخر migration مسجلة هي `20261211110948`. السياسة الحية `businesses_public_select` ما زالت تستهدف `anon, authenticated` وتتحقق من `is_published` فقط؛ مع column-level SELECT grants، يوجد **50 نشاطًا منشورًا** ببادئات QA/demo قابلًا للوصول عبر القراءة المباشرة. الترحيل `20261211120000_restrict_direct_business_reads_to_public_anon.sql` يحصر السياسة في anon ويستبعد البادئات الثلاث، لكنه غير مسجل على Production.
- **P1 — كتابة المحادثات:** `authenticated` لديه INSERT/UPDATE على `chats/messages` مع سياسات permissive تسمح بمسارات مباشرة خارج `start_chat`. المصدر يحتوي `20261216122000_make_chat_writes_rpc_only.sql` لسحب هذه الصلاحيات؛ غير مطبق حيًا. كان عداد rows في الجدولين 0 وقت الفحص.
- **RPCs متأخرة عن المصدر:** `start_chat` ما زالت بلا QA prefix guard وبلا معالجة التزامن؛ `request_promo_post` بلا public/non-QA parent guard؛ `reply_to_review` بلا approved/single-reply/parent guard؛ `review_promo_post` تقبل replay؛ وaccept/reject invitation بلا row lock. توجد migrations مصدرية مقابلة، لكنها غير مسجلة في Production.
- عدد الصفوف وقت الفحص كان 0 في `chats`, `messages`, `promo_posts`, `business_reviews`. هذا لا يلغي خطر مسارات الكتابة قبل إدخال بيانات حقيقية.
- Supabase Advisor/Issues: 0 نتائج Critical؛ لا تزال تحذيرات 5 anon و43 authenticated SECURITY DEFINER، و114 تداخلًا لسياسات permissive، وتعطيل Leaked Password Protection. راجع `docs/SECURITY.md` و`docs/ERROR_REGISTER.md`.
- فشل Quality Gate الأول على تعديل الكتالوج لأن guard ظل يتوقع 87 بدل 107؛ تم تصحيح regex وخطة assertion، وإضافة required assertion names واشتراط migration في سلسلة QA اليدوية. إعادة التشغيل [51066942523](https://github.com/NExB7R/EAH/actions/runs/51066942523) **SUCCESS**. قاعدة البيانات لم تُشغّل: companion job **NOT RUN** وRLS/pgTAP **SKIPPED**.
- PR #72 ما زال Draft وغير مدمج؛ عند مقارنة main `76063f0` بتاريخ 22 ديسمبر كان فرعه 144 commit ahead / 204 behind منذ merge base `a38d9a7`. لا تدمجه أو تحدثه تلقائيًا؛ إصلاحاته غير مطبقة على Production.
- سجلات المشروع السابقة تصف Vercel على Hobby، لكن API المتصل أعاد 403 في آخر إعادة فحص، لذا الخطة وdeployment inventory الحاليان غير قابلين لإعادة التحقق. لا توجد QA Preview Service Role key؛ لا Preview/deploy أو اشتراك قبل حسم الأهلية التجارية وموافقة المالك وتجهيز QA.

### ملفات SQL التاريخية المتقاعدة

- docs/qa/verify-launch.sql وverify-launch-unified.sql أصبحا fail-closed؛ كانا يعتمدان على حسابات Auth وأنشطة وطلبات وتقييمات اصطناعية.
- ملفات docs/rollback/*.sql الخمسة أصبحت fail-closed لأنها تعيد سياسات/صلاحيات أضعف. لا تستخدمها كمسار rollback. النص الأصلي محفوظ في Git history للمراجعة التاريخية فقط.
- اختبار Node ضمن qa:test يحرس 8 مسارات SQL صريحة. إجمالي الملفات المتقاعدة 20 (19 ancillary + ملف profile one-off)، وكل كتلة تنتهي بـ END; سليمة. QA fixture safety نجحت **61/61** في آخر Quality Gate.

**لا توجد حاجة لأي اختبار هاتف أو حسابات وهمية.** تفاصيل الحالة وأدلتها: docs/operations/LAUNCH_READINESS_STATUS_2026-12-21.md.

---

## Historical automated checkpoint — 19 December 2026 (superseded by the current status above)

**Latest tested application/source SHA:** `43b54851089deaa8880ef28d77e775654cb3a4e6` (Quality Gate and source workflows linked below). Subsequent `main` commits through `1d64d09ff646e392acadd07bdb6e92dfc8a939b6` changed documentation only; no application/source code changed after the tested SHA. The latest docs-only parent commit's Full Git History Secret Scan [50529653534](https://github.com/NExB7R/EAH/actions/runs/50529653534) succeeded.  
**Release decision:** **NO-GO** for the first real activity, production migrations, public launch, or Vercel Preview.

- Quality Gate [50528658700](https://github.com/NExB7R/EAH/actions/runs/50528658700), CodeQL [50528658719](https://github.com/NExB7R/EAH/actions/runs/50528658719), Invariants [50528658691](https://github.com/NExB7R/EAH/actions/runs/50528658691), Context Map [50528658732](https://github.com/NExB7R/EAH/actions/runs/50528658732), and Full Git History Secret Scan [50528658708](https://github.com/NExB7R/EAH/actions/runs/50528658708) all completed **SUCCESS** on this SHA.
- Quality Gate completed TypeScript, ESLint, changed-file Prettier, Stylelint, Webpack build, QA fixture safety (60/60), QA DB-target guard (8/8), SQL scanner regression cases (11), SQL read-only source scan (27 files: 26 selected pgTAP + `rls-audit.sql`), full 34-test inventory/coverage guard, Vitest, production npm audit, Knip and jscpd successfully.
- `security-boundary-catalog.test.sql` now contains **107 planned catalog assertions** (four newly added business-media checks). These are source assertions only; none were executed against a database. The actual RLS/pgTAP job is **SKIPPED**, and the companion job records **NOT RUN**. This is not an RLS pass.
- The QA DDL job is manual-only on `main`, requires four required Boolean acknowledgements defaulting to false, `EAH_RLS_TESTS_ENABLED=true`, and GitHub Environment `eah-qa-ddl`. The owner must configure required reviewers on that Environment. QA backup/restore and clean-install schema baseline remain unverified; QA SQL/catalog reads still fail connector authentication.
- **Fresh read-only Production check for `business_media` — 23 December:** 0 rows and 0 duplicate published logo/cover groups; the image-sync trigger and published/non-QA public SELECT policy exist; the partial unique index `business_media_one_published_primary_per_business` is absent. RLS is enabled, with only owner/public SELECT policies and no write policies. `authenticated` still has table INSERT/UPDATE/DELETE/MAINTAIN plus column INSERT/UPDATE grants on all 8 columns; `anon` has MAINTAIN but no DML. Direct browser DML is currently blocked by RLS, but these grants remain a defense-in-depth gap. Both application write routes use the service-role client after server-side admin/merchant authorization; the missing unique index still leaves a concurrent first-insert race. Draft PR #72 contains the fail-closed index/grant migration, but it is not on `main` or applied. The catalog assertions intentionally fail until this target state is established.
- Supabase Advisors: **0 critical security/performance issues** and no health warnings at the queried threshold. Remaining warnings include 5 anon-executable SECURITY DEFINER functions, 43 authenticated-executable SECURITY DEFINER functions, 114 multiple-permissive-policy overlaps, and disabled leaked-password protection. The five anonymous functions were reviewed: the two admin booleans are used by PUBLIC-target RLS policies and return false with no UID; the follower-count and business-search RPCs are bounded public discovery functions with publication/QA filters. Do not blanket-revoke these grants. The 43 authenticated functions and policy overlaps still need per-function/table review.
- Production migration history last verified at `20261211110948`; **ten** later source migrations are now present in Git but unrecorded in Production, including `20261222160000_restrict_order_requests_to_validated_server_writes.sql`. The existing source migrations do not yet implement the business-media unique index / browser-role grant revocation.
- GitHub repository remains **Public**. Vercel Hobby is not cleared for EAH's commercial intent; Preview still lacks a dedicated QA Service Role key. Vercel deployment lookup for this SHA returned no matching deployment. This commit included `[skip netlify]`; Netlify history remains inaccessible from connected tools.
- No production/QA DDL or DML, migration, synthetic fixture/account, Storage upload, secret change, provider-setting change, or deployment was performed. A Supabase CLI invocation needed to generate the migration timed out; no migration filename was fabricated and no DDL was run.

This checkpoint supersedes older source SHAs, 83-assertion catalog counts, pending-CI statements, and prior live-media audit wording below.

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

المشروع المنفصل `eah-qa` ذو Project Ref `qtuiklyvlboazwcgyvoz` ACTIVE_HEALTHY على PostgreSQL `17.12.0.002` في `eu-central-1`. فحص Supabase integration للقراءة فقط نجح يوم 21 ديسمبر وأكد أن مخطط التطبيق فارغ ولا توجد migrations أو سياسات RLS أو سجلات Auth/Storage. الاتصال المحلي عبر TCP إلى Pooler غير متاح، لكنه ليس شرطًا لمتابعة فحص الكتالوج عبر التكامل. لا يوجد Backup/Restore ولا Schema Baseline حتى الآن.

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
- على `main` الحالي يحتوي `security-boundary-catalog.test.sql` على 107 assertions كتالوجية عن السياسات والأدوار وgrants وRPCs؛ فرع PR #72 يضيف assertion إضافية. لا ينشئ أي صف تطبيقي.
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

- A read-only Production query returned 0 rows in `business_media` and 0 duplicate published logo/cover groups. The existing image-column sync trigger and public SELECT policy are present.
- The partial unique index `business_media_one_published_primary_per_business` is absent. `authenticated` retains table and column-level INSERT/UPDATE privileges plus DELETE/MAINTAIN; `anon` retains MAINTAIN without DML. The only current policies are SELECT policies, so RLS currently blocks direct browser writes. Draft PR #72 stages the remediation migration but remains unmerged; no migration was applied.
- Draft PR #72 now contains a reviewed migration to add the partial unique index and revoke browser table/column write grants. It is not merged and is not part of current `main`; its catalog assertions remain unexecuted on a live database.
- The QA backup/restore, canonical schema baseline and RLS/pgTAP remain prerequisites; do not hand-run this migration on Production.

### أداة نسخة QA المشفرة — 23 ديسمبر 2026

أُضيف مسار مستقل لنسخة قاعدة QA فقط، ولا يعيد استخدام أمر `qa:backup:prelaunch` المرتبط بـProduction:

- Workflow يدوي على `main` فقط، داخل GitHub Environment مستقل اسمه `eah-qa-backup`، ويتطلب كتابة `BACKUP-EAH-QA-ONLY`.
- يعتمد فقط على السرّين `EAH_QA_DATABASE_URL` و`EAH_QA_BACKUP_AGE_RECIPIENT` داخل الـEnvironment نفسه. لا يستخدم `SUPABASE_DB_URL` ولا أي بيانات اتصال Production.
- الأداة ترفض أي Project Ref غير `qtuiklyvlboazwcgyvoz`، وتقبل Direct أو Session Pooler على 5432 مع TLS، وتتحقق من أن إصدار PostgreSQL هو 17 قبل التصدير.
- تنشئ roles/schema/data منفصلة، وManifest ببصمات SHA-256 وصلاحيات ملفات 0600 ومجلد 0700. يتم تشفير الأرشيف قبل رفع أي Artifact؛ المرفوع هو الملف المشفر وبصمة الأرشيف فقط، ومدة الاحتفاظ 7 أيام.
- نسخة CLI لا تتضمن مخططات Auth وStorage المُدارة أو امتداداتها، ولا bytes الخاصة بالملفات أو Edge Functions أو إعدادات المشروع أو أسرار Vault. الفحص السابق سجل عدم وجود Auth users أو Storage buckets/objects في QA، لكن ذلك لا يجعل النسخة نسخة كاملة.
- **تم إنشاء نسخة QA والتحقق من سلامتها؛ Restore لم يُختبر.** run `51440302867` نجح ورفع Artifact مشفرًا فقط. تفاصيل التحقق المحلي في [runbook النسخ والاستعادة](../operations/QA_BACKUP_AND_RESTORE.md). هذا لا يفتح بوابة migrations أو RLS/pgTAP تلقائيًا.


### تحقق CI لأداة Backup QA — 23 ديسمبر 2026

- Quality Gate على مصدر أداة النسخ `29626448`: [51394428558](https://github.com/NExB7R/EAH/actions/runs/51394428558) **SUCCESS**، ويشمل `qa:test` والحراس الثابتة والبناء.
- تصحيح Workflow context على `79d5dee6`: Quality Gate [51394623456](https://github.com/NExB7R/EAH/actions/runs/51394623456)، CodeQL [51394623484](https://github.com/NExB7R/EAH/actions/runs/51394623484)، Invariants [51394623379](https://github.com/NExB7R/EAH/actions/runs/51394623379)، وSecret Scan [51394623258](https://github.com/NExB7R/EAH/actions/runs/51394623258) كلها **SUCCESS**.
- حدث فشل تحقق Workflow أولي بسبب وضع `runner.temp` داخل job-level `env`; نُقل إلى step-level `env` في `79d5dee6` واختفى فشل ملف الـWorkflow. لم تُشغّل وظيفة النسخ نفسها.
- النسخة المشفرة run `51440302867` **SUCCESS**، وتم تنزيلها وفك تشفيرها والتحقق من SHA-256 للأرشيف والملفات. Restore drill ما زال **NOT VERIFIED**. GitHub Environment والسرّان QA-only تم إعدادهم؛ لا توجد قيم أسرار في المستودع أو هذا التوثيق. RLS/pgTAP ما زالت **SKIPPED / NOT RUN**.

Supabase CLI dump configuration additionally excludes the managed Storage bucket tables `storage.buckets_vectors`, `storage.vector_indexes` and `storage.buckets_analytics` from the data-only export, matching the platform restore guidance. This does not include Storage object bytes or managed Storage/Auth schemas.

- التعديل `a4f4849e` أضاف استبعاد `storage.buckets_analytics` إلى جانب جداول vector. Quality Gate [51396091019](https://github.com/NExB7R/EAH/actions/runs/51396091019)، CodeQL [51396090925](https://github.com/NExB7R/EAH/actions/runs/51396090925)، Invariants [51396090867](https://github.com/NExB7R/EAH/actions/runs/51396090867)، Context Map [51396090918](https://github.com/NExB7R/EAH/actions/runs/51396090918)، وSecret Scan [51396090939](https://github.com/NExB7R/EAH/actions/runs/51396090939) كلها **SUCCESS**. DB companion = NOT RUN؛ RLS/pgTAP = SKIPPED. **في تاريخ هذا التحقق** لم تكن أداة النسخ قد شُغّلت بعد؛ حالة النسخة الحالية موثقة في قسم التحقق اللاحق أعلاه.


### خطوات إعداد وتشغيل Backup QA يدويًا

راجع الدليل التشغيلي الجديد: [QA backup and restore runbook](../operations/QA_BACKUP_AND_RESTORE.md). يحتوي على إنشاء مفتاح age محلي، تهيئة Environment eah-qa-backup، إدخال السرّين عبر GitHub CLI دون طباعتهما، تشغيل النسخة يدويًا، تنزيل الأرشيف المشفر والتحقق من SHA-256 وفكّه محليًا.

**نسخة Backup فعلية موجودة وتم التحقق من سلامتها. Restore غير منفذ بعد**؛ لذلك يجب أن يظل `restore_drill = NOT_VERIFIED`. الدليل لا يجيز تشغيل DDL أو migrations.
