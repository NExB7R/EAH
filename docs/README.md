# EAH — فهرس الوثائق

## نقطة البداية الوحيدة لكل جلسة

1. تعليمات المشروع — ../AGENTS.md.
2. حالة المشروع الحالية — SESSION_STATE.md: الحالة المثبتة، بوابات الإطلاق والخطوة الآمنة التالية.
3. فحص بداية الجلسة — ../scripts/session-start.mjs: قراءة محلية للفرع وSHA وشجرة العمل دون اتصال أو تغيير الملفات.
4. دليل العمل اليومي — OWNER_WORKING_GUIDE.md.
5. اقرأ المراجع الفنية الخاصة بمجال المهمة فقط.

لا تنشئ ملخص حالة موازيًا. NEW_SESSION_BRIEF.md بوابة قصيرة، وHANDOFF.md وPROGRESS.md وSESSION_LOG.md سجلات تاريخية.

---

# بقية فهرس الوثائق

ده فهرس للتنقل فقط. لا ينشئ مصدر حقيقة جديدًا؛ كل مجال له مرجع محدد.

## ابدأ من هنا — بالترتيب

1. [AGENTS.md](../AGENTS.md) — التعليمات الحاكمة وحدود الموافقة.
2. [DEVELOPER_HANDBOOK.md](./DEVELOPER_HANDBOOK.md) — كيف يفهم المطور الجديد الكود والاختبارات والتسليم.
3. [PROJECT_CONTINUITY.md](./PROJECT_CONTINUITY.md) — حسابات المشروع والاستعادة وتسليم المسؤولية.
4. [DEVELOPMENT_GUIDE.md](./DEVELOPMENT_GUIDE.md) — البنية وطريقة التطوير والفحوص.
5. [PRODUCT_SPEC.md](./PRODUCT_SPEC.md) و[ROLES_MATRIX.md](./ROLES_MATRIX.md) — قواعد المنتج والأدوار.
6. [SECURITY.md](./SECURITY.md) و[DATABASE_RULES.md](./DATABASE_RULES.md) و[DATABASE_MIGRATION_LEDGER.md](./DATABASE_MIGRATION_LEDGER.md) — الأمن وسجل SQL.
7. [STORAGE_AND_MEDIA_ARCHITECTURE.md](./STORAGE_AND_MEDIA_ARCHITECTURE.md) — رفع الملفات، الخصوصية، دورة حياة الوسائط وخطة الاستبدال.
8. [ARCHITECTURE.md](./ARCHITECTURE.md) و[CONTEXT_MAP.md](./CONTEXT_MAP.md) — المعمارية والخريطة المولّدة.
9. [QUALITY_GATES.md](./QUALITY_GATES.md) و[TEST_ENVIRONMENT.md](./TEST_ENVIRONMENT.md) و[qa/README.md](./qa/README.md) — طرق الاختبار وحدوده.
10. [PROGRESS.md](./PROGRESS.md) و[ERROR_REGISTER.md](./ERROR_REGISTER.md) و[HANDOFF.md](./HANDOFF.md) — الحالة الحالية والمخاطر والتسليم؛ اقرأ أحدث قسم أولًا.
11. [LAUNCH_PLAN.md](./LAUNCH_PLAN.md) و[LAUNCH_CHECKLIST.md](./LAUNCH_CHECKLIST.md) و[operations/HOSTING_POLICY.md](./operations/HOSTING_POLICY.md) — بوابات التشغيل والإطلاق.

## الوكيل المحلي

[LOCAL_AGENT_SETUP.md](./LOCAL_AGENT_SETUP.md) — تشغيل Codex محليًا بإعدادات صلاحيات محدودة. مهارات المستودع موجودة تحت .agents/skills/ وإعدادات العزل داخل .codex/config.toml.

## الوثائق حسب المجال

| المجال | المرجع الأساسي | ملاحظات |
|---|---|---|
| التطوير والتسليم | DEVELOPER_HANDBOOK، DEVELOPMENT_GUIDE | الدليل المختصر للمطور الجديد |
| استمرارية المشروع | PROJECT_CONTINUITY | لا يحتوي كلمات مرور أو مفاتيح؛ يحدد ما يجب حفظه خارجيًا |
| المنتج | PRODUCT_SPEC، ROLES_MATRIX | MASTER_BRIEF مرجع تاريخي للرؤية وليس عقد التنفيذ الحالي |
| المعمارية | ARCHITECTURE، CONTEXT_MAP | Context Map مولّد ولا يعدّل يدويًا |
| الأمان والبيانات | SECURITY، DATABASE_RULES، DATABASE_MIGRATION_LEDGER | لا SQL على قاعدة EAH الأساسية لأغراض QA |
| الاختبار | QUALITY_GATES، TESTING_GUIDE، qa/README، qa/FIXTURE_COVERAGE | SKIPPED لا تعني PASS |
| الاستضافة والموارد | operations/HOSTING_POLICY، RESOURCE_BUDGET، LAUNCH_CHECKLIST | أي نشر أو إنفاق يحتاج موافقة مستقلة |
| السجل | PROGRESS، ERROR_REGISTER، DEVLOG، HANDOFF | الحالة الحالية أعلى الملف؛ السجل التاريخي لا ينسخ تلقائيًا إلى الحاضر |

## قواعد الحفاظ على وضوح المستندات

- لا تكرر قواعد المنتج أو الأمان في ملفات متعددة؛ اربط بالمرجع الأساسي.
- ضع حالة اليوم في PROGRESS/HANDOFF/NEW_SESSION_BRIEF، وضع السبب والجذر والإجراء الوقائي في ERROR_REGISTER.
- اكتب في DEVLOG ما تغير ولماذا وكيف تم التحقق.
- ضع قرارات الحسابات والموافقات والأسرار في القنوات الخاصة المناسبة؛ لا تضع بيانات الاسترداد في المستودع العام.
- عند التعارض، اتبع AGENTS.md والسياسات المالكة الأحدث، ثم افحص الكود وسجلات CI.
- لا تعدّل CONTEXT_MAP يدويًا؛ شغّل npm run context-map من web/ بعد تغيير بنيوي.
