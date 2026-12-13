# EAH — اللي نفسك فيه ؟

> منصة اكتشاف محلية مصرية — تبدأ من شبين القناطر والقرى حواليها.

**آخر تحديث:** 2026-12-14  
**الإصدار:** v2.0

## إيه EAH؟

منصة بتوصّل أهل شبين القناطر والقرى المجاورة بأنشطتهم وخدماتهم المحلية، وتسهّل عليهم اكتشاف الأماكن والتواصل معها مباشرة.

- مطاعم وصيدليات ومكاتب توصيل وأنشطة محلية أخرى.
- بحث واكتشاف مناسب للهجة المصرية.
- تواصل مباشر مع البايع، بدون وسيط أو عمولة على المشتري.
- تجربة عربية أصلية، RTL، ومصممة للموبايل أولًا.

## ابدأ من هنا

1. اقرأ [`AGENTS.md`](./AGENTS.md) — قواعد المشروع وحدود الأمان والموافقات.
2. ابدأ بـ[دليل المطور والتسليم](./docs/DEVELOPER_HANDBOOK.md) — نقطة البداية العملية لأي مطور جديد.
3. راجع [خطة استمرارية المشروع](./docs/PROJECT_CONTINUITY.md) — ملكية الحسابات، الاستعادة وتسليم المسؤولية.
4. افتح [فهرس الوثائق](./docs/README.md) — مصادر الحقيقة حسب المجال.
5. استخدم [دليل التطوير](./docs/DEVELOPMENT_GUIDE.md) و[خريطة المعمارية](./docs/ARCHITECTURE.md) لفهم الكود.
5. راجع [الحالة الحالية](./docs/PROGRESS.md) و[سجل المشكلات](./docs/ERROR_REGISTER.md) قبل اختيار المهمة.
6. اتبع [خطة الإطلاق](./docs/LAUNCH_PLAN.md) و[قائمة الاعتماد](./docs/LAUNCH_CHECKLIST.md)؛ وجود الميزة لا يعني أنها اجتازت الاختبار.

## التقنيات

| الطبقة | التقنية |
|---|---|
| Framework | Next.js 16 + React 19 + TypeScript |
| Styling | CSS Modules |
| Backend | Supabase (Postgres + Auth + Storage + Realtime) |
| Images | Cloudinary |
| Hosting | Netlify Free private QA Branch Deploy from `main`; Vercel migration preflight in progress; no automatic/public Production release without verified guards and explicit owner approval |
| Push | Web Push (VAPID) |

## طريقة العمل

مالك واحد ومساعد برمجي أساسي واحد. التطوير الروتيني على `main` وفق `AGENTS.md`. لا نضيف وكلاء أو خدمات مدفوعة بلا حاجة مثبتة، ولا نغيّر قاعدة EAH المتصلة أو ننشر قبل استيفاء بوابات الأمان والجودة وموافقة المالك.

## الهوية

- الخلفية: `#07020D`
- البنفسجي: `#9D4EDD` / `#A855F7` / `#C77DFF`
- الذهبي: `#E8C79A` / `#F5D9A7`
- الخطوط: Cairo Variable + Tajawal Variable
- الاتجاه: RTL، داكن، نيون ناعم
