# EAH — AI_PLAYBOOK.md

> **مرجع مساعد لطريقة العمل، وليس نقطة بداية الجلسة أو مصدر الحالة الحالية.**
> تعليمات العمل الملزمة: AGENTS.md.
> الحالة التشغيلية الوحيدة: docs/SESSION_STATE.md.
> آخر مواءمة مع نظام الاستمرارية: 21 ديسمبر 2026.

## ترتيب البداية الإلزامي

1. من جذر المستودع نفّذ: \`node scripts/session-start.mjs\`.
2. اقرأ \`AGENTS.md\` بالكامل.
3. اقرأ \`docs/SESSION_STATE.md\` للحالة والبوابات والعوائق والخطوة الآمنة التالية.
4. اقرأ هذا الدليل فقط للأجزاء المرتبطة بالمهمة، ثم مراجع المنتج/الأمن/قاعدة البيانات/التصميم المتخصصة عند الحاجة.

هذا الملف لا يطلب من المساعد التوقف بعد القراءة؛ المطلوب فهم الحالة ومواصلة المهمة ضمن الصلاحيات الموثقة.

## المزامنة الآمنة

لا تنفذ \`git pull\` عمياء. افحص أولًا:

\`\`\`bash
git status -sb
git branch --show-current
git log -1 --oneline
\`\`\`

بعد التأكد أن الشجرة نظيفة وأن التعديلات المحلية مفهومة ومحفوظة، حدّث upstream ثم انتقل إلى فرع التطوير واسحب fast-forward فقط. لا تستخدم main للتطوير اليومي:

\`\`\`bash
git fetch origin --prune
git status -sb
git switch develop
git pull --ff-only origin develop
node scripts/session-start.mjs --check
\`\`\`

لا تستخدم \`reset --hard\` أو \`clean -fd\` لإخفاء اختلافات أو إزالة تغييرات غير مفهومة. لا تقرأ ملفات الأسرار ولا تطبع قيمها.

**قاعدة قاعدة البيانات:** لا تجعل استعلام SQL أو تشغيل Migration خطوة تلقائية في كل جلسة. أي اتصال أو SQL يجب أن يكون له هدف موثق وحدود قراءة/كتابة واضحة وموافقة مناسبة. لا تستخدم Production للاختبار ولا تشغّل DDL/DML لمجرد اكتشاف الحالة.

---

## 2. بروتوكول أي تعديل (7 خطوات)

1. **افهم:** اقرا الملف + `grep -rn "الاسم" web/ docs/`
2. **خريطة الأثر:** مين بيتأثر؟ (ملفات، DB، RLS، GRANT، أدوار، وثائق، اختبارات)
3. **استأذن** لو في `SACRED.md §4`
4. **عدّل أقل ما يمكن.** ممنوع تحسينات جانبية
5. **راجع نفسك** بقائمة §6
6. **افحص فعلياً** (§3)
7. **وثّق:** حدّث SESSION_STATE عند تغير الحالة أو الخطوة التالية، وأضف DEVLOG للأحداث والقرارات وERROR_REGISTER للأخطاء الجذرية. PROGRESS وHANDOFF أرشيفان تاريخيان؛ لا تنشئ فيهما ملخص حالة مكررًا لكل جلسة.

---

## 3. تعريف "تم" (DoD)

| الفحص | الأمر | أين |
|---|---|---|
| الأنواع | `npx tsc --noEmit` | محلي |
| الكود | `npx eslint <الملفات>` | محلي |
| التنسيق | `npx prettier --check <الملفات>` | محلي |
| الاختبارات | `npx vitest run <الملف>` | محلي |

**لو ما قدرتش تشغل حاجة:** قول صراحة. ممنوع تفترض النجاح.

---

## 4. قواعد الكود

**كل Server Action / API route:**
```
هوية → دور → Zod → rate limit → فحص الملكية → تنفيذ → logAudit → revalidatePath → رسالة عربية
```

**service client:** فقط على السيرفر بعد فحص الهوية + سبب في تعليق.

**cron:** `verifyCron(req)` من `lib/auth/cron.ts` — fail-closed.

**rate limit:** الحساس fail-closed.

**ملكية النشاط:** ممنوع `.eq('owner_profile_id', id).maybeSingle()`.

**الأدوار:** من الـ DB، مش من user_metadata.

**ممنوع:** `console.log`, `any`, `@ts-ignore` بدون سبب, `select('*')` جديد, `<img>` خام, ألوان محظورة, `animation: infinite`, `backdrop-filter` على كروت, إيموجي في UI.

---

## 5. بروتوكول قاعدة البيانات

أي تغيير = **ملف migration** في `docs/migrations/YYYY-MM-DD-اسم.sql`.

**جدول جديد = 6 أشياء:**
1. ENABLE ROW LEVEL SECURITY
2. سياسات (`(select auth.uid())` + `TO authenticated`)
3. **GRANT صريح للأدوار** (سبب DB-01)
4. index على كل FK
5. اختبار RLS
6. تحديث CONTEXT_MAP

**دالة جديدة:** `SECURITY DEFINER` فقط لو لازم + `SET search_path = public` + فحص هوية + REVOKE/GRANT صريح.

**قبل migration على الإنتاج:** Backup + خطة رجوع مكتوبة.

---

## 6. المراجعة الذاتية (12 سؤال)

1. عدّلت أكتر من المطلوب؟
2. عملت `grep` على كل من يستدعي اللي غيّرته؟
3. مين الدور اللي يقدر ينفذ ده؟ جرّبت بالدور؟
4. فين فحص الهوية + الملكية؟
5. فين rate limit؟ fail-open أم fail-closed؟
6. لو خدمة خارجية وقعت، إيه بيحصل؟
7. فيه بيانات شخصية بتتسرب؟
8. GRANT/REVOKE صح؟
9. شغّال على 320px و RTL؟
10. بيخالف SACRED؟
11. الوثائق + ERROR_REGISTER اتحدّثوا؟
12. اختبار بيمسك الخطأ ده لو رجع؟

---

## 7. الإصلاح الذاتي

```
verify → اقرا الفشل → سبب جذري → صلّح → أعد verify
```

**ممنوع:** --no-verify, رفع baseline, تعليق اختبار, eslint-disable لإسكات.

**لو فشل 3 مرات:** اوقف، قدم الأدلة، اسأل المالك.

**لو لقيت خطأ جديد:** سجّله في ERROR_REGISTER بـ ID.

---

## 8. الترقية والتحديث 2027

- تحديث واحد في المرة بعد مراجعة release notes والتبعيات والـlockfile.
- استخدم CI المستهدف والفحوص المصدرية؛ لا تعتبر Vercel Preview خطوة تلقائية أو شرطًا لاعتماد التحديث.
- اجمع التعديلات المرتبطة في Commit واحد بعد مراجعة شاملة؛ لا تعدّل package-lock يدويًا ولا تدمج ترقيات Major متعددة معًا.

**الترتيب:** إصلاحات ERROR_REGISTER ← Node/Next/React ← Supabase ← TS ← CAPTCHA + migrations ← أداء ← Sentry ← E2E ← OTP + خصوصية

---

## 9. ممنوعات مطلقة

secrets في Git/الشات · service_role في client · تعطيل RLS · GRANT بالجملة · DROP/TRUNCATE/تعديل migration مطبّقة · force push · --no-verify · deploy بدون موافقة · تعديل SACRED §4 · تغيير الهوية · قراءة `.env*`.

**اسأل المالك لما:** القرار منتج/قانوني · خطر على بيانات حقيقية · فشل نفس الفحص 3 مرات.

---

## 10. تقرير نهاية الجلسة (6 أسطر)

```
تغيّر:        <إيه وليه>
الملفات:      <القائمة>
اتفحص فعلًا:  <الأمر + النتيجة>
ما لم يُتحقق: <بصراحة>
ERROR_REGISTER: <IDs اتصلحت/اتسجلت>
المخاطر:      <الباقي>
```

---

## 11. Invariants verifier (pending)

`scripts/verify-invariants.mjs` **لم يُكتب بعد.** يغطي B1-B9 من ERROR_REGISTER §6.

---

## 12. أوامر جاهزة

```bash
git log --oneline -10
grep -rn "اسم_الدالة" web/app web/lib web/components
gitleaks detect --log-opts="--all"
```

---

## 13. Git workflow — QA before Production

**Current model:** develop is QA integration; main is the stable Preview source only; production-release is the Vercel Production Branch.

1. Start normal work from develop using a short-lived feature/*, bugfix/* or security/* branch.
2. Open a Pull Request into develop; review the diff and require Quality Gate, CodeQL, Invariants and full-history secret scan.
3. Test database changes on the isolated QA Supabase project only. RLS/pgTAP must be PASS, not SKIPPED.
4. Review the stable Vercel Preview from main only after commercial eligibility, QA schema/restore and QA-only secret-scope gates close.
5. Prepare an Arabic user-facing release summary before a release PR.
6. Promote develop to main through a reviewed PR. This updates the stable Preview only; it is not a Production release.
7. Only after the owner explicitly approves a Production release, open a separate main-to-production-release PR. Merge into the protected production-release branch to update the release source only; manually deploy Production from its exact approved SHA only after explicit owner authorization; create a stable Git tag only after Production verification.
8. For urgent fixes, create hotfix/* from main, verify it, merge into main, then reconcile it back into develop.

No direct pushes to develop, main or production-release. Do not use Production Supabase for tests, seeds, fake accounts, fixtures or cleanup. See docs/RELEASE_PROCESS.md.

---

## 14. Python write_text — قاعدة صارمة (2026-10-20)

**السياق:** في جلسة واحدة، تعبير `r` + backslash في بداية سلسلة Python أنتج `\` حرفياً في السطر الأول من 4 دفعات كود. كل مرة احتاجت إصلاح يدوي + 10 دقايق ضايعة.

**القاعدة:**
- **ممنوع** استخدام raw string + backslash-newline في بداية write_text
- **استخدم** `.lstrip()` على المحتوى
- **التحقق بعد أي write:** `head -1 file` — لو مطلع `\` = خطأ

**البديل الآمن:**
    Path('file.ts').write_text(content.lstrip(), encoding='utf-8')

**السبب:** raw string + backslash قبل newline = backslash حرف literal في النص، مش escape.

---

---

## 15. Hosting, Deployment and Quota Safety — 2026-12-24

### 15.1 Current provider and plan

- Vercel is the only intended host. The team remains on Hobby; EAH's commercial usage requires written Vercel approval or an owner-approved Pro plan.
- All automatic Git deployments remain globally locked in web/vercel.json. No Preview or Production deployment has been triggered from the current source.
- The previous hosting provider has been retired from active source, dependencies and build configuration. Old incident reports are historical evidence only.
- Vercel Usage dashboard values are recorded in docs/RESOURCE_BUDGET.md; usage headroom is not commercial eligibility.

### 15.2 Branch routing

- Vercel Production Branch: production-release.
- Intended stable Preview branch: main.
- Future branch rule after QA and plan gates: git.deploymentEnabled = { "*": false, "main": true }. Keep production-release disabled for Git-triggered deployments.
- The current web/vercel.json source lock disables every Git deployment. After all commercial, QA, credential and Dashboard gates pass, only main is enabled for Preview. production-release remains excluded from Git-triggered deployment and is deployed manually only after an explicit owner request.
- Feature/Dependabot/security branches do not create Vercel deployments by default.

### 15.3 Database and secrets

- Supabase Production ref: npmpiivmdksdirrumbmt.
- Supabase QA ref: qtuiklyvlboazwcgyvoz; currently zero tables and zero migrations.
- Never copy Production Service Role, user data, Storage or Auth records into QA.
- The last Preview failed closed at the missing QA-only Service Role guard. Do not bypass it.
- No RLS/pgTAP result is a pass when the database job is SKIPPED or NOT RUN.

### 15.4 Manual release

- Preview promotion requires an approved develop-to-main PR. Production release requires a separate owner-approved main-to-production-release PR, exact SHA, completed QA gates, backup/recovery evidence and protected-branch checks.
- Do not use CLI deploy, hooks, manual redeploy or Preview as diagnostics.
- Tag only verified Production releases with vMAJOR.MINOR.PATCH.
- Record a concise Arabic release note for signed-in EAH users after successful Production verification.

### 15.5 Historical resource incidents

- The deployment-rate and Fluid Active CPU incidents are separate historical events. Do not reproduce them to test provider limits.
- Batch reviewed changes and inspect live Usage before an authorized deployment.
- Keep Production and Preview secrets, domains, aliases, billing and DNS separate.
