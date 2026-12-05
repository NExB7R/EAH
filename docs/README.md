# EAH — فهرس الوثائق

ده فهرس للتنقل فقط. لا يغيّر صلاحيات الملفات الأصلية ولا ينشئ مصدر حقيقة جديدًا.

## ابدأ من هنا — بالترتيب

1. [`../AGENTS.md`](../AGENTS.md) — تعليمات المشروع الحالية، طريقة العمل، ما يحتاج موافقة، وسياسة البيانات.
2. [`PALESTINE_POLICY.md`](./PALESTINE_POLICY.md) — سياسة دعم فلسطين والمقاطعة والتوريد المسؤول، مع تدقيق الخدمات الحالية وخطة المراجعة.
3. [`DEVELOPMENT_GUIDE.md`](./DEVELOPMENT_GUIDE.md) — فهم بنية الكود، أوامر التطوير، الأمان، الاختبارات وتسليم العمل.
4. [`PRODUCT_SPEC.md`](./PRODUCT_SPEC.md) — قواعد المنتج والقرارات المؤكدة.
5. [`ROLES_MATRIX.md`](./ROLES_MATRIX.md) — الأدوار والصلاحيات وسلوك النشاط.
6. [`SECURITY.md`](./SECURITY.md) و[`DATABASE_RULES.md`](./DATABASE_RULES.md) — حدود الأمان وقاعدة البيانات.
7. [`CONTEXT_MAP.md`](./CONTEXT_MAP.md) — خريطة مولّدة للمسارات والمكونات؛ لا تعدّلها يدويًا.
8. [`PROGRESS.md`](./PROGRESS.md) و[`ERROR_REGISTER.md`](./ERROR_REGISTER.md) — الحالة الحالية والديون المفتوحة؛ اقرأ أحدث قسم في بداية الملف، لا السجل التاريخي وحده.
9. [`LAUNCH_PLAN.md`](./LAUNCH_PLAN.md) و[`LAUNCH_CHECKLIST.md`](./LAUNCH_CHECKLIST.md) — ترتيب التنفيذ وبوابات اعتماد الإطلاق.
10. [`qa/README.md`](./qa/README.md) و[`qa/FIXTURE_COVERAGE.md`](./qa/FIXTURE_COVERAGE.md) — طريقة إنشاء دفعات QA وتنظيفها وما لم تُجهز بياناته بعد.

## الوكيل المحلي

5. [`LOCAL_AGENT_SETUP.md`](./LOCAL_AGENT_SETUP.md) — تشغيل Codex محليًا على `~/EAH` بإعدادات صلاحيات محدودة ومهارات المشروع.

مهارات Codex الخاصة بالمستودع موجودة تحت `.agents/skills/`، وإعدادات العزل والموافقة داخل `.codex/config.toml`.

## الوثائق حسب المجال

| المجال | المرجع الأساسي | ملاحظات |
|---|---|---|
| تشغيل وتطوير | [DEVELOPMENT_GUIDE](./DEVELOPMENT_GUIDE.md)، [LOCAL_AGENT_SETUP](./LOCAL_AGENT_SETUP.md) | المرجع اليومي للمطور ومساعد البرمجة والوكيل المحلي |
| المنتج | [PRODUCT_SPEC](./PRODUCT_SPEC.md)، [MASTER_BRIEF](./MASTER_BRIEF.md) | مواصفات المنتج والرؤية |
| الأدوار | [ROLES_MATRIX](./ROLES_MATRIX.md) | لا تغيّر مفاتيح الأدوار أو مسمياتها من ملف آخر |
| المعمارية | [ARCHITECTURE](./ARCHITECTURE.md)، [CONTEXT_MAP](./CONTEXT_MAP.md) | الخريطة تُولّد من الكود |
| الأمان والبيانات | [SECURITY](./SECURITY.md)، [DATABASE_RULES](./DATABASE_RULES.md)، [migrations](./migrations/) | لا تطبق migration على قاعدة EAH المتصلة أثناء التطوير |
| التصميم | [DESIGN_SYSTEM](./DESIGN_SYSTEM.md)، [DESIGN_TOKENS](./DESIGN_TOKENS.md) | استخدم الرموز والمكونات القائمة |
| الاختبار | [TESTING_GUIDE](./TESTING_GUIDE.md)، [QUALITY_GATES](./QUALITY_GATES.md)، [SCREENSHOT_PROTOCOL](./SCREENSHOT_PROTOCOL.md)، [qa/README](./qa/README.md)، [qa/FIXTURE_COVERAGE](./qa/FIXTURE_COVERAGE.md) | الاختبارات المتخطاة ليست ناجحة؛ بيانات QA يجب أن تكون مسجلة وقابلة للتنظيف |
| الإطلاق والتشغيل | [LAUNCH_PLAN](./LAUNCH_PLAN.md)، [LAUNCH_CHECKLIST](./LAUNCH_CHECKLIST.md)، [RESOURCE_BUDGET](./RESOURCE_BUDGET.md) | لا نشر قبل اجتياز P0 وموافقة المالك |
| القيم والتوريد | [PALESTINE_POLICY](./PALESTINE_POLICY.md) | سياسة دعم فلسطين والمقاطعة ومراجعة الموردين؛ لا تضف مزودًا قبل مراجعتها |
| سجل العمل | [PROGRESS](./PROGRESS.md)، [ERROR_REGISTER](./ERROR_REGISTER.md)، [LESSONS](./LESSONS.md) | حدّث الحالة الحالية والدليل بعد كل دفعة |

## قواعد الحفاظ على وضوح المستندات

- لكل قرار مجال واحد مرجعي؛ الملفات الأخرى تربط به بدل إعادة نسخ القاعدة.
- قبل إنشاء مستند جديد، ابحث عن مستند موجود لنفس الموضوع وحدّثه إن كان هو المرجع المناسب.
- لا تحذف المستندات التاريخية أو تنقلها لمجرد تقليل عدد الملفات؛ راجع الروابط أولًا، وميّز القديم بوضوح.
- التاريخ داخل الملف يوضح آخر مراجعة فقط، ولا يثبت أن كل ما فيه صحيح حاليًا.
- عند التعارض، اتبع `AGENTS.md` والتعليمات المالكة الأحدث، ثم افحص الكود وسجلات CI/قاعدة البيانات، وبعدها صحّح المستند المتأثر.
- لا تعدّل `CONTEXT_MAP.md` يدويًا؛ شغّل `npm run context-map` من `web/` بعد التغيير البنيوي.
