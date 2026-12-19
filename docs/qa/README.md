> **قيد المالك — 2026-12-19 (يتقدم على أي تعليمات أقدم في هذا الملف):** يمنع المالك إنشاء أي حسابات Supabase Auth وهمية أو مؤقتة، ويمنع تشغيل Seeders أو سيناريوهات E2E التي تنشئ حسابات أو أنشطة أو Fixtures تجريبية. لذلك أوامر مثل `npm run qa:seed:accounts` وأي Seeder تابع و`npm run test:e2e` **موقوفة ولا يجوز تشغيلها** حتى لو كانت الوجهة مشروع QA مستقلًا وحتى لو وُجد أمر Cleanup لاحق. لا تستخدم حسابًا حقيقيًا كبديل لبيانات اختبار ولا تغيّر بياناته أو دوره. لا تعتبر معاملات SQL ذات `ROLLBACK` مبررًا لإنشاء مستخدم Auth؛ Auth وعمليات Storage والآثار الخارجية ليست بالضرورة جزءًا من معاملة PostgreSQL. المسموح لاحقًا — بعد استكمال Backup/Restore والـschema baseline — هو الاختبار غير الدائم باستخدام JWT claims داخل جلسة SQL ومعاملات تُرجع بـ`ROLLBACK`، والفحوصات read-only. أي اختبار واجهة يحتاج حسابًا أو Fixture جديدًا يظل محظورًا إلى أن يُعتمد مسار بديل لا ينشئ بيانات وهمية.

### اتساق حالات نوع النشاط المخصص

إجراء رفض النوع المخصص يحفظ الحالة `rejected`. ملف Migration الأصلي أنشأ قيدًا يسمح بـ`approved` و`pending` فقط، لذلك أُضيفت Migration تصحيحية مع pgTAP لتوسيع القيد إلى الحالات الثلاث. افحص القيد الفعلي في QA أولًا؛ لا تفترض أن تعريف قاعدة EAH الحية يطابق ملفات Git. لا تطبق هذه Migration على الإنتاج قبل نجاح QA والنسخ الاحتياطي والموافقة.

**حالة QA الحالية — 2026-12-16:** تم إنشاء مشروع Supabase مستقل باسم `eah-qa` في منظمة EAH، Project Ref `qtuiklyvlboazwcgyvoz`، منطقة `eu-central-1`، PostgreSQL 17.12، وحالته `ACTIVE_HEALTHY`. عرض تكلفة إنشاء المشروع كان `USD 0/month`. فحص الكتالوج read-only أكد أن مخطط التطبيق `public` فارغ (لا جداول أو Views أو Functions أو Policies أو migrations). امتداد pgTAP متاح لكنه غير مثبت. **المشروع لم يصبح بيئة اختبار جاهزة بعد:** لا توجد نسخة Backup مستقلة موثقة أو تجربة Restore، ولا يجوز تشغيل DDL أو Migration أو Registry أو Seed أو Cleanup أو pgTAP قبل توثيق Backup خاص به وتسوية سجل migrations وبناء baseline كامل قابل لإعادة الإنشاء. راجع `docs/operations/QA_PROJECT_BOOTSTRAP_2026-12-16.md`.

# EAH — استراتيجية بيانات واختبارات ما قبل الإطلاق

> **تحديث أمني نافذ — 2026-12-11 (حالة تاريخية):** مشروع EAH الأساسي ممنوع تمامًا كهدف QA. أزيل استثناء `same-project-prelaunch` من الحارس؛ لا Backup أو عبارة تأكيد تفتح استثناءً. في ذلك التاريخ لم تكن قاعدة QA مستقلة مؤكدة. المشروع المستقل الحالي موضح في تحديث 2026-12-16 أعلاه، لكنه لا يزال غير جاهز للاختبارات حتى Backup وتسوية الـbaseline.
>
> **مهم:** لم يتم إنشاء أي حساب أو نشاط أو طلب أو سجل QA في قاعدة Supabase خلال تجهيز هذه التعديلات. الـRegistry لم يُنشأ على قاعدة البيانات بعد. لا تبدأ Seeder قبل Backup وتثبيت ملف Registry.

- فحص Supabase أظهر عدم وجود development branches حاليًا. عرض السعر لإنشاء فرع QA مستقل: `USD 0.01344/hour`. لا تُنشئ الفرع أو تشغّل عليه أي شيء قبل موافقة المالك على التكلفة؛ ولا تستخدم EAH الأساسية بدلًا منه.

## القرار وحدود الأمان

- حالة المنتج **Pre-launch** وليست منصة أُطلقت للجمهور. اسم المشروع وإعداداته التقنية لا يغيران هذه الحقيقة.
- قاعدة العمل الأساسية المتصلة هي EAH؛ تُستخدم للمنتج فقط وليست هدفًا لبيانات Fixtures أو اختبارات قاعدة البيانات. مشروع QA يجب أن يكون منفصلًا وله Project Ref ومفاتيح مستقلة.
- يرفض كود الاختبار Project Ref الخاص بقاعدة EAH الأساسية دون أي استثناء؛ لا توجد صلاحية same-project ولا تسمح المتغيرات القديمة أو Backup بتجاوز الحظر. يسمح فقط بعنوان مشروع QA غير إنتاجي يطابق `EAH_QA_ALLOWED_PROJECT_REF` وعنوان التطبيق المحلي.
- لا تُعطّل حارس Project Ref ولا تُعدّل Project Ref الثابتة لتجاوز التحقق.
- الاختبار يضيف صفوفًا تجريبية جديدة فقط؛ لا يغيّر المستخدم أو النشاط أو المالك الحقيقي الموجود. لا ينظف سجلات QA التاريخية ذات البادئة `qa-test-` أو أي نشاط قديم.
- كل سجل جديد يُسجل داخل `eah_qa_fixture_records` قبل الانتقال إلى العنصر التالي، والحذف اللاحق يتم فقط من Registry وبمفتاح فريد وبترتيب عكسي.
- الأدوار الثلاثة فقط: الأدمن `super_admin`، البايع `merchant`، المشتري `customer`. الزائر حالة وصول لا دور.
- لا توجد مكالمات أو رسائل SMS/WhatsApp/Push أو بريد خارجي من Seeder. عناوين الويب والسوشيال تستخدم `example.invalid`، ولا يتم رفع ملفات إلى Storage أو Cloudinary.
- لا تشغّل `docs/seeds/cleanup.sql` أو أي Seed/Cleanup/Migration/Registry أو pgTAP على قاعدة EAH الأساسية.

## ما الذي يفعله Seeder؟

ينشئ ثلاث هويات اختبار فقط: مشتريًا وبايعين منفصلين. يتحقق من حساب الأدمن الحالي ويستخدمه كفاعل للعمليات الإدارية، لكنه **لا ينشئه أو يغيّر كلمة مروره أو دوره أو ملفه ولا يضعه في ملف بيانات اعتماد الاختبار**. اختبارات Playwright للأدمن تعتمد بيانات دخول محلية يقدمها المالك في متغيرات بيئة غير متتبعة.

تنشأ أربع أنشطة مرتبطة بالدفعة:

- نشاطان ينشئهما الأدمن بلا مالك: مسودة، ونشاط منشور.
- نشاطان مملوكان لحسابي بايع مختلفين لاختبار حدود الملكية.
- كل الأنشطة التجريبية تستخدم بادئة `eah-qa-test-<batch>-...` نفسها، بما فيها المنشور؛ فلا تدخل في البحث العام خارج وضع المعاينة المحلية.
- يربط Seeder ستة فروع، نقطة خريطة اختبارية واحدة، إعدادات طلبات، وسائل تواصل وهمية عامة وخاصة، وصفوف وسائط محلية، ثلاثة عروض (ساري/مسودة/منتهي)، طلبًا واحدًا بحالة `sent`، تعليقات وردودًا وإعجابات ومتابعات، مفضلة/متابعة، وإشعارات داخل التطبيق لحسابات الاختبار فقط. كما ينشئ سجلات إعلانات إدارية غير نشطة لا تعرض أي بانر عام.
- تُسجّل آثار الـtriggers المعروفة: إشعار الترحيب لحسابات QA الجديدة، والآثار التابعة للطلب وإشعارات حسابات الاختبار. أزيل Trigger التجربة التلقائية عند ربط المالك من قاعدة EAH الأساسية بترحيل `20261211092523_business_owner_link_disable_legacy_auto_trial`؛ ومع ذلك يجب تضمين الترحيل والتحقق من غياب Trigger والدالة والـMarker الصحيح على QA مستقل قبل دورة ربط المالك. لا تُجرِ هذا الاختبار على قاعدة EAH الأساسية.
- يمنح Seeder اشتراك `basic` فقط بعد التأكد أن إنشاء النشاط وربط المالك لم ينشئا أي اشتراك جانبي. التجربة الاختيارية لا تبدأ إلا عبر `start_business_trial` بعد Marker التجارب الذرية v3 وMarker إزالة Trigger المالك. في قاعدة EAH الأساسية تم التحقق قراءةً فقط من غياب `businesses_grant_trial` و`grant_trial_on_owner()` ووجود `business_owner_link_runtime` بالقيم الصحيحة؛ يجب إعادة التحقق في مشروع QA المستقل قبل التشغيل.
- Trigger رقم الطلب `assign_order_code_v2` يزيد جدول `order_counters` الشهري العام. يلتقط Seeder حالته السابقة ويسجل الشهر والرقم الذي خصصه الطلب. عند التنظيف لا ينقص العداد ولا يحذف صفه مطلقًا؛ يترك زيادة الاختبار كرقم مستهلك حتى لا يعيد النظام استخدام رقم قد يكون وصل لعميل أو بايع، حتى لو طلب حقيقي وصل بالتزامن بعد التنظيف. يسجل التنظيف هذا الأثر بوصفه زيادة عداد محفوظة عمدًا. تبقى سجلات Registry نفسها كأثر تدقيق بعد التنظيف؛ المطلوب إزالة بيانات Fixtures التابعة، لا محو سجل العملية.
- أصول الصور SVG موجودة مسبقًا داخل `web/public/qa`؛ يسجل Seeder روابطها داخل `business_media` فقط ولا يرفع كائنات إلى Storage.

هذه Fixtures تجهيز للاختبارات؛ ليست إثباتًا لنجاح RLS أو النشر أو تدفق الواجهة. لا يُنشئ Seeder تقييمًا مزيفًا ولا يختصر دورة الطلب إلى `delivered`، ولا يصطنع نقاطًا أو إحالات أو شارات.

## المرحلة 1 — Backup مستقل لمشروع QA

قبل أي DDL أو DML أو Registry أو Seed أو Cleanup، احفظ نسخة احتياطية خاصة **من مشروع QA غير الإنتاجي نفسه** باستخدام إجراء Backup معتمد لذلك المشروع، وتحقق من Project Ref والملفات والبصمات. استخدم اتصال QA ومفاتيحه فقط، ولا تضع Connection String أو كلمات مرور أو مفاتيح خدمة في Git أو الشات.

أمر `npm run qa:backup:prelaunch` الموجود في المستودع مخصص لتصدير قاعدة EAH الأساسية فقط؛ ليس Backup لمشروع QA، وليس شرطًا لفتح مسار الاختبار، ولا يسمح باستخدام EAH كهدف Seed/Cleanup. لا تشغّله ضمن دورة تجهيز QA ولا تستخدم ملفاته كنسخة احتياطية لمشروع QA.

يجب أن تكون نسخة QA خاصة بصلاحيات ضيقة، مع manifest وبصمات SHA-256، وأن توثّق حدود الاستعادة. Supabase CLI لا ينسخ موارد Auth/Storage المُدارة في هذا المسار؛ لذلك لا تعتبر dump قاعدة البيانات Backup كاملًا أو PITR. لا تنشئ Storage objects أو تعدّل حسابات حقيقية في دورة Fixtures.

احتفظ بمجلد Backup الخاص بـQA محليًا فقط وبصلاحيات خاصة. لا ترفعه إلى Git أو Library عامة أو مشاركات غير موثوقة.

## المرحلة 2 — إعداد الحواجز وتثبيت Registry

بعد نجاح Backup الخاص بمشروع QA المستقل، اضبط المتغيرات محليًا في نافذة طرفية موثوقة. لا تضف القيم السرية إلى ملفات المشروع:

```bash
export EAH_QA_SUPABASE_URL="https://<dedicated-qa-project-ref>.supabase.co"
export NEXT_PUBLIC_SUPABASE_URL="$EAH_QA_SUPABASE_URL"
export SUPABASE_URL="$EAH_QA_SUPABASE_URL"
export EAH_QA_ALLOWED_PROJECT_REF="<same-dedicated-qa-project-ref>"
export EAH_QA_SERVICE_ROLE_KEY="<dedicated-QA-service-role-key>"
export SUPABASE_SERVICE_ROLE_KEY="$EAH_QA_SERVICE_ROLE_KEY"
export NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY="<dedicated-QA-publishable-key>"
export EAH_E2E_ADMIN_PHONE="<dedicated-QA-super-admin-phone>"
```

- يجب أن تشير `EAH_QA_SUPABASE_URL` و`NEXT_PUBLIC_SUPABASE_URL` و`SUPABASE_URL` إلى مشروع QA غير إنتاجي واحد، وأن يطابقه `EAH_QA_ALLOWED_PROJECT_REF`. لا تستخدم عنوان EAH الأساسي أو مفاتيحه. فحص حدود القراءة العامة يتطلب مفتاح publishable/anon الخاص بمشروع QA للقراءة فقط.
- `EAH_QA_SERVICE_ROLE_KEY` مفتاح Service Role لمشروع QA المنفصل فقط؛ لا تستخدم مفتاح EAH الأساسي ولا تضع المفتاح في Netlify أو Git.
- تأكد يدويًا من Project Ref داخل لوحة Supabase قبل أي SQL، وتحقق أنه مشروع QA منفصل وليس `npmpiivmdksdirrumbmt`.

بعد Backup خاص بمشروع QA المنفصل وموافقة صريحة، راجع ثم طبّق ملفات أمان قاعدة البيانات بالترتيب التالي داخل مشروع QA فقط. لا تطبقها على EAH الأساسية أو من سياق CI غير معزول:

1. `docs/migrations/2026-11-20-can-interact-scope-authenticated-user.sql` — يمنع `anon` من فحص أي مستخدم، ويقصر فحص `authenticated` على حسابه، مع إبقاء فحص الأهداف المصرح به لـ`service_role` فقط بعد تفويض الخادم.
2. `docs/migrations/2026-12-02-public-business-qa-boundary.sql`
3. `docs/migrations/2026-12-02-public-child-qa-boundary.sql`
4. `web/supabase/migrations/20261211095233_scope_public_child_resources_and_hide_site_design_drafts.sql` — يثبت Helper داخليًا `private.is_public_non_qa_business` ويعيد ربط سياسات الموارد التابعة بوالد منشور غير تجريبي.
5. `docs/migrations/2026-12-02-public-search-definer-hardening.sql`
6. `docs/migrations/2026-12-05-phone-search-server-only-privacy.sql` — مقترحة فقط لتقييد RPC الهاتف بالخادم وإزالة درجات السمعة/العدادات الشخصية. تتطلب موافقة المالك على عقد البحث قبل التطبيق.
7. `web/supabase/migrations/20261211113000_grant_server_reads_for_badges_and_standing_events.sql` — يمنح `service_role` صلاحية SELECT فقط على كتالوج الشارات وسجل العقوبات بعد حواجز هوية الأدمن/صاحب الحساب في طبقة الخادم، دون منح أي صلاحية قراءة للمتصفح أو صلاحية كتابة.
8. `web/supabase/migrations/20261211114000_index_reviewed_foreign_key_columns.sql` — يضيف فهارس B-tree على `business_subscriptions.approved_by` و`standing_events.admin_id` و`standing_events.user_id`؛ لا يحذف أو يستبدل أي فهرس موجود.
9. `web/supabase/migrations/20261211115000_harden_start_chat_and_partner_invitation_transitions.sql` — يمنع بدء محادثة مع نشاط QA منشور لكن مخفي عن الجمهور، ويقفل دعوات الشراكة أثناء انتقال الحالة لمنع accept/reject متزامنين من إقرار نتيجتين متعارضتين.
10. `web/supabase/migrations/20261211120000_restrict_direct_business_reads_to_public_anon.sql` — يحصر سياسة `businesses_public_select` في `anon` فقط ويستبعد البادئات الثلاث؛ يحتفظ بسياسات المالك والأدمن، ويمنع الحساب المسجل غير المالك من قراءة الصفوف العامة الواسعة مباشرة.
11. `web/supabase/migrations/20261211121000_scope_branch_and_location_reads_to_public_businesses.sql` — يربط فروع النشاط ومواقعه الجغرافية بـ`private.is_public_non_qa_business`؛ يحافظ على قراءة النشاط العام الحقيقي، ويقصر الصفوف الخاصة على المالك/الأدمن.

هذه migrations تخفي الأنشطة المنشورة ذات البادئات الثلاث `demo-*` و`qa-test-*` و`eah-qa-test-*` من REST العام، وتطبق حد الأب على العروض والفروع والمواقع والوسائط وطرق التواصل وبقية الموارد التابعة، وتقوي صلاحيات RPC الحساسة. **القراءة المباشرة لجدول `businesses` عبر جلسة authenticated غير المالك أو الأدمن ستظل مقيدة** لحماية `owner_profile_id`; اكتشاف الأنشطة العامة للمشتري المسجل يتم عبر `search_businesses` وطبقة القراءة الخادمية، وليس عبر استعلام جدول خام من المتصفح.

فحص EAH الأساسي وجد أن امتداد `pgtap` متاح لكنه غير مثبّت. لا تثبّته على EAH. ثبّته في مشروع QA المنفصل فقط بعد مراجعة migrations وتأكيد أن الاتصال يشير إلى مشروع QA:

```bash
psql "$SUPABASE_DB_URL" -X -v ON_ERROR_STOP=1 -c 'CREATE EXTENSION IF NOT EXISTS pgtap WITH SCHEMA extensions;'
pg_prove --dbname "$SUPABASE_DB_URL" web/supabase/tests/can-interact-scope.test.sql web/supabase/tests/public-qa-fixture-boundary.test.sql web/supabase/tests/server-only-table-read-grants.test.sql web/supabase/tests/foreign-key-indexes.test.sql web/supabase/tests/security-definer-rpc-boundaries.test.sql web/supabase/tests/security-definer-legacy-rpc-lockdown.test.sql web/supabase/tests/start-chat-qa-boundary.test.sql web/supabase/tests/business-direct-read-role-boundary.test.sql web/supabase/tests/branch-location-qa-visibility.test.sql
```

اختبار `can-interact-scope.test.sql` يحتوي 9 assertions؛ واختبار `public-qa-fixture-boundary.test.sql` يحتوي 95؛ واختبار `server-only-table-read-grants.test.sql` يحتوي 14؛ واختبار `foreign-key-indexes.test.sql` يحتوي 3؛ واختبار `security-definer-rpc-boundaries.test.sql` يحتوي 33؛ واختبار `security-definer-legacy-rpc-lockdown.test.sql` يحتوي 30؛ واختبار `start-chat-qa-boundary.test.sql` يحتوي 2؛ واختبار `business-direct-read-role-boundary.test.sql` يحتوي 7؛ واختبار `branch-location-qa-visibility.test.sql` يحتوي 12 assertions. المجموع لهذه المجموعة المحددة هو 205 assertions، بخلاف بقية مجموعات RLS/السياسات الموجودة في Workflow. اختبار `phone-search-privacy.test.sql` (12 assertion) لا يُضاف إلا بعد اعتماد عقد خصوصية البحث بالهاتف ومراجعة Migration الخاصة به؛ عند اعتماده يصبح مجموع هذه المجموعة 217. كل اختبار يستخدم Transaction وROLLBACK حيث ينشئ Sentinels. يجب أن تنجح جميع الاختبارات المطلوبة؛ إذا لم تتوفر pgTAP أو فشل أي assertion، **توقف ولا تثبت Registry ولا تشغّل Seeder**.

بعد نجاح RLS tests فقط، افتح SQL Editor في مشروع QA المنفصل ونفذ الملف الإضافي `docs/qa/fixture-registry.sql` مرة واحدة. لا تنفذه على EAH الأساسية. ينشئ جدولي Registry مع RLS، ويسحب صلاحيات `PUBLIC/anon/authenticated` ويمنح `service_role` فقط. لا ينشئ حسابات أو أنشطة ولا يحذف بيانات قائمة. تحقق من ظهور:
`public.eah_qa_fixture_batches` و`public.eah_qa_fixture_records`.

لم تُطبق migrations أو Registry من جلسة تجهيز الكود الحالية. لكن ترحيل `20261211092523_business_owner_link_disable_legacy_auto_trial` سبق تطبيقه على قاعدة EAH الأساسية خلال نافذة موافقة سابقة؛ والفحص الحي للقراءة فقط بتاريخ 2026-12-11 أكد غياب Trigger `businesses_grant_trial` والدالة `grant_trial_on_owner()`، ووجود Marker `business_owner_link_runtime` بالقيم `{enabled: true, legacy_owner_trial_trigger_removed: true, version: 1}`. هذا لا يثبت جاهزية مشروع QA المستقل؛ يجب إعادة تطبيق/التحقق من سلسلة migrations على QA وتشغيل pgTAP قبل دورة المالك. لا تُدخل الـMarker يدويًا ولا تُجرِ اختبارات Seed على قاعدة EAH الأساسية.

> عقد قراءة النشاط الأب: لا نمنح anon صلاحية SELECT واسعة على `public.businesses` لأنه يحتوي `owner_profile_id` وحقولًا داخلية. فحص Seeder يعتبر `permission denied` بالرمز `42501` على هذا الجدول نتيجة آمنة، أو يقبل الاستعلام إذا عاد بلا صف؛ أي صف QA أو خطأ آخر يوقف العملية. الاكتشاف العام يمر عبر `search_businesses` بعد استبعاد بادئتي QA، بينما العروض والموارد التابعة تخضع لفحص النشاط الأب.

## المرحلة 3 — Seed دفعة اختبار

قبل إنشاء أي دفعة، ينفذ Seeder فحصًا حيًا read-only على بيانات QA التاريخية الموجودة: يختار نشاطًا منشورًا له عرض منشور وساري، ثم يثبت أن `is_public_non_qa_business` ترجع `false`، وأن استعلام `anon` المباشر للنشاط لا يرجع صفًا، وأن `search_businesses` لا يعيد أي صف ببادئة QA، وأن العرض والموارد التابعة المؤهلة مخفية. يستخدم المفتاح العام للقراءة فقط. **أي خطأ أو نتيجة غير مؤكدة توقف العملية قبل تسجيل batch أو إنشاء حساب أو نشاط.**

إذا لم ينجح هذا الفحص بعد migrations وpgTAP وRegistry، فلا تحاول تجاوز الحارس أو تعطل الفلتر؛ أوقف الاختبار وراجع RLS وRPC.

بعد إنشاء جميع سجلات الدفعة، يعيد Seeder فحصًا ثانيًا عبر المفتاح العام لكل نشاط في الدفعة نفسها: REST للنشاط، RPC البحث، العروض، وكل جدول تابع مربوط بـ`business_id` أو بمعرّفات تعليقات الدفعة. لا يستعلم أي جدول عالمي دون فلتر Foreign Key خاص بالنشاط. لا تتحول الدفعة إلى `ready` ولا يُكتب ملف بيانات الاعتماد إلا بعد نجاح الفحص الثاني. إذا ظهر أي صف QA للزوار، تتحول الدفعة إلى `cleanup_failed` وتبقى سجلاتها مسجلة للمراجعة والتنظيف.

بعد تثبيت Registry واجتياز فحص الحدود العامة، فعّل الاختبار محليًا فقط:

```bash
export EAH_ALLOW_QA_ACCOUNT_SEED="yes"
export DEMO_BYPASS_QA_FILTER="true"
npm run qa:test
npm run qa:seed:accounts
```

`DEMO_BYPASS_QA_FILTER=true` يعمل فقط مع `NODE_ENV=development`؛ لا يسمح بإظهار Fixtures في Production أو Preview. يتيح للنسخة المحلية عرض الأنشطة المنشورة التجريبية في البحث والتفاصيل والهيرو، وإظهار الأنواع الفرعية المعتمدة تحت «أنشطة أخرى»، وفتح أقسام الصفحة الرئيسية الخمسة (المميزون، الترند، العروض، البدايات، قريب منك) حتى تختبر العرض والبيانات. لا تظهر المسودات في أي وضع اكتشاف.

يحفظ Seeder ملفًا محليًا `.qa-test-credentials-<batchCode>.local.json` بوضع 0600 لحسابات المشتري والبايعين فقط. لا تنسخ محتواه ولا تشارك كلمة مرور أو رقم حساب.

## المرحلة 4 — اختبارات الواجهة

شغّل التطبيق المحلي على مشروع QA المنفصل نفسه. تحقق من أن `NEXT_PUBLIC_SUPABASE_URL` لا يشير إلى EAH الأساسية. لا تستخدم عنوان نشر عامًا أو Vercel preview:

```bash
export EAH_E2E_ALLOW_NONPROD="yes"
export EAH_E2E_BATCH_CODE="<the-8-character-batch-code>"
export EAH_E2E_ADMIN_PHONE="<your-existing-admin-phone>"
export EAH_E2E_ADMIN_PASSWORD="<your-existing-admin-password>"
npm run test:e2e
```

بيانات دخول الأدمن مطلوبة لاختبار لوحة الأدمن، وتبقى في البيئة المحلية فقط؛ لا يحفظها Seeder ولا ملف بيانات الاعتماد. رقم الهاتف مطلوب قبل تشغيل Seeder للتحقق من هوية الأدمن الحالي، وكلمة المرور تُضاف محليًا قبل Playwright فقط. اختبارات حسابات المشتري والبايع تقرأ بيانات الدفعة المحلية.

تأكد أن التطبيق يعمل على `localhost` وأن `DEMO_BYPASS_QA_FILTER=true` موجود عند تشغيل `next dev`. لا يسمح هذا المتغير بتجاوز RLS على REST؛ إنه معاينة محلية للتطبيق فقط. الحارس يرفض Project Ref لقاعدة EAH الأساسية ويرفض متغيرات same-project القديمة، ولا يسمح بالكتابة إلا إلى مشروع QA مستقل متطابق.

## المرحلة 5 — جرد وتنظيف دفعة الاختبار

الجرد ومعاينة الحذف يتطلبان نفس متغيرات مشروع QA المنفصل ومفتاحه الخاص:

```bash
npm run qa:fixtures -- list
npm run qa:fixtures -- cleanup --batch <batch-code> --dry-run
```

بعد مراجعة قائمة الصفوف التي ستُحذف، فعّل الحذف صراحة:

```bash
export EAH_QA_ALLOW_FIXTURE_CLEANUP="yes"
npm run qa:fixtures -- cleanup --batch <batch-code> --confirm CLEAN-EAH-QA-BATCH-<batch-code>
```

الحذف محصور في سجلات تلك الدفعة المسجلة فقط، بعكس ترتيب الإنشاء، ويتطلب تطابق مفتاح فريد. يتضمن ذلك آثار الطلب وعداد الشهر؛ زيادة العداد تبقى محفوظة عمدًا لأن أرقام الطلبات الشهرية Monotonic ولا يجوز إعادة استخدامها بعد حذف الطلب التجريبي. يظل سجل الدفعة نفسه محفوظًا كأثر تدقيق. لا تستخدم `--all` في جلسة تنظيف عادية. لا تُحذف Fixtures التاريخية ذات البادئات `demo-*` و`qa-test-*` أو `eah-qa-test-*` أو أي نشاط غير مسجل في Registry.

## تغطية الاختبارات وحدودها

الاختبارات المحلية لسياسة Registry والحارس لا تثبت نجاح قاعدة البيانات أو RLS. قبل اعتماد أي سيناريو، سجّل commit SHA، Project Ref، batch code، نتيجة Playwright، عدد السجلات قبل وبعد، ونتيجة التنظيف. لا تسجل كلمات المرور أو مفاتيح الخدمة.

غير مغطى بعد كرحلات كاملة: طلب حتى التسليم ثم تقييم موثّق، بقية حالات دورة الطلب، المحادثات، نقاط/إحالات/شارات، حملات الإعلانات ومخزونها، Push والبريد/SMS، PWA والعمل دون اتصال، والتعديلات الحساسة على المستخدمين. لا تدّعِ نجاح هذه المسارات قبل اختبار مستقل.


### تحقق هوية الأدمن وحماية الملفات المحلية — 2026-12-05

- قبل تسجيل أي دفعة، يطلب Seeder `EAH_E2E_ADMIN_PHONE` محليًا، ويتحقق من وجود `super_admin` واحد فقط. يطابق الهاتف بعد تطبيعه مع `profiles.phone` أو `profiles.phone_e164`، وبريد Auth المتوقع، ونتيجة `is_phone_registered`، ثم يتأكد من تطابق معرف الدور والـProfile وAuth. كلمة مرور الأدمن لا يقرأها Seeder؛ يستخدمها Playwright محليًا فقط.
- لا ينشئ Seeder حساب أدمن. كلمة مرور الأدمن لا تُقرأ أو تُخزن بواسطة Seeder؛ تستخدمها Playwright من EAH_E2E_ADMIN_PASSWORD محليًا فقط. ملف الدفعة يحوي حسابات المشتري والبايعين الاصطناعية فقط.
- إذا لم يطابق رقم الهاتف المحلي هوية الأدمن الوحيدة في الدور والـProfile وAuth، أو لم يرجع RPC نتيجة مطابقة، يتوقف Seeder قبل تسجيل دفعة أو إنشاء أي حساب.
- جميع ملفات qa-test-credentials-*.local.json ومجلد web/.eah-prelaunch-backups مستثناة من Git.


## معاينة بيانات QA من رابط المعاينة الخاص دون دخول الأدمن داخل EAH

- تشمل أسماء Fixtures المعروفة `demo-*` التاريخية و`qa-test-*` و`eah-qa-test-*`. تُستبعد هذه البادئات من استعلامات التطبيق العامة، ولا تُعرض ضمن التصفح أو البحث أو العروض العامة.
- عند فتح أحد أقسام المعاينة مع `?qaPreview=1`، يسمح الخادم بقراءة الأنشطة والعروض المنشورة المرتبطة بهذه البادئات من خلال Service Role في ثلاث حالات: جلسة `super_admin` كما كان سابقًا، أو خادم تطوير محلي مع `DEMO_BYPASS_QA_FILTER=true`، أو رابط Netlify الخاص المطابق حرفيًا للعنوان `https://main--eah-app.netlify.app` مع Host مطابق `main--eah-app.netlify.app`.
- رابط Netlify يجب أن يظل **Private** وعلى فرع `main` فقط. هذا يسمح للزائر/المشتري/البايع بمعاينة البيانات دون تسجيل دخول أدمن داخل EAH، لكنه لا يجعل الموقع أو بيانات الاختبار عامة على الإنترنت. لا تفتح خصوصية Netlify ولا تضف `DEMO_BYPASS_QA_FILTER` إلى إعدادات الاستضافة.
- صفحات تفاصيل Fixtures تعرض بيانات النشاط والصور والفروع الآمنة فقط؛ تُحذف وسائل الاتصال الفعلية وخياراتها، وتُعطّل أزرار الاتصال وWhatsApp والطلب الفعلية. وتضيف الصفحة قسمًا منفصلًا لمحاكاة التفاعل محليًا: أرقام placeholder غير قابلة للاتصال، وتقييمات وتعليقات وردود وإعجابات تجريبية، ومحاكاة الحفظ والمتابعة والمشاركة والطلب. كل تغيير يظل في React state داخل المتصفح؛ لا تستدعي هذه المحاكاة API أو Server Actions ولا تكتب في Supabase أو Storage. تظل بيانات Fixtures الأصلية نفسها للقراءة فقط.
- إعلانات Fixtures المرتبطة بأنشطة تجريبية تظل مستبعدة من خدمة الإعلانات العامة. لا تستخدم `qaPreview` لتجاوز فلتر الإعلانات.
- ملف `docs/seeds/demo-businesses.sql` هو المصدر التاريخي لبعض سجلات `demo-*`؛ إدراجها في المعاينة لا يعني تشغيل Seed جديدًا أو تنظيف أي صف موجود. لا تشغّل ذلك الـSeed ولا أي Cleanup على قاعدة EAH.
- **حد قاعدة البيانات ما زال مفتوحًا على EAH:** أضيفت استثناءات `demo-*` إلى migrations وpgTAP المجهز، لكن SQL لم يطبق بعد. هذه تغييرات Git فقط؛ لا تثبت أن RLS أو grants أو دوال `SECURITY DEFINER` في EAH أصبحت آمنة. لا تغلق بند التسريب قبل تطبيق واختبار سلسلة migrations داخل QA منفصلة، ثم إجراء نشر قاعدة بيانات مصرح به.


---

## توضيح بوابة اختبارات قاعدة البيانات — 2026-12-19

تم فصل حالة اختبارات الكود عن حالة اختبارات قاعدة البيانات في GitHub Actions:

- متغير المستودع `EAH_RLS_TESTS_ENABLED=true` هو الإذن التقني لتشغيل Job اختبارات RLS/pgTAP. الافتراضي الآمن هو عدم التفعيل.
- عند عدم التفعيل تظهر مهمة مستقلة بعنوان **Database security tests NOT RUN** وتكتب بوضوح أن اختبارات قاعدة البيانات لم تُنفذ؛ نجاح Quality Gate للكود لا يعني نجاح RLS.
- يلزم متغير `EAH_QA_ALLOWED_PROJECT_REF` مع Secret باسم `SUPABASE_DB_URL`، ويجب أن يطابقا مشروع QA المستقل نفسه. يتحقق Workflow من Project Ref في عنوان قاعدة البيانات المباشر أو اسم مستخدم Session Pooler، ويرفض مشروع EAH الأساسي وأي هدف غير مطابق.
- تسلسل CI يطبق الآن ترحيل التزامن `20261216123000_make_start_chat_idempotent_under_concurrency.sql` بعد ترحيل منع الكتابة المباشرة للمحادثات والرسائل.
- اختبار حدود RPC يحتوي الآن على 53 assertion، ويثبت وجود فهرس فريد صالح على `(business_id, customer_id)` الذي تعتمد عليه آلية منع تكرار المحادثة عند التزامن.
- قائمة CI تظل ترقيعات أمنية لقاعدة موجودة؛ ليست بناءً كاملًا لمخطط EAH من قاعدة فارغة.

**قيد المالك:** لا تُنشئ حسابات Auth وهمية، ولا تشغّل Seeder أو E2E الذي ينشئ حسابات وأنشطة اختبارية ضمن هذه الجولة. اختبارات pgTAP الحالية تستخدم معاملات وبيانات مؤقتة وتُرجعها بـROLLBACK، ولا تحتاج حسابات مستخدمين دائمة. أي اختبار رحلة واجهة يتطلب حسابات أو نشاطًا تجريبيًا يحتاج حلًا منفصلًا وموافقة صريحة قبل التنفيذ.

لا تفعّل متغير CI لمجرد إزالة حالة NOT RUN؛ فعّله فقط بعد اكتمال مخطط QA وترتيب الترحيلات ونسخة QA الاحتياطية واختبار الاستعادة.


### QA database target guard — 19 December 2026

- Added `web/scripts/verify-qa-db-target.mjs` and a no-network Node test file with 8 cases.
- The guard accepts only a direct database host `db.<project-ref>.supabase.co` or a Supabase pooler host whose username ends in the same approved project ref.
- It rejects the primary EAH project, mismatched refs, non-Supabase endpoints, and non-PostgreSQL schemes. It never prints the connection URI or password.
- Quality Gate runs these 8 checks without connecting to Supabase. The RLS job reuses the same validator before any migration or pgTAP action.
