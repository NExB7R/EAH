# EAH — New Session Brief (نقطة البداية)

**آخر تحديث:** 2026-12-04
**هذا الملف = ما يقرأه أي AI في جلسة جديدة أولاً.**
**لا شيء قبل هذا الملف.**

## أحدث تحديث تشغيلي — 2026-12-04

- آخر commit كودي متحقق على main: `801b7accb6e4f573684f4c0dde2628ad03deccc3`.
- أزيل Gemini وOpenRouter من موجه AI، ولم يعد CSP يسمح بالاتصال بـopenrouter.ai. المساعد يستخدم Groq وCerebras مباشرة.
- أزيل Google Maps URL من نموذج الأدمن وطبقات البيانات؛ روابط النشاط تُولد من الإحداثيات عبر OpenStreetMap. 2FA يعمل مع أي تطبيق TOTP.
- صفحة /support-palestine تعرض الموردين المؤقتين، درجات الأدلة، بدائل الانتقال ومصادرها. Google Business Profile وSearch Console وGoogle Vision لم تعد ضمن الخطط النشطة.
- Quality Gate [47367314338](https://github.com/NExB7R/EAH/actions/runs/47367314338)، CodeQL [47367314294](https://github.com/NExB7R/EAH/actions/runs/47367314294)، Invariants [47367314295](https://github.com/NExB7R/EAH/actions/runs/47367314295)، وContext Map [47367314352](https://github.com/NExB7R/EAH/actions/runs/47367314352) نجحت على SHA نفسه. 49 ملف اختبار / 313 اختبارًا؛ npm audit للإنتاج 0 vulnerabilities. فحص Prettier للملفات المتغيرة ناجح، مع بقاء 213 ملفًا قديمًا في full baseline.
- RLS/pgTAP/migrations لم تُشغّل لعدم وجود قاعدة QA منفصلة. لا تعتبر نجاح الحارس نجاح اختبار قاعدة البيانات.
- إجراء مالك: حذف OPENROUTER_API_KEY من Vercel Production/Preview/Development وإلغاء المفتاح. GEMINI_API_KEY غير موجود في inventory الحالي؛ لم تُقرأ أي قيم سرية.
- Chrome Web Push يمر عبر FCM تلقائيًا؛ قرار قبول هذا الارتباط أو تعطيل Push على Chrome مفتوح. Cloudinary يحتاج ترحيل الصور. GitHub/Microsoft يحتاج انتقالًا بعد حسم الرخصة (المستودع بلا LICENSE معلنة) وتجربة CI. Vercel بانتظار قرار واستضافة بديلة مدققة.
- لم يحدث Deploy أو تغيير Supabase أو migrations أو Storage أو بيانات الإنتاج أو الأسرار. ما زالت E2E والفحوص البصرية موانع إطلاق.

---

## آخر تحديث تشغيلي — 2026-12-04

- آخر SHA كودي متحقق على `main`: `5fc24276cd678e291792a50bc347589758f63236`. إصلاح جديد يمنع إخفاء أخطاء قراءة تفاصيل المستخدم: فشل الملف الشخصي لا يظهر كـ404، وفشل استعلام الدور أو الأنشطة أو التقييمات أو سجل التدقيق لا يتحول إلى دور/قائمة افتراضية مضللة.
- إصلاحا لوحة الالتزام السابقان ما زالا ضمن سلسلة الكود: `40e91ae` يمنع وصف سجل الإجراءات الفاشل بأنه فارغ، و`bda19c2` يمنع وصف فشل إحصائيات المخالفات بأنه صفر.
- Quality Gate [47356693486](https://github.com/NExB7R/EAH/actions/runs/47356693486)، CodeQL [47356693895](https://github.com/NExB7R/EAH/actions/runs/47356693895)، Invariants [47356693815](https://github.com/NExB7R/EAH/actions/runs/47356693815)، وContext Map [47356694328](https://github.com/NExB7R/EAH/actions/runs/47356694328) كلها `PASS` على SHA نفسه.
- اختبار RLS/pgTAP لم يُنفذ لأن قاعدة QA المعزولة غير متاحة؛ لا تعتبر التخطي نجاحًا. لا تزال رحلات E2E والفحص البصري غير متحققة. لا Deploy ولا تعديل DB.

## تحديث سابق — 2026-12-03

- آخر SHA برمجي validated على `main`: `90a9f49cb6cfc05bf564dfd833ae0f9482a740c`؛ تبعته تحديثات توثيقية فقط.
- إعلانات QA الستة (5 نشطة) كانت تتسرب بسبب `target_business_id`؛ جلب الإعلانات يتحقق الآن من كلا FK ويخفي QA في العام.
- المعاينة المحلية متاحة عبر `DEMO_BYPASS_QA_FILTER=true` داخل `web/.env.local` فقط، ولا تعمل إلا مع `NODE_ENV=development`. لا تضف المتغير إلى Vercel.
- تم إصلاح ارتفاع صور `fill` داخل Watermark، واستيراد قائمة المناطق من وحدة المتصفح الآمنة في مخطط auth.
- Quality Gate وCodeQL وInvariants نجحت على SHA `90a9f49c`: 37 ملف اختبار / 238 اختبارًا، Build ولّد 23 صفحة، npm audit للإنتاج أظهر 0 vulnerabilities. Prettier للملفات المتغيرة ناجح؛ baseline الشامل ما زال به 178 ملفًا قديمًا.
- pgTAP/RLS متخطّيان بسبب عدم وجود قاعدة QA مستقلة. ملف الاختبار يخطط الآن لـ83 assertion (20 results_eq، 25 is، 38 ok). لا توجد كتابة أو migration أو cleanup في Supabase.
- Supabase Advisor 2026-12-03 أظهر 14 anon و69 authenticated SECURITY DEFINER warnings، 5 mutable search_path، وLeaked Password Protection معطلة. تم تأكيد أن can_interact(uuid) تكشف standing لحساب آخر، وأن expire_standings() وcheck_trigger_status() صلاحياتهما أوسع من المطلوب. Migrations الإصلاح موجودة في Git فقط وغير مطبقة على قاعدة EAH.
- Vercel ما زال يعيد `Account is blocked`; لا نشر قبل إعادة التحقق بعد 2026-12-15.
- لا تعتبر EAH مطلقة؛ ما زالت قبل دخول السوق.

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
