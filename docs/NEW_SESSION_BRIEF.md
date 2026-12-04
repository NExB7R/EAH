# EAH — New Session Brief (نقطة البداية)

**آخر تحديث:** 2026-12-04
**هذا الملف = ما يقرأه أي AI في جلسة جديدة أولاً.**
**لا شيء قبل هذا الملف.**

## أحدث تحديث تشغيلي — 2026-12-04

- آخر main commit: `c94031a876eda78fcad411855bedcfeba189a2a3`؛ آخر commit لتطبيق EAH: `cb126f3dc74538baad6cd767e3fbab3e156f6a92`.
- أزيل Gemini وOpenRouter ومضيفه من CSP؛ الكود يسمح فقط باتصال مباشر بـGroq أو Cerebras. لكن جرد متغيرات مشروع Vercel بتاريخ 2026-12-05 لا يحتوي مفتاح أي منهما؛ المتغيرات المشتركة للفريق وبيئات المالك المحلية لم تُفحص، فلا نثبت جاهزية تشغيل AI قبل تأكيدها. أزيل Google Maps URL وأصبحت روابط الأنشطة من الإحداثيات عبر OpenStreetMap.
- صفحة `/support-palestine` تعرض الموردين المؤقتين ومصادرهم وخطة الانتقال، وتفصح عن FCM في Chrome وعن مراجعة OSMF/tiles/CDN.
- Quality Gate [47371884097](https://github.com/NExB7R/EAH/actions/runs/47371884097) وCodeQL [47371884145](https://github.com/NExB7R/EAH/actions/runs/47371884145) وInvariants [47371884102](https://github.com/NExB7R/EAH/actions/runs/47371884102) نجحت على `c94031a876eda78fcad411855bedcfeba189a2a3`. على SHA التطبيق `cb126f3dc74538baad6cd767e3fbab3e156f6a92`: 49 ملف اختبار / 313 اختبارًا؛ Build/TypeScript/ESLint/Stylelint ناجحة، وnpm audit للإنتاج صفر.
- أضيف تقرير تدقيق كامل وأظهر 11 تبعية انتقالية: `cross-spawn` critical، `ws` high، ومجموعات `@typescript-eslint` و`fast-uri` و`minimatch` و`vite` moderate. كلها لديها fix متاح حسب npm، لكن لم يجرِ تغيير lockfile قبل مراجعة الآباء والاختبار.
- RLS/pgTAP لم تُشغّل لعدم وجود QA DB مستقلة. Context Map آخر نجاح على SHA التطبيق `cb126f3dc74538baad6cd767e3fbab3e156f6a92`.
- إجراء المالك: حذف `OPENROUTER_API_KEY` من Vercel Production/Preview/Development وإلغاء المفتاح. لم تظهر `GEMINI_API_KEY` أو `GROQ_API_KEY` أو `CEREBRAS_API_KEY` في جرد متغيرات مشروع Vercel. يجب مراجعة المتغيرات المشتركة وGitHub/local env دون مشاركة القيم قبل الحكم النهائي على تشغيل AI.
- Cloudinary يحتاج نقل الصور؛ GitHub/Microsoft وVercel بانتظار قرار انتقال؛ Chrome Push يمر عبر FCM؛ OSM tile/CDN يحتاج تدقيقًا.
- لا Deploy ولا تغييرات Supabase أو Storage أو migrations أو بيانات الإنتاج أو الأسرار. E2E والفحص البصري وQA DB ومراجعة dependencies مفتوحة.

---
## اقرأ بهذا الترتيب (15 دقيقة)

1. **هذا الملف** (10 دقائق)
2. `docs/QUALITY_GATES.md` (5 بوابات إلزامية)
3. `docs/SCREENSHOT_PROTOCOL.md` (screenshots = مصدر الحقيقة)
4. `docs/COMMON_AI_MISTAKES.md` (أخطاء حقيقية)
5. `docs/AI_LIMITATIONS.md` (نقاط ضعف AI)
6. `docs/RULES.md` (قواعد عامة)
7. `docs/WORKFLOW_CONSTRAINED.md` (Vercel paused)
8. `docs/DESIGN_REFERENCES.md` (مراجع تصميم)

**بعدها:** `git status` + `git log --oneline -10` + `npx tsc --noEmit`

---

## الحالة الحالية (تأكيد 2026-12-02)

> **EAH قبل الإطلاق ولم تدخل السوق بعد.** لا يوجد تشغيل تجاري عام ولا عملاء أو باعة فعليون يعتمدون على المنصة. لا تصف المنتج بأنه أُطلق.

| العنصر | الحالة |
|---|---|
| **Git** | العمل على `main` فقط؛ آخر تحديث تشغيلي في `AGENTS.md` و`docs/HANDOFF.md` |
| **PR #59** | تم دمج إصلاح استبعاد بيانات QA في `main`؛ لا تواصل العمل على فرع PR |
| **Supabase الأساسي** | مشروع EAH واحد؛ 50 نشاطًا تجريبيًا منشورًا ببادئة `qa-test-*` و10 عروض مرتبطة بها؛ لا تحذفها تلقائيًا |
| **QA database** | لا توجد بيئة مستقلة، ولا يُنشأ فرع/مشروع مدفوع للتطوير الروتيني |
| **RLS** | migrations hardening موجودة في Git فقط، pgTAP plan=83 لم يُنفذ لعدم وجود QA مستقلة؛ `can_interact(uuid)` ما زالت تكشف بيانات standing للحسابات الأخرى في قاعدة EAH |
| **CI** | Quality Gate وCodeQL وInvariants ناجحة على SHA `90a9f49c`; RLS/pgTAP متخطّيان لغياب QA مستقلة |
| **Vercel** | ⏸️ توقف موثق حتى 2026-12-15؛ أعد التحقق قبل أي نشر |
| **الأمان** | لا تغيّر بيانات أو Secrets ولا تطبّق migrations دون مراجعة وتفويض واضح |

---

## الأدوار (المسميات الظاهرة المعتمدة)

- **الأدمن** (`super_admin`)
- **البايع** (`merchant`)
- **المشتري** (`customer`)
- **الزائر**: حالة وصول، وليس دورًا مخزنًا

لا تغيّر مفاتيح الأدوار التقنية. افصل الدور عن ملكية النشاط وحالة الحساب والتحقق والاشتراك والنشر وتفعيل الطلبات.

**المشتري أولاً استراتيجياً**؛ مع بناء رحلة واضحة ومفيدة للبايع.

---

## التموضع (مقفول — 2026-11-24)

**EAH = دليل اكتشاف محلي + تواصل + طلبات بسيطة.**
**ليس متجرًا إلكترونيًا.** راجع `docs/POSITIONING.md` قبل أي UI copy.

**ممنوع في UI:** "متجر"، "store"، "shop"، "سلة"، "cart"، "دفع إلكتروني"، "شحن".
**مسموح:** "نشاط"، "صفحة النشاط"، "تواصل"، "طلب"، "اكتشاف"، "عرض".

---

## القرارات الملتزم بها (لا تُناقش)

1. "البايع" في واجهة المستخدم والتوثيق الظاهر
2. "المشتري" في واجهة المستخدم والتوثيق الظاهر
3. المشتري أولاً استراتيجياً
4. Header / Footer / Hero = مقدسة (موافقة صريحة قبل لمس)
5. Dark only
6. Purple + Gold
7. Cairo + Tajawal
8. Micro-animations فقط (0.3s max, no 3D, no parallax)
9. Mobile-first (320px قبل 1920px)
10. لا Tailwind، لا مكتبات UI جديدة
11. لا force-dynamic بدون سبب (Vercel CPU)
12. `unoptimized: true` للصور (SIGILL fix + Cloudinary يحسّن)
13. **التموضع = دليل اكتشاف + تواصل + طلبات بسيطة — ليس متجرًا** (راجع `docs/POSITIONING.md`)

---

## الأسعار (مقفولة — من `docs/PRICING.md`)

| الباقة | شهري | 3 شهور | 6 شهور | 12 شهر | فروع |
|---|---|---|---|---|---|
| مجاني | 0 | — | — | — | 1 |
| مميز | 150 | 425 | 800 | 1,440 | 2 |
| احترافي | 300 | 850 | 1,600 | 2,880 | 4 |
| أعمال | 500 | 1,425 | 2,700 | 4,800 | 8 |

**مشتري بريميوم:** 30/شهر (مؤجل — is_active=false).

---

## ما تم إنجازه (2026-11-18 → 2026-11-24)

### features
- ✅ Avatar uploader (crop + delete + drag-drop)
- ✅ ProfileHeader + ProfileTabs (profile/security/activity)
- ✅ Audit log (read + write + display)
- ✅ Phone search v6 (3 modes + privacy)
- ✅ Privacy Settings UI
- ✅ 2FA backend + UI
- ✅ Bio + verified_at
- ✅ online_orders كامل (لا واتساب كقناة طلبات)
- ✅ Offline Phase 1 (Service Worker caching)
- ✅ Offline Phase 2 (Flush API — idempotent)
- ✅ Sidebar مجموعات (collapsible)
- ✅ AI System: Groq + Cerebras direct allow-list + 7 tools + injection detection + rate limit
- ✅ StatCard أرقام لاتينية
- ✅ TrustBar محذوف

### docs (15+)
HANDOFF, RULES, QUALITY_GATES, SCREENSHOT_PROTOCOL, COMMON_AI_MISTAKES, AI_LIMITATIONS, DESIGN_REFERENCES, AI_HANDOFF, WORKFLOW_CONSTRAINED, PYTHON_SAFE_PROTOCOL, OFFLINE_PLAN, PLATFORM_UPGRADE_PLAN, PRICING, PROFILE_SYSTEM, SEARCH_SYSTEM, PROJECT_MAP, SESSION_2026-11-15, SESSION_2026-11-18, DEV_WORKFLOW, MODERATION_PLAN

---

## ما لم يُختبر بصرياً (يحتاج screenshots)

- Home بعد حذف TrustBar
- Toggle online_orders (merchant + admin)
- AI chat (widget)
- offline Phase 2 end-to-end
- mobile (320px) لكل ما سبق

---

## المهام المتبقية (بالأولوية)

### P1 — فوري (اليوم)
1. **اختبار بصري** (screenshots) — 4 صفحات
2. **AI Enhancement — Knowledge Base** (`lib/ai/knowledge.ts`) — 30 دقيقة
   - الباقات، التسجيل، إضافة نشاط، لماذا EAH، vs alternatives
3. **Home rebuild** — 10 أقسام (راجع `HOME_BRIEF_2026_v2.md`) — 2-3 أيام
   - Hero (موجود) + "ليه EAH" + 3 worlds (أزرار) + Footer (موجود)

### P2 — قريباً (2-3 أيام)
4. **AI Tools الجديدة** — get_plans، get_registration_guide، get_why_eah
5. **AI Prompt Rewrite** — النبرة الدافئة + "نفسك في EAH؟"
6. **Moderation System** — scan.ts + penalty.ts + Admin panel (3-4 أيام، `docs/MODERATION_PLAN.md`)

### P3 — قبل الإطلاق (15 ديسمبر+)
7. **إدخال 50 نشاط حقيقي**
8. **Vercel Pro** ($20/شهر)
9. **eah.store** (دومين)
10. **اختبار حقيقي على موبايل**

---

## القواعد الذهبية (13)

1. اقرأ قبل تكتب (cat + grep)
2. `tsc = 0` بعد كل patch
3. ملف واحد → patch → tsc → التالي
4. **Python heredoc** لإنشاء ملفات (لا `cat << EOF` مع عربي)
5. **Screenshot** = مصدر الحقيقة (لا "يعمل" بدون)
6. لا regex شامل على ملفات متعددة
7. لا commit قبل 5 Quality Gates
8. لا force push
9. **Add-Then-Remove** (لا Remove-Then-Add)
10. Python-safe: أي ملف > 10 أسطر أو فيه عربي → Python script
11. commit message: `feat|fix|docs|style|refactor|perf|test|chore|ci|build|revert|sec`
12. لا `npm run build` محلياً (SIGILL)
13. إذا شككت → اسأل قبل التنفيذ

---

## الملفات الحرجة (لا تعدّل بدون موافقة)

- `app/layout.tsx`, `app/page.tsx`, `proxy.ts`
- `lib/supabase/*` (server, service, public)
- `next.config.ts`

---

## كيف تتعامل معي (AI جديد)

**أنت (AI) ستقول:**

> "قرأت NEW_SESSION_BRIEF + QUALITY_GATES + SCREENSHOT_PROTOCOL.
> الحالة: 45863f4a clean، Vercel paused، DB 0 نشاط.
> المهمة التالية: [من P1].
> سأبدأ بـ [خطوة محددة]."

**لا تخمين. لا كود قبل قراءة الملفات. لا "تم" بدون screenshot.**

---

## كلمة أخيرة

المشروع بني في 3 أسابيع. **22 جدول DB، 60+ صفحة، AI system، offline، trust system، moderation plan**.

**الجاهزية للإطلاق غير محسوبة بنسبة مئوية.** يلزم إغلاق بوابات الجودة والأمان، واختبار دورة النشاط كاملة، ثم إدخال بيانات حقيقية بعد موافقة المالك.

**لا تستعجل. لا تحرق نفسك. الجودة > السرعة.**
