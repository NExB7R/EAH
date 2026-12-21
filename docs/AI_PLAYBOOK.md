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

بعد التأكد أن التعديلات المحلية مفهومة ومحفوظة، حدّث upstream ثم اسحب fast-forward فقط:

\`\`\`bash
git fetch origin --prune
git status -sb
git pull --ff-only origin main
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

## 13. Git workflow (مرحلة البناء — بدون مستخدمين)

**القاعدة الحالية:** العمل على `main` بعد مراجعة التغيير وتجميعه، وفق `AGENTS.md`.

**الخطوات:**
1. افهم التغيير وتوابعه قبل التنفيذ، ولا تلمس قاعدة EAH الأساسية للاختبار.
2. راجع diff ومخاطر الخصوصية والصلاحيات والأداء والاستضافة.
3. اجمع تغييرات التطبيق المرتبطة في Commit واحد؛ Push إلى `main` قد يشغّل GitHub CI وNetlify Branch Deploy.
4. التوثيق فقط يستخدم `[skip ci] [skip netlify]` بعد التأكد أن كل التغييرات وثائقية ولا يوجد كود ينتظر Build.
5. لا تفترض أن Vercel محمي تلقائيًا؛ قفل المصدر موجود لكن فعاليته في Dashboard لم تثبت.
6. لا تنفّذ Vercel Preview أو Production أو CLI Deploy أو Deploy Hook أو Redeploy للاختبار.
7. Netlify private Branch Deploy من `main` هو بيئة QA الحالية؛ لا تكرر Build لتأكيد سجل ناجح.
8. سجّل أي فشل أو إلغاء أو تخطٍ مع السبب والأثر والـSHA.

أي فرع أو PR إضافي يحتاج تحليل أثره على CI وNetlify/Vercel؛ لا تنشئه لمجرد اتباع نمط PR عام. `ui-onlook` فرع تاريخي لا يدمج دون مراجعة.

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

## 15. Hosting, Deployment and Quota Safety — 2026-12-13

> تحل هذه القواعد محل إرشادات Vercel القديمة. رقم 100 Deployments/24h موثق كحادثة تاريخية، وليس حدًا حاليًا مضمونًا. لا تستهدف استهلاك أي نسبة من الحصة.

### 15.1 الحالة الحالية

- Netlify Free: private Branch Deploy من `main` نجح يوم 13 ديسمبر (Build `6b1dbd9292c0f358d66a3b11`, Deploy `6b1dbd9292c0f358d66a3b13`). النجاح يثبت Build/Deploy فقط؛ browser/runtime/Auth/DB QA مفتوحة.
- Vercel Hobby: موعد إعادة فحص الحساب المتوقع 15 ديسمبر 2026 الساعة 00:00 بتوقيت القاهرة. الموعد فحص Usage فقط، وليس إذن Preview أو Deploy أو Migration.
- Vercel source guard في `web/vercel.json` أضيف بعد آخر Deployment مرصود؛ فعاليته في Dashboard غير مثبتة. Root Directory وإعداد Git غير متحقق منهما.

### 15.2 منع استهلاك Deployments

- لا Vercel Preview/Production/Redeploy/CLI Deploy/Deploy Hook/Sandbox كاختبار.
- لا تغيّر أو تزل `git.deploymentEnabled=false` أو `github.enabled=false`.
- لا تستخدم `vercel dev` أو `vercel --prod` لمعالجة Git integration أو SIGILL.
- افحص Dashboard يدويًا قبل أي حدث بعد رفع الإيقاف: Root Directory = `web/`, Git auto-deploy disabled, Deploy Hooks disabled. لا تنشئ Deployment لإثبات الإعداد.
- اجمع تغييرات الكود في دفعات مكتملة؛ تحديث Docs-only يستخدم `[skip ci] [skip netlify]`.

### 15.3 توافق الاستخدام التجاري

- Vercel Hobby للاستخدام الشخصي وغير التجاري وفق الشروط الحالية. لا تعتمد عليه لإنتاج EAH التجاري ذي الإعلانات والباقات دون تأكيد كتابي من Vercel أو خطة متوافقة يوافق عليها المالك.
- لا ترقية Pro أو دفع أو تغيير Billing أو Auto-recharge دون موافقة المالك.
- لا تفترض أن Netlify Free يملك رصيدًا كافيًا لمجرد نجاح Branch Deploy؛ افحص الرصيد الحالي قبل أي إطلاق.

### 15.4 موارد CPU

- سبب توقف Vercel حسب لقطة المالك هو Fluid Active CPU fair-use؛ السبب البرمجي الدقيق غير مثبت.
- صيانة الطلبات العامة تعمل من صفحات متعددة باستخدام Service Role؛ خطر CPU محتمل، وليس سببًا مثبتًا.
- لا تحذف تسليم الطلبات أو التذكيرات ولا تقلل Cron قبل تحليل نافذة التوقيت والتزامن وidempotency واختبارات QA معزولة.
- افصل بين Active CPU وDeployment count وFunction Invocations وData Transfer.

### 15.5 اختبار آمن

- استخدم GitHub CI للفحوص المناسبة. CI الناجح لا يساوي RLS/pgTAP عندما تكون قاعدة QA غير موجودة.
- لا تستخدم Supabase EAH الأساسية لـ E2E أو RLS أو Seed أو Cleanup.
- لا تشغّل Workflow يدويًا دون قراءة تعريفه وتحديد آثاره.
- لا تكرر Netlify Build إذا كان المصدر لم يتغير أو سجل النجاح موجودًا؛ استخدم المعاينة الحالية للقراءة فقط.
- سجّل كل فشل وBuild/Deployment ملغى أو متجاوز، وما إذا استهلك رصيدًا.

### 15.6 الحوادث التاريخية

- سجل المشروع دفعة تاريخية من Preview branches وmain pushes تبعها Deployment-rate block وHTTP 402 في 3 نوفمبر؛ هذا ليس حدًا حاليًا مضمونًا.
- توقف 15 نوفمبر منفصل: Fluid Active CPU fair-use. لا يوجد دليل يثبت أن حادثة Deployment-rate سببت توقف CPU.
- ممنوع إعادة إنتاج أي من الحادثتين لاختبار الحواجز.

### 15.7 موافقة النقل والنشر

- النقل يبدأ بعد: توافق الخطة التجارية، عزل Supabase QA، التحقق اليدوي من Dashboard، حل حد 4.5 MB لطلبات Functions، قرار تخزين محايد، واختبارات middleware/auth/uploads/PWA.
- نقل الاستضافة لا يعني نشرًا عامًا. Production وDNS والروابط العامة تحتاج موافقة صريحة منفصلة.
