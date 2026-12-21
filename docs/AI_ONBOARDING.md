# 🚀 EAH — AI ONBOARDING

> **Brief تاريخي مساعد، وليس مصدر التعليمات التشغيلية الحالي.**
> آخر تحديث للمحتوى التفصيلي: 29 أكتوبر 2026؛ أُضيفت ملاحظة التسليم: 14 ديسمبر 2026.
> المرجع الحاكم هو AGENTS.md، ثم DEVELOPER_HANDBOOK.md وPROJECT_CONTINUITY.md وDEVELOPMENT_GUIDE.md.

---

## 0. اقرأني الأول

**تسلسل البداية الحالي:**
1. AGENTS.md — قواعد المشروع والموافقات والحواجز.
2. DEVELOPER_HANDBOOK.md — فهم الطبقات وطريقة العمل والاختبار.
3. PROJECT_CONTINUITY.md — ملكية الحسابات والاستعادة وتسليم المسؤولية.
4. PRODUCT_SPEC.md وROLES_MATRIX.md — السلوك والأدوار.
5. CONTEXT_MAP.md — خريطة الكود المولدة.
6. أحدث أقسام PROGRESS.md وERROR_REGISTER.md وHANDOFF.md.
7. DATABASE_MIGRATION_LEDGER.md وqa/README.md قبل أي عمل يمس قاعدة البيانات.

هذا الملف يحتفظ بسياق المنتج التاريخي؛ لا تتبع منه أوامر نشر أو أسعارًا أو حالة استضافة دون مطابقتها مع المراجع الحالية.

---

## 1. هوية المشروع

- **EAH** — منصة اكتشاف محلية مصرية (مش مطاعم بس — 20+ نوع قادم)
- **المكان:** شبين القناطر + القرى
- **السلوغان:** اللي نفسك فيه ؟
- **الهوك:** شبيك لبيك .. كل حاجة حواليك
- **المبادئ الثابتة:**
  - مجاني 100% للعميل
  - صفر عمولة على البايع
  - رقم الموبايل ما يظهرش أبداً
  - Verified ≠ مدفوع

---

## 2. الحالة الحالية

| البند | القيمة |
|-------|--------|
| **الإصدار** | v1.0.0 |
| **آخر commit** | شوف `PROGRESS.md` |
| **الاستضافة** | الحالة الحالية في `docs/operations/HOSTING_POLICY.md`؛ الروابط القديمة ليست دليلًا على نشر حي |
| **الفرع** | main |
| **الجهاز** | SIGILL (ممنوع build محلي) |

---

## 3. القواعد الحرجة (احفظها)

| # | القاعدة | السبب |
|---|---------|-------|
| **31** | شرح مباشر يناسب المهمة | تجنب الحشو، واشرح الأوامر والمصطلحات عند الحاجة |
| **32** | البناء الكامل عبر CI | سبق تسجيل `SIGILL` في بيئة التطوير المحلية |
| **33** | اقرأ قبل التعديل | find → read → grep → understand |
| **34** | رؤية 20+ نشاط | EAH مش منصة مطاعم |
| **35** | تزامن الوثائق | كل commit → SESSION_LOG + PROGRESS |
| **36** | Python للملفات الكبيرة | ممنوع nano + heredoc > 50 سطر |
| **37** | بروتوكول المراجعة | 7 فحوصات قبل + 4 بعد |
| **38** | اقرأ CONTEXT_MAP | قبل أي ملف جديد |

**القاعدة الذهبية:** لو شاكك → اسأل. لو مش متأكد → اسأل. لو فيه خطر → اسأل.

---

## 4. طبقات الحماية (13)

| # | الطبقة | مكان | بتمنع إيه |
|---|--------|------|-----------|
| 1 | secrets | pre-commit | مفاتيح مكشوفة |
| 2 | prettier | pre-commit | تنسيق |
| 3 | stylelint | pre-commit | CSS syntax |
| 4 | eslint | pre-commit | كود وحش |
| 5 | commitlint | commit-msg | رسائل commits |
| 6 | typecheck | pre-push | أخطاء أنواع |
| 7 | vitest | pre-commit + CI | منطق |
| 8 | knip | CI | كود ميت |
| 9 | jscpd | CI | تكرار |
| 10 | npm audit | CI | ثغرات |
| 11 | CodeQL | GitHub | أمان |
| 12 | Dependabot | GitHub | تحديثات |
| 13 | build (webpack) | CI | أخطاء build |

**كل الحمايات hard-fail.** ممنوع `--no-verify`.

---

## 5. البنية الأساسية

EAH/
  ├── docs/              ← 27 ملف
  │   ├── AI_ONBOARDING.md   ← (هذا)
  │   ├── CONTEXT_MAP.md     ← auto-generated
  │   ├── AI_CONTRACT.md
  │   ├── LESSONS.md
  │   ├── PROGRESS.md        ← commit + version
  │   └── ...
  ├── web/               ← Next.js 16
  │   ├── app/           ← 90 route
  │   ├── components/    ← 71 component
  │   ├── lib/           ← 72 utility
  │   ├── proxy.ts       ← session refresh
  │   └── next.config.ts
  └── .github/workflows/ ← 4 workflows

**المرجع الكامل:** docs/CONTEXT_MAP.md

---

## 6. الأدوات المتاحة

مسموح (سريع — على جهاز المالك):
- npm run dev
- npx tsc --noEmit
- npx eslint FILE
- npx stylelint FILE
- npx prettier --check FILE
- npx vitest run FILE

ممنوع (ثقيل — SIGILL أو بطيء):
- npm run build
- npm run test (الكامل)
- npx knip
- npx jscpd

مفيد:
- npm run context-map
- curl -H "Authorization: Bearer $CRON_SECRET" URL

---

## 7. الممنوعات المطلقة

في الكود:
- any بدون تعليق
- @ts-ignore بدون سبب
- console.log في production
- img بدون Cloudinary/WmImage
- unstable_cache جوه component
- CSS body بدون :global() في module
- تعديل Schema بدون migration

في Git:
- secrets في commit
- commit بدون typecheck
- --no-verify
- force push
- amend لـ commit متدفع

في Deploy:
- build محلي (SIGILL)
- deploy بدون موافقة
- تعديل DB مباشرة

---

## 8. مشاكل معروفة (آخر تحديث)

| المشكلة | الحالة |
|---------|--------|
| AI models deprecation | محمي بـ test |
| Vercel Git integration | مقفول حاليًا؛ راجع `docs/operations/HOSTING_POLICY.md` |
| ads FK ambiguity | fixed |
| announcements RLS | fixed |
| Build (Turbopack/Serwist) | --webpack |
| Service role على Vercel cron | يحتاج CRON_SECRET |
| Turnstile على Production | ⚠️ Test Keys — يحتاج domain في Cloudflare |

للقائمة الكاملة: docs/LESSONS.md

---

## 9. سير العمل (من أي شات)

قبل أي تعديل:
1. اقرأ docs/CONTEXT_MAP.md — إيه موجود؟
2. grep -rn "اسم" web/ — تأكد إنه مش موجود
3. grep -rn "اسم" docs/ — اقرأ السياق
4. لو تعديل على SACRED → اسأل المالك
5. قول: "هعدل [الملف]. السبب. موافق؟"

أثناء التعديل:
- عدّل ملف واحد بس
- لا تعدّل ملفات جانبية بدون داعي
- سجّل كل خطوة

بعد التعديل:
1. npx tsc --noEmit — نظيف
2. npx prettier --write FILES
3. npx eslint FILES
4. commit برسالة type(scope): desc
5. push
6. النشر التلقائي على Vercel مقفول. لا تفعّله ولا تنشئ Preview قبل إغلاق شروط الخطة التجارية وجاهزية QA والموافقة الصريحة.

تحديث الوثائق:
- كود اتغير → SESSION_LOG.md + PROGRESS.md
- feature → CHANGELOG.md
- bug → LESSONS.md
- migration → docs/migrations/
- قرار → VISION.md

---

## 10. الـ Secrets (تذكير)

- .env.local — ممنوع في Git
- .env.local — ممنوع share في الشات
- Service role key — server-only
- CRON_SECRET — لـ Vercel cron فقط

للتحقق (بدون طباعة):
- grep "^KEY_NAME=" .env.local | head -c 20

ممنوع تماماً:
- cat .env.local
- grep .* .env.local

---

## 11. الحسابات وقنوات الإدارة

- إدارة حسابات GitHub والاستضافة وقواعد البيانات تتم من لوحات المزودين وبصلاحيات أقل قدر ممكن.
- لا تُسجّل أسماء الأفراد أو أرقام هواتفهم أو عناوين بريدهم أو معلومات الاسترداد داخل هذا المستند العام.
- لا تُنسخ كلمات المرور أو مفاتيح الخدمات أو connection strings إلى Git أو issues أو سجلات التسليم.
- Repository: `NExB7R/EAH`

---

## 12. الحالة الأخيرة

هذا القسم تاريخي من 2026-10 ولا يصف حالة الإطلاق الحالية. راجع `docs/NEW_SESSION_BRIEF.md` و`docs/operations/LAUNCH_READINESS_STATUS_2026-12-21.md` لمعرفة المهام والاختبارات الحالية.

---

هذا مستند تاريخي مساعد. تعليمات التشغيل الحالية في `AGENTS.md` و`docs/NEW_SESSION_BRIEF.md`.
