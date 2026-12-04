# EAH — اللي نفسك فيه ؟

> منصة اكتشاف محلية مصرية — تبدأ من شبين القناطر والقرى حواليها.

**آخر تحديث:** 2026-12-04
**الإصدار:** v2.0
**المالك:** NourEldin B7R — nexb7r@gmail.com

---

## 🎯 إيه EAH؟

منصة بتوصّل أهل شبين القناطر والقرى المجاورة بأماكنهم المحلية:

- **مطاعم** • **صيدليات** • **مكاتب التوصيل** • **أنشطة أخرى** (ومنها الماركت كنوع مخصص، مش تصنيف رئيسي)
- بحث ذكي باللهجة المصرية
- طلب مباشر على واتساب (بدون وسيط، بدون عمولة)
- تجربة عربية أصلية، نيون ناعم، dark-only

**المميز:** مجانية للمشتري، وبدون عمولة على البايع.

---

## 📚 ابدأ من هنا

**للمالك والمطور ومساعد البرمجة:**

1. اقرأ [`AGENTS.md`](./AGENTS.md) أولًا؛ هو نقطة الدخول الوحيدة للتعليمات الحالية.
2. افتح [فهرس الوثائق](./docs/README.md) لمعرفة المرجع الصحيح لكل مجال.
3. اتبع [دليل التطوير](./docs/DEVELOPMENT_GUIDE.md) لفهم بنية المشروع وتشغيله واختباره.
4. راجع [الحالة الحالية](./docs/PROGRESS.md) و[سجل المشكلات](./docs/ERROR_REGISTER.md) قبل اختيار المهمة التالية.
5. اتبع [خطة الإطلاق](./docs/LAUNCH_PLAN.md) و[قائمة اعتماد الإطلاق](./docs/LAUNCH_CHECKLIST.md)؛ لا تعتبر وجود الميزة دليلًا على جاهزيتها.

**طريقة العمل:** مالك واحد + مساعد برمجي أساسي واحد، والعمل الروتيني على `main` حسب `AGENTS.md`. لا نضيف وكلاء أو خدمات مدفوعة بلا حاجة مثبتة. لا نكتب إلى قاعدة EAH المتصلة ولا ننشر قبل استيفاء الضوابط والموافقات المطلوبة.

---

## 🚀 التقنيات

| الطبقة | التقنية |
|--------|---------|
| Framework | Next.js 16 + React 19 + TypeScript |
| Styling | CSS Modules (بدون Tailwind) |
| Backend | Supabase (Postgres + Auth + Storage + Realtime) |
| Images | Cloudinary |
| Hosting | Vercel (Frankfurt) |
| Push | Web Push (VAPID) |

---

## 🎨 الهوية

- **الخلفية:** `#07020D` (أسود بنفسجي عميق)
- **البنفسجي:** `#9D4EDD` / `#A855F7` / `#C77DFF`
- **الذهبي:** `#E8C79A` / `#F5D9A7`
- **Teal:** `#55E7D1`
- **البرتقالي:** `#FDBA74`
- **الخط:** Cairo Variable + Tajawal Variable
- **الستايل:** نيون ناعم، dark-only، 2026/2027

---

## 📖 الوثائق الكاملة

| الملف | الوصف |
|------|-------|
| [MASTER_BRIEF.md](./docs/MASTER_BRIEF.md) | الرؤية والهوية والأهداف |
| [FEATURES.md](./docs/FEATURES.md) | كل الميزات بتفاصيل |
| [ROADMAP.md](./docs/ROADMAP.md) | خطة 12 أسبوع |
| [AI_CONTRACT.md](./docs/AI_CONTRACT.md) | قواعد AI |
| [SACRED.md](./docs/SACRED.md) | المقدسات |
| [DESIGN_SYSTEM.md](./docs/DESIGN_SYSTEM.md) | التصميم الكامل |
| [ARCHITECTURE.md](./docs/ARCHITECTURE.md) | البنية التقنية |
| [SCHEMA.sql](./docs/SCHEMA.sql) | قاعدة البيانات |
| [MIGRATION_GUIDE.md](./docs/MIGRATION_GUIDE.md) | نقل البيانات |

---

## 📞 التواصل

**NourEldin B7R** — nexb7r@gmail.com
GitHub: [@NExB7R](https://github.com/NExB7R)
WhatsApp: 201012892806

---

**صنع بكل ♥ في شبين القناطر — فلسطين في القلب 🇵🇸**
