### اتساق حالات نوع النشاط المخصص

إجراء رفض النوع المخصص يحفظ الحالة `rejected`. ملف Migration الأصلي أنشأ قيدًا يسمح بـ`approved` و`pending` فقط، لذلك أُضيفت Migration تصحيحية مع pgTAP لتوسيع القيد إلى الحالات الثلاث. افحص القيد الفعلي في QA أولًا؛ لا تفترض أن تعريف قاعدة EAH الحية يطابق ملفات Git. لا تطبق هذه Migration على الإنتاج قبل نجاح QA والنسخ الاحتياطي والموافقة.

# EAH — استراتيجية بيانات واختبارات ما قبل الإطلاق

> **آخر مراجعة: 2026-12-05.** EAH لم تُطلق للجمهور بعد. قرار العمل الحالي: استخدام مشروع Supabase الحالي EAH للاختبار المحدود قبل الإطلاق، مع حراسة مستقلة وBackup محلي خاص. لا توجد بيئة Supabase QA منفصلة، ولا يتم إنشاء مشروع أو فرع مدفوع.
>
> **مهم:** لم يتم إنشاء أي حساب أو نشاط أو طلب أو سجل QA في قاعدة Supabase خلال تجهيز هذه التعديلات. الـRegistry لم يُنشأ على قاعدة البيانات بعد. لا تبدأ Seeder قبل Backup وتثبيت ملف Registry.

## القرار وحدود الأمان

- حالة المنتج **Pre-launch** وليست منصة أُطلقت للجمهور. اسم المشروع وإعداداته التقنية لا يغيران هذه الحقيقة.
- قاعدة العمل الوحيدة المتصلة هي EAH ذات Project Ref: `npmpiivmdksdirrumbmt`.
- يسمح كود الاختبار باستخدام نفس Project Ref فقط عند توافر جميع الشروط: `EAH_QA_TARGET_MODE=same-project-prelaunch`، عبارة التأكيد الحرفية، ملف Backup حديث (7 أيام كحد أقصى)، ومجلدا الجذر والنسخة المؤرخة بصلاحيات `0700` حقيقيتين دون symlink، وملفات `0600` مع بصمات SHA-256 مطابقة.
- لا تُعطّل حارس Project Ref ولا تُعدّل Project Ref الثابتة لتجاوز التحقق.
- الاختبار يضيف صفوفًا تجريبية جديدة فقط؛ لا يغيّر المستخدم أو النشاط أو المالك الحقيقي الموجود. لا ينظف سجلات QA التاريخية ذات البادئة `qa-test-` أو أي نشاط قديم.
- كل سجل جديد يُسجل داخل `eah_qa_fixture_records` قبل الانتقال إلى العنصر التالي، والحذف اللاحق يتم فقط من Registry وبمفتاح فريد وبترتيب عكسي.
- الأدوار الثلاثة فقط: الأدمن `super_admin`، البايع `merchant`، المشتري `customer`. الزائر حالة وصول لا دور.
- لا توجد مكالمات أو رسائل SMS/WhatsApp/Push أو بريد خارجي من Seeder. عناوين الويب والسوشيال تستخدم `example.invalid`، ولا يتم رفع ملفات إلى Storage أو Cloudinary.
- لا تشغّل `docs/seeds/cleanup.sql` أو أي سكريبت تاريخي على قاعدة EAH.

## ما الذي يفعله Seeder؟

ينشئ ثلاث هويات اختبار فقط: مشتريًا وبايعين منفصلين. يتحقق من حساب الأدمن الحالي ويستخدمه كفاعل للعمليات الإدارية، لكنه **لا ينشئه أو يغيّر كلمة مروره أو دوره أو ملفه ولا يضعه في ملف بيانات اعتماد الاختبار**. اختبارات Playwright للأدمن تعتمد بيانات دخول محلية يقدمها المالك في متغيرات بيئة غير متتبعة.

تنشأ أربع أنشطة مرتبطة بالدفعة:

- نشاطان ينشئهما الأدمن بلا مالك: مسودة، ونشاط منشور.
- نشاطان مملوكان لحسابي بايع مختلفين لاختبار حدود الملكية.
- كل الأنشطة التجريبية تستخدم بادئة `eah-qa-test-<batch>-...` نفسها، بما فيها المنشور؛ فلا تدخل في البحث العام خارج وضع المعاينة المحلية.
- يربط Seeder ستة فروع، نقطة خريطة اختبارية واحدة، إعدادات طلبات، وسائل تواصل وهمية عامة وخاصة، وصفوف وسائط محلية، ثلاثة عروض (ساري/مسودة/منتهي)، طلبًا واحدًا بحالة `sent`، تعليقات وردودًا وإعجابات ومتابعات، مفضلة/متابعة، وإشعارات داخل التطبيق لحسابات الاختبار فقط. كما ينشئ سجلات إعلانات إدارية غير نشطة لا تعرض أي بانر عام.
- تُسجّل آثار الـtriggers المعروفة: إشعار الترحيب لحسابات QA الجديدة، والآثار التابعة للطلب وإشعارات حسابات الاختبار. ربط المالك ما زال يشغّل Trigger تجربة قديمًا على قاعدة EAH؛ لذلك يسجل Seeder الاشتراك الناتج ثم يوقف النشاط التجريبي الجديد ويحاول التراجع عنه بدل تمريره إلى مرحلة Basic. لا يُستخدم Seeder حتى إزالة الـTrigger واختبار ذلك بعد موافقة المالك.
- يمنح Seeder اشتراك `basic` فقط بعد التأكد أن إنشاء النشاط وربط المالك لم ينشئا أي اشتراك جانبي. التجربة الاختيارية لا تبدأ إلا عبر `start_business_trial` بعد علامة Runtime v3؛ لكن القاعدة الحية ما زالت تملك Trigger قديمًا يمنح تجربة تلقائية عند الربط، لذلك يتوقف Seeder ولا ينشئ دفعة جاهزة حتى إزالة ذلك الـTrigger واختباره. لا تُلغِ أو تستبدل سجلات الاشتراك التي ينشئها الـTrigger.
- Trigger رقم الطلب `assign_order_code_v2` يزيد جدول `order_counters` الشهري العام. يلتقط Seeder حالته السابقة ويسجل الشهر والرقم الذي خصصه الطلب. عند التنظيف لا ينقص العداد ولا يحذف صفه مطلقًا؛ يترك زيادة الاختبار كرقم مستهلك حتى لا يعيد النظام استخدام رقم قد يكون وصل لعميل أو بايع، حتى لو طلب حقيقي وصل بالتزامن بعد التنظيف. يسجل التنظيف هذا الأثر بوصفه زيادة عداد محفوظة عمدًا. تبقى سجلات Registry نفسها كأثر تدقيق بعد التنظيف؛ المطلوب إزالة بيانات Fixtures التابعة، لا محو سجل العملية.
- أصول الصور SVG موجودة مسبقًا داخل `web/public/qa`؛ يسجل Seeder روابطها داخل `business_media` فقط ولا يرفع كائنات إلى Storage.

هذه Fixtures تجهيز للاختبارات؛ ليست إثباتًا لنجاح RLS أو النشر أو تدفق الواجهة. لا يُنشئ Seeder تقييمًا مزيفًا ولا يختصر دورة الطلب إلى `delivered`، ولا يصطنع نقاطًا أو إحالات أو شارات.

## المرحلة 1 — إنشاء Backup خاص محليًا

يتطلب هذا الأمر Supabase CLI واتصال PostgreSQL محليًا. لا تشارك Connection String أو كلمة مرور قاعدة البيانات في Git أو الشات.

من مجلد `web`:

```bash
npm run qa:backup:prelaunch
```

يقرأ الأمر `SUPABASE_DB_URL` من البيئة المحلية، ويرفض أي مشروع لا يطابق EAH، ثم ينشئ مجلدًا خاصًا تحت `web/.eah-prelaunch-backups/` ويكتب:

- `roles.sql`
- `schema.sql`
- `data.sql`
- `manifest.json` مع الحجم وبصمة SHA-256 لكل ملف.

الـCLI يستبعد مخططات Supabase المُدارة مثل Auth وStorage؛ لذلك هذا **Backup لهيكل وبيانات التطبيق وليس نسخة كاملة ولا استعادة PITR مثبتة**. Seeder لا يرفع Storage objects ولا يعدل أي مستخدم Auth موجود أو حساب الأدمن؛ هو ينشئ فقط هويات QA جديدة ويضيفها إلى Registry لحذفها عند التنظيف. لا تعتمد على ملفات Backup هذه لاستعادة Auth أو Storage، وراجع Registry عند حدوث انقطاع جزئي. احتفظ بالمجلد محليًا ولا ترفعه إلى Git أو Library عامة أو مشاركات غير موثوقة.

انسخ مسار `manifest.json` المطبوع في نهاية الأمر. الحارس سيفحص الملف نفسه، ومجلده، والتاريخ، وأحجام الملفات، وبصماتها قبل أي كتابة.

## المرحلة 2 — إعداد الحواجز وتثبيت Registry

بعد نجاح Backup، اضبط المتغيرات محليًا في نافذة طرفية موثوقة. لا تضف القيم السرية إلى ملفات المشروع:

```bash
export EAH_QA_SUPABASE_URL="$NEXT_PUBLIC_SUPABASE_URL"
export SUPABASE_URL="$EAH_QA_SUPABASE_URL"
export EAH_QA_ALLOWED_PROJECT_REF="npmpiivmdksdirrumbmt"
export EAH_QA_TARGET_MODE="same-project-prelaunch"
export EAH_PRELAUNCH_CONFIRMATION="I-ACKNOWLEDGE-EAH-PRELAUNCH-SAME-DB"
export EAH_PRELAUNCH_BACKUP_MANIFEST="/absolute/path/to/manifest.json"
export EAH_QA_SERVICE_ROLE_KEY="<the-current-EAH-service-role-key>"
export SUPABASE_SERVICE_ROLE_KEY="$EAH_QA_SERVICE_ROLE_KEY"
export NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY="${NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY:-${NEXT_PUBLIC_SUPABASE_ANON_KEY:-}}"
: "${NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY:?Set the current EAH publishable key (or legacy anon key) locally}"
export EAH_E2E_ADMIN_PHONE="<your-existing-admin-phone>"
```

- يجب أن يشير `NEXT_PUBLIC_SUPABASE_URL` و`SUPABASE_URL` إلى EAH نفسه؛ فحص التطبيق وهدف Seeder يجب أن يتطابقا. يتطلب فحص حدود القراءة العامة أيضًا `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (أو `NEXT_PUBLIC_SUPABASE_ANON_KEY` legacy) للقراءة فقط.
- `EAH_QA_SERVICE_ROLE_KEY` مفتاح محلي فقط، ولا تستخدم متغيرًا عامًا يشير إلى مشروع آخر.
- تأكد يدويًا من Project Ref داخل لوحة Supabase قبل تنفيذ أي SQL.

بعد Backup فقط، راجع ثم طبّق ملفات أمان قاعدة البيانات بالترتيب التالي في مشروع EAH الصحيح. هذه تغييرات دائمة، ولا تطبقها قبل مراجعة Project Ref والـBackup:

1. `docs/migrations/2026-11-20-can-interact-scope-authenticated-user.sql` — يمنع `anon` من فحص أي مستخدم، ويقصر فحص `authenticated` على حسابه، مع إبقاء فحص الأهداف المصرح به لـ`service_role` فقط بعد تفويض الخادم.
2. `docs/migrations/2026-12-02-public-business-qa-boundary.sql`
3. `docs/migrations/2026-12-02-public-child-qa-boundary.sql`
4. `docs/migrations/2026-12-02-public-search-definer-hardening.sql`
5. `docs/migrations/2026-12-05-phone-search-server-only-privacy.sql` — مقترحة فقط لتقييد RPC الهاتف بالخادم وإزالة درجات السمعة/العدادات الشخصية. تتطلب موافقة المالك على عقد البحث قبل التطبيق.

هذه migrations تخفي الأنشطة المنشورة ذات البادئتين `qa-test-*` و`eah-qa-test-*` من REST العام، وتطبق حد الأب على العروض والفروع والمواقع والوسائط وطرق التواصل وبقية الموارد التابعة، وتقوي صلاحيات RPC الحساسة. **القراءة المباشرة لجدول `businesses` عبر جلسة authenticated غير المالك أو الأدمن ستظل مقيدة** لحماية `owner_profile_id`; اكتشاف الأنشطة العامة للمشتري المسجل يتم عبر `search_businesses` وطبقة القراءة الخادمية، وليس عبر استعلام جدول خام من المتصفح.

فحص Supabase المباشر وجد أن امتداد `pgtap` متاح بالإصدار `1.3.3` لكنه غير مثبّت حاليًا. بعد Backup وتطبيق migrations، ثبّت الامتداد مرة واحدة في قاعدة EAH ثم شغّل الاختبار من جذر المشروع:

```bash
psql "$SUPABASE_DB_URL" -X -v ON_ERROR_STOP=1 -c 'CREATE EXTENSION IF NOT EXISTS pgtap WITH SCHEMA extensions;'
pg_prove --dbname "$SUPABASE_DB_URL" web/supabase/tests/can-interact-scope.test.sql web/supabase/tests/public-qa-fixture-boundary.test.sql web/supabase/tests/phone-search-privacy.test.sql
```

اختبار `can-interact-scope.test.sql` يحتوي 9 assertions ويغلق فحص standing لمستخدم آخر؛ واختبار `public-qa-fixture-boundary.test.sql` يحتوي 85 assertion تغطي أن `anon` لا يرى أيًا من بادئتي QA، وأن الجلسة المسجلة لا تقرأ جدول الأنشطة العام مباشرة، وأن العروض والموارد التابعة والـRPC العامة لا تكشف QA وتظل السجلات العامة الحقيقية متاحة. كل اختبار ينشئ Sentinels داخل Transaction وينفذ `ROLLBACK` في نهايته؛ الإجمالي 94 assertion لاختبارات standing وpublic RLS، إضافة إلى 9 assertions لخصوصية بحث الهاتف (103 إجمالًا). يجب أن تنجح كلها؛ إذا لم تتوفر pgTAP أو فشل أي assertion، **توقف ولا تثبت Registry ولا تشغّل Seeder**.

بعد نجاح RLS tests فقط، افتح SQL Editor في مشروع EAH الصحيح ونفذ الملف الإضافي `docs/qa/fixture-registry.sql` مرة واحدة. ينشئ جدولي Registry مع RLS، ويسحب صلاحيات `PUBLIC/anon/authenticated` ويمنح `service_role` فقط. لا ينشئ حسابات أو أنشطة ولا يحذف بيانات قائمة. تحقق من ظهور:
`public.eah_qa_fixture_batches` و`public.eah_qa_fixture_records`.

لم تُطبق migrations أو Registry من جلسة تجهيز الكود هذه؛ لا تعتبر أي حماية أو Registry مفعلة في قاعدة Supabase حتى تطبيقها والتحقق منها فعليًا. كود إنشاء نشاط أدمن مع مالك، وربط/تغيير المالك، وتقديم البايع يشترط الآن Marker منفصلًا `app_settings.business_owner_link_runtime` بالقيم `{enabled: true, legacy_owner_trial_trigger_removed: true, version: 1}`. هذا الشرط مستقل عن Marker التجارب الذرية `subscription_trial_runtime` v3؛ لا يكفي تفعيل v3 لإثبات إزالة Trigger المالك. الـMarker الجديد غير موجود في القاعدة حسب آخر تدقيق، لذلك هذه المسارات مغلقة في التطبيق حاليًا، بينما يظل إنشاء نشاط أدمن بلا مالك متاحًا. لا تُدخل الـMarker يدويًا؛ يجب أن تكتبه Migration تمت مراجعتها بعد حذف `businesses_grant_trial` و`grant_trial_on_owner()`، ومعالجة أهلية التجربة التاريخية دون تعديل سجلات الاشتراك، ثم نجاح pgTAP وBackup وتطبيق مصرح به.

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

شغّل التطبيق المحلي على قاعدة EAH نفسها. لا تستخدم عنوان نشر عامًا أو Vercel preview:

```bash
export EAH_E2E_ALLOW_NONPROD="yes"
export EAH_E2E_BATCH_CODE="<the-8-character-batch-code>"
export EAH_E2E_ADMIN_PHONE="<your-existing-admin-phone>"
export EAH_E2E_ADMIN_PASSWORD="<your-existing-admin-password>"
npm run test:e2e
```

بيانات دخول الأدمن مطلوبة لاختبار لوحة الأدمن، وتبقى في البيئة المحلية فقط؛ لا يحفظها Seeder ولا ملف بيانات الاعتماد. رقم الهاتف مطلوب قبل تشغيل Seeder للتحقق من هوية الأدمن الحالي، وكلمة المرور تُضاف محليًا قبل Playwright فقط. اختبارات حسابات المشتري والبايع تقرأ بيانات الدفعة المحلية.

تأكد أن التطبيق يعمل على `localhost` وأن `DEMO_BYPASS_QA_FILTER=true` موجود عند تشغيل `next dev`. لا يسمح هذا المتغير بتجاوز RLS على REST؛ إنه معاينة محلية للتطبيق فقط. الحارس يرفض النشر البعيد، ويشترط التأكيد وBackup عندما يكون Project Ref هو EAH.

## المرحلة 5 — جرد وتنظيف دفعة الاختبار

الجرد ومعاينة الحذف يتطلبان نفس متغيرات الحماية وBackup حديثًا:

```bash
npm run qa:fixtures -- list
npm run qa:fixtures -- cleanup --batch <batch-code> --dry-run
```

بعد مراجعة قائمة الصفوف التي ستُحذف، فعّل الحذف صراحة:

```bash
export EAH_QA_ALLOW_FIXTURE_CLEANUP="yes"
npm run qa:fixtures -- cleanup --batch <batch-code> --confirm CLEAN-EAH-QA-BATCH-<batch-code>
```

الحذف محصور في سجلات تلك الدفعة المسجلة فقط، بعكس ترتيب الإنشاء، ويتطلب تطابق مفتاح فريد. يتضمن ذلك آثار الطلب وعداد الشهر؛ زيادة العداد تبقى محفوظة عمدًا لأن أرقام الطلبات الشهرية Monotonic ولا يجوز إعادة استخدامها بعد حذف الطلب التجريبي. يظل سجل الدفعة نفسه محفوظًا كأثر تدقيق. لا تستخدم `--all` في جلسة تنظيف عادية. لا تُحذف Fixtures التاريخية ذات البادئة `qa-test-` أو أي نشاط غير مسجل في Registry.

## تغطية الاختبارات وحدودها

الاختبارات المحلية لسياسة Registry والحارس لا تثبت نجاح قاعدة البيانات أو RLS. قبل اعتماد أي سيناريو، سجّل commit SHA، Project Ref، batch code، نتيجة Playwright، عدد السجلات قبل وبعد، ونتيجة التنظيف. لا تسجل كلمات المرور أو مفاتيح الخدمة.

غير مغطى بعد كرحلات كاملة: طلب حتى التسليم ثم تقييم موثّق، بقية حالات دورة الطلب، المحادثات، نقاط/إحالات/شارات، حملات الإعلانات ومخزونها، Push والبريد/SMS، PWA والعمل دون اتصال، والتعديلات الحساسة على المستخدمين. لا تدّعِ نجاح هذه المسارات قبل اختبار مستقل.


### تحقق هوية الأدمن وحماية الملفات المحلية — 2026-12-05

- قبل تسجيل أي دفعة، يطلب Seeder `EAH_E2E_ADMIN_PHONE` محليًا، ويتحقق من وجود `super_admin` واحد فقط. يطابق الهاتف بعد تطبيعه مع `profiles.phone` أو `profiles.phone_e164`، وبريد Auth المتوقع، ونتيجة `is_phone_registered`، ثم يتأكد من تطابق معرف الدور والـProfile وAuth. كلمة مرور الأدمن لا يقرأها Seeder؛ يستخدمها Playwright محليًا فقط.
- لا ينشئ Seeder حساب أدمن. كلمة مرور الأدمن لا تُقرأ أو تُخزن بواسطة Seeder؛ تستخدمها Playwright من EAH_E2E_ADMIN_PASSWORD محليًا فقط. ملف الدفعة يحوي حسابات المشتري والبايعين الاصطناعية فقط.
- إذا لم يطابق رقم الهاتف المحلي هوية الأدمن الوحيدة في الدور والـProfile وAuth، أو لم يرجع RPC نتيجة مطابقة، يتوقف Seeder قبل تسجيل دفعة أو إنشاء أي حساب.
- جميع ملفات qa-test-credentials-*.local.json ومجلد web/.eah-prelaunch-backups مستثناة من Git.
