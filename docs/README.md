# EAH — فهرس الوثائق

- [Release process and environments](RELEASE_PROCESS.md) — Git branches, QA/Production routing, Supabase migration gates, semantic tags, Arabic release notes and PWA update prompts.

هذا الملف خريطة تنقل فقط؛ لا ينشئ حالة تشغيل مستقلة ولا يكرر قرارات المشروع.

## نقطة البداية الوحيدة لكل جلسة

1. [تعليمات المشروع](../AGENTS.md) — قواعد العمل والموافقات وحماية المستودع.
2. [حالة المشروع الحالية](./SESSION_STATE.md) — المصدر الوحيد للحالة التشغيلية والبوابة التالية.
3. [فحص بداية الجلسة](../scripts/session-start.mjs) — قراءة محلية للفرع وHEAD ونظافة الشجرة دون اتصال أو تعديل.
4. [دليل عمل المالك](./OWNER_WORKING_GUIDE.md) — أسلوب التعاون والطرفية.
5. اقرأ المراجع الفنية اللازمة للمهمة فقط.

**لا تستخدم PROGRESS أو HANDOFF أو SESSION_LOG كحالة حالية.** هذه ملفات سجل/أرشيف؛ أي معلومة تشغيلية فيها لا تصبح حالية إلا بعد إعادة التحقق وتحديث SESSION_STATE.

## المراجع المعتمدة حسب المجال

| المجال | المرجع الأساسي | الاستخدام |
|---|---|---|
| المنتج والأدوار | [PRODUCT_SPEC](./PRODUCT_SPEC.md)، [ROLES_MATRIX](./ROLES_MATRIX.md) | قواعد المنتج والأدوار المعتمدة |
| المعمارية | [ARCHITECTURE](./ARCHITECTURE.md)، [CONTEXT_MAP](./CONTEXT_MAP.md) | حدود الوحدات ومسارات الكود؛ CONTEXT_MAP مولّد ولا يُعدّل يدويًا |
| الأمان والبيانات | [SECURITY](./SECURITY.md)، [DATABASE_RULES](./DATABASE_RULES.md)، [DATABASE_MIGRATION_LEDGER](./DATABASE_MIGRATION_LEDGER.md) | صلاحيات الوصول وسجل الترحيلات |
| الوسائط | [STORAGE_AND_MEDIA_ARCHITECTURE](./STORAGE_AND_MEDIA_ARCHITECTURE.md) | الرفع والخصوصية ودورة حياة الملفات |
| التطوير والجودة | [DEVELOPMENT_GUIDE](./DEVELOPMENT_GUIDE.md)، [QUALITY_GATES](./QUALITY_GATES.md)، [TEST_ENVIRONMENT](./TEST_ENVIRONMENT.md) | طريقة العمل والفحوص وحدودها |
| QA | [qa/README](./qa/README.md)، [qa/FIXTURE_COVERAGE](./qa/FIXTURE_COVERAGE.md) | بوابات QA وسياسة منع البيانات الاصطناعية |
| النسخ والاستعادة | [QA_BACKUP_AND_RESTORE](./operations/QA_BACKUP_AND_RESTORE.md)، [PROJECT_CONTINUITY](./PROJECT_CONTINUITY.md) | نسخة QA، حدودها، واستمرارية الملكية |
| الاستضافة والإطلاق | [HOSTING_POLICY](./operations/HOSTING_POLICY.md)، [LAUNCH_CHECKLIST](./LAUNCH_CHECKLIST.md)، [RESOURCE_BUDGET](./RESOURCE_BUDGET.md) | الاستضافة والتكلفة وبوابات النشر |
| التصميم والهوية | [DESIGN_SYSTEM](./DESIGN_SYSTEM.md)، [DESIGN_TOKENS](./DESIGN_TOKENS.md)، [SACRED](./SACRED.md) | قواعد الواجهة والملفات المحمية |

## السجلات — لا تستبدل حالة المشروع

- [DEVLOG](./DEVLOG.md): سجل زمني لما تغير وكيف تم التحقق.
- [ERROR_REGISTER](./ERROR_REGISTER.md): الأعطال والمخاطر والجذر والإصلاح وما لم يُتحقق منه.
- [PROGRESS](./PROGRESS.md)، [HANDOFF](./HANDOFF.md)، [SESSION_LOG](./SESSION_LOG.md)، [NEW_SESSION_BRIEF](./NEW_SESSION_BRIEF.md): مواد تاريخية أو تسليمية؛ لا تُستخدم لتحديد الحالة الراهنة.

## الملفات التاريخية والمواد المتقاعدة

- `docs/migrations/`: SQL تاريخي؛ ليس سلسلة تثبيت نظيف مؤكدة، ولا يُنفذ حسب الترتيب الأبجدي.
- `docs/rollback/`: ملفات rollback تاريخية مقفولة؛ لا تُنفذ كإجراء استعادة.
- `docs/seeds/`: Seed/Cleanup متوقف بقرار المالك؛ الملفات الحالية حواجز fail-closed وليست بيانات اختبار قابلة للتشغيل.
- `docs/qa/LEGACY_FIXTURE_PLAN_DO_NOT_USE.md` وملفات `verify-launch` وملفات Seed/Cleanup المتقاعدة: مرجع تاريخي فقط.
- `docs/operations/*YYYY-MM-DD*`: مراجعات مؤرخة تحتفظ بأدلتها وقت إعدادها؛ الحالة الحالية تُراجع في SESSION_STATE.
- `FILE_ORDER.md` و`STRUCTURE.md`: صفحات توافق قديمة معلّمة retired لتجنب كسر الروابط؛ لا تُستخدم كتعليمات حديثة.

## قواعد الحفاظ على نظافة المستودع

- لا تحذف migrations أو تقارير مؤرخة أو ملفات توافق لمجرد أنها قديمة أو متشابهة؛ تحقق من المراجع والاعتماد أولًا.
- لا تعِد تفعيل أي Seed/Cleanup أو SQL متقاعد، ولا تضف بيانات تجريبية مستمرة.
- لا تكرر قرارات المنتج أو الأمان في فهارس متعددة؛ اربط بالمرجع الأساسي.
- لا تعدّل CONTEXT_MAP يدويًا؛ يُولّد عبر `npm run context-map` من `web/`.
- عند التعارض، اتبع AGENTS.md وSESSION_STATE.md بعد التحقق من الحالة الفعلية وCI.
