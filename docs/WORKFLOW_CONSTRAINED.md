# EAH — Workflow للموارد المحدودة

**آخر مواءمة:** 21 ديسمبر 2026  
**تنبيه:** أي حالة استضافة أو رصيد موارد أو تاريخ استئناف وارد في هذا الدليل هو لقطة تاريخية. المرجع الحالي للمنع/السماح وحالة QA والاستضافة هو \`docs/SESSION_STATE.md\` و\`docs/operations/HOSTING_POLICY.md\`.

## المبدأ

الجودة وقابلية الصيانة أولًا. لا نستخدم الاستضافة كبيئة اختبار، ولا نكرر Build أو Deployment بلا سبب. كل إجراء يجب أن يكون له هدف، وحدود أثر، ودليل نجاح واضح.

## قبل بدء كل جلسة

- شغّل \`node scripts/session-start.mjs\`، ثم اقرأ \`AGENTS.md\` و\`docs/SESSION_STATE.md\`.
- اقرأ هذا الدليل لتقدير أثر الموارد فقط، ولا تعتمد تواريخ أو حالات أرصدة قديمة.
- تحقق من SHA الحالي، والفرع، وملفات العمل غير المحفوظة، وأحدث نتائج CI الخاصة بالتغيير.
- افحص ما إذا كان أي إجراء سيطلق GitHub Actions أو Netlify Build أو Vercel Deployment أو Supabase operation.
- اقرأ تعريف Workflow أو Script قبل تشغيله؛ لا تفترض أنه اختبار محلي أو للقراءة فقط.

## أثناء التطوير

- اعمل على `main` وفق تعليمات المالك الحالية. لا تنشئ فروعًا أو PRs روتينية.
- لا تشغّل Build محليًا على الجهاز المحدود الذي سبق أن أظهر SIGILL.
- لا تشغّل الاختبارات الكاملة مع كل تعديل صغير؛ استخدم الاختبار المستهدف، ثم Quality Gate المعتمد عندما تكون بيئة CI مناسبة.
- لا تستخدم Vercel CLI أو `vercel dev` أو Preview أو Deploy Hook أو Sandbox كبديل للاختبار.
- لا تستخدم مشروع Supabase الأساسي لـ EAH كبيئة QA، حتى لو كان المشروع قبل الإطلاق. لا Seed أو Cleanup أو E2E أو RLS/pgTAP أو migrations عليه.
- أي اختبار يحتاج DB يتطلب مشروع QA مستقلًا ومصرحًا به، بمفاتيح وProject Ref مختلفة. عند عدم وجوده، سجّل الاختبار BLOCKED/UNVERIFIED.
- لا تطبع أو تقرأ قيم الأسرار. افحص أسماء المتغيرات وأهداف البيئات فقط.

## قبل اعتماد تغيير

- راجع التغيير كاملًا، بما في ذلك الاستدعاءات والعقود والخصوصية والأداء والمهاجرات والواجهات.
- اختبر حالات الخطأ والحدود والـauthorization، لا المسار السعيد فقط.
- فرّق بين PASS وFAIL وSKIPPED؛ الاختبار المتخطى ليس نجاحًا.
- سجّل كل اكتشاف جديد في `docs/ERROR_REGISTER.md` مع ID وأولوية ودليل وأثر وخطة تحقق.
- حدّث دليل الاستخدام أو المعمارية عندما يتغير السلوك.
- اجمع تغييرات المجال الواحد في دفعة مكتملة ومراجعة، بدل Patchwork متفرق.

## Commit وCI وموارد الاستضافة

- تغييرات التطبيق قد تشغّل GitHub CI وNetlify private Branch Deploy. راجع أثر الملفات وحالة الرصيد قبل دفع دفعة كود جديدة.
- تحديثات الوثائق فقط التي لا تغيّر `web/` أو ملفات البناء تستخدم `[skip ci] [skip netlify]` وفق تعليمات المستودع.
- لا تضع علامة التخطي على Commit يحتوي كود تطبيق أو تبعيات أو إعدادات بناء.
- لا تكرر Build إذا كان SHA والمصدر نفسهما والنتيجة موجودة.
- لا تعتبر قفل Vercel في المصدر إثباتًا لإعداد Dashboard؛ فعاليته الحية لم تثبت بعد.

## حواجز Vercel

- لا Preview أو Production أو Redeploy أو CLI Deploy أو Deploy Hook أو Sandbox كاختبار.
- لا ترفع `git.deploymentEnabled=false` أو `github.enabled=false` في `web/vercel.json`.
- قبل أي حدث Vercel بعد رفع الإيقاف، يجب التحقق يدويًا من Dashboard: Root Directory = `web/`، Git auto-deploy disabled، Deploy Hooks disabled، وحماية النشر.
- الموعد المتوقع 15 ديسمبر 2026 الساعة 00:00 بتوقيت القاهرة هو فحص حالة الحساب وUsage فقط، وليس إذنًا للنشر أو الترحيل.
- شروط Vercel Hobby تقصرها على الاستخدام الشخصي وغير التجاري حسب السياسة الحالية التي تمت مراجعتها. لا تعتمد عليها لاستضافة EAH تجاريًا دون تأكيد كتابي من Vercel أو خطة أخرى يوافق عليها المالك.
- لا ترقية أو شراء أو تغيير Billing أو Auto-recharge دون موافقة مالية صريحة من المالك.
- افصل بين Deployment-rate incident التاريخية وإيقاف Fluid Active CPU الحالي؛ لا يوجد دليل يثبت أن أحدهما سبب الآخر.

## حدود الموارد

| المورد | القاعدة |
|---|---|
| Vercel Deployments | لا تستخدم Preview أو Redeploy أو CLI أو Hooks للتجربة. تحقق من الحصة الحية قبل أي نشر مصرح به. |
| Vercel Function CPU | راقب Usage الفعلي. صيانة الطلبات العامة خطر محتمل، وليس سببًا مثبتًا لإيقاف الحساب. |
| Netlify Credits | راجع العداد الحالي؛ لقطة 0/300 المؤرخة 6 ديسمبر ليست رصيد اليوم. |
| GitHub Actions | CI يستهلك موارد GitHub Actions، وليس Vercel Deployment quota. تجنب التشغيل اليدوي غير الضروري. |
| Supabase | لا اختبارات كتابة على مشروع EAH الأساسي. |

رقم 100 Deployment/24h ورد في سجل حادثة تاريخية، وليس ضمانًا للحد الحالي أو إذنًا باستخدام الحصة حتى هذا الرقم.

## بوابات النقل

1. حسم توافق شروط الخطة مع التشغيل التجاري.
2. إنشاء/اعتماد Supabase QA مستقلة وعزل أسرار Preview/Development.
3. التحقق من Dashboard: Root Directory، Git Integration، Ignored Build Step، Deployment Protection، Environment Scopes وCron inventory.
4. حل تعارض 4.5 MB Function request body مع عقود الرفع الحالية.
5. اختيار تخزين متوافق مع سياسة استبدال Cloudinary عبر Storage Adapter محايد.
6. اختبار `middleware.ts` وCSP nonce وSupabase cookies وAuth/roles والرفع والتنزيل وPWA على QA مستقلة.
7. مراجعة خطة Rollback للكود والبيانات بصورة منفصلة.
8. موافقة المالك على النقل. Production وDNS والنشر العام لها موافقة منفصلة.

## سجل قرارات 13 ديسمبر 2026

- Netlify private Branch Deploy من `main` نجح في البناء والنشر؛ Browser/Runtime/Auth/DB QA ما زالت مفتوحة.
- Vercel Git lock لم يُختبر بعد إضافته؛ Root Directory وGit settings في Dashboard غير متحقق منها.
- Vercel Hobby التجاري وFunction body limit عائقان مستقلان قبل النقل.
- اختيار التخزين لم يُحسم؛ لا نضيف Cloudinary coupling جديدًا.
- اختبارات RLS/pgTAP متخطاة لعدم وجود QA DB مستقلة؛ لا تحتسب PASS.
