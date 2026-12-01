# EAH — Home Brief 2026 v2 (معتمد)

**آخر تحديث:** 2026-12-01
**الحالة:** 🔒 معتمد
**المرجع:** POSITIONING.md

## التموضع
EAH = دليل اكتشاف + تواصل + طلبات بسيطة. ليست متجراً.
الترتيب: عميل ← تاجر ← معلن (مستقبلاً).

## المسميات
أدمن / تاجر / عميل

## الهوية
خلفية #07020D، بنفسجي #9D4EDD، ذهبي #E8C79A، Teal #55E7D1، نص #F4F2FA
Cairo + Tajawal

## الترتيب النهائي (10 أقسام)
1. HomeHero (لوجو + هوك + search + Marquee + Categories) — SACRED
2. كيف تستفيد من EAH (3 خطوات)
3. EAH القريب منك (rename، شرطي)
4. FeaturedBento (بدون تغيير)
5. EAH الترند (rename)
6. EAH العروض (rename)
7. EAH الجديد (rename من بدايات)
8. EAH المرشح ليك (rename)
9. 3 عوالم (عميل/تاجر/معلن مخفي)
10. Footer (بيانات URLs فقط)

## Marquee
- صور دائرية 80px / 64px mobile
- 8 ظاهرة، تبديل 2 كل 2.5s عشوائي
- pause على hover/touch/focus
- مخفي حتى 8+ نشاط
- reduced-motion: static
- ملفات: components/marquee.tsx + .module.css + lib/data/marquee-businesses.ts

## كيف تستفيد من EAH
3 خطوات: اكتشف / اعرف / تواصل — CSS animations فقط
ملفات: components/how-to-use-eah.tsx + .module.css

## 3 عوالم
- عميل → /explore
- تاجر → /merchant/apply
- معلن → قريباً (blur + disabled)
ملف: components/three-worlds.tsx + .module.css (لم يُنفذ بعد)

## الإعلانات
شارة «إعلان» في الزاوية العلوية (منفذة في ad-slot.tsx)

## معايير القبول
- 320px بدون scroll أفقي
- LCP ≤ 2.5s / INP ≤ 200ms / CLS ≤ 0.1
- reduced-motion محترم
- لا Tailwind، لا مكتبات animation
- tsc=0، eslint=0، prettier=0
- screenshots 320/390/1280

## الممنوع
- كلمات «متجر/store/shop/cart/سلة» في UI
- force-dynamic جديد
- مكتبات animation جديدة
- صور stock

## ما لم ينفذ بعد
- Patch 10: three-worlds
- Patch 11: حقن Marquee في home-hero (SACRED)
- Patch 12: حقن HowToUse + ThreeWorlds في page.tsx (SACRED)

## ديون توثيقية
78 ملف في docs/ — فيها تكرار. تنظيفهم مؤجل حتى 2026-12-15.
الأولوية الحالية: هذا الملف + NEW_SESSION_BRIEF فقط.

## مرتبط
POSITIONING.md / NEW_SESSION_BRIEF.md / QUALITY_GATES.md / SCREENSHOT_PROTOCOL.md
