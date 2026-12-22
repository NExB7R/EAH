# EAH — Resource Budget & Incident Policy

**آخر مراجعة:** 22 ديسمبر 2026  
**قاعدة الإنفاق:** لا ترقية، أو شراء رصيد، أو Auto-recharge، أو مورد مدفوع، أو نشر Production دون طلب صريح من المالك.

## 1. حدود الاستضافة الحالية

| المورد | الوضع المعتمد | الاستهلاك والقيود | إجراء EAH |
|---|---|---|---|
| **Netlify Free** | استضافة مؤقتة خاصة لفرع `main` فقط؛ لا Production ولا Deploy Preview | 300 credit شهريًا كحد أقصى. Branch Deploys وDeploy Previews: صفر رصيد نشر، لكن compute = 10 credits لكل GB-hour، وbandwidth = 20 credits لكل GB، وweb requests = 2 credits لكل 10,000 طلب. عند نفاد الرصيد تتوقف المشاريع على الفريق؛ الخطة المجانية لا تسمح بتجاوز الحد برسوم إضافية. | مراقبة الرصيد والاستهلاك قبل كل دفعة اختبار. أوقف الاختبار قبل الاقتراب من الحد. لا تشترِ رصيدًا ولا ترقي الخطة. اجعل المشروع Private. |
| **Vercel Hobby** | احتياطي قائم؛ Git deployments معطلة لكل الفروع، وGitHub Deploy Hooks مقفولة في `web/vercel.json` | حد Fluid Active CPU المضمن 4 ساعات؛ حتى 100 تعريف Cron لكل مشروع، على أن يكون كل Cron على Hobby مرة يوميًا كحد أقصى. قد تتغير حدود الخطة؛ افحص Usage/Billing الفعلي. | لا Auto Deploy ولا Preview ولا Production تلقائي. أي نشر يدوي يحتاج طلبًا صريحًا. موعد إعادة التحقق 15 ديسمبر 2026 الساعة 00:00 بتوقيت القاهرة فقط. |
| **GitHub Actions** | فحوص الجودة على المستودع | الحصص والحدود تتغير حسب نوع الحساب والاستخدام؛ لا تستخدم أرقامًا محفوظة قديمة كضمان. | أبقِ concurrency وpaths filters، وقلل إعادة التشغيل غير الضرورية. راجع Usage قبل إضافة workflows مكلفة. |
| **Supabase** | مشروع EAH الحالي مستمر دون نقل | الحصص والفوترة تعتمد على الخطة الحالية؛ لا تفترض أن الاستضافة الجديدة تنقل أو تعزل قاعدة البيانات. | لا migrations أو Seed/Cleanup أو تغيير RLS ضمن مهمة الاستضافة. |
| **Cloudinary / AI providers** | التكاملات الحالية محفوظة | لكل مورد ميزانية وحدود مستقلة عن Netlify وVercel. | لا تغيّر المفاتيح أو المزودين، ولا تستخدم خدمات Netlify AI/Database/Blobs أو خدمات مدفوعة جديدة دون قرار منفصل. |

## 2. قواعد منع النشر والإنفاق

- **ممنوع Production افتراضيًا على كل مزود.** لا نشر عام أو promotion أو alias أو custom domain أو DNS إلا بطلب صريح من المالك.
- Vercel Git auto-deploy معطل لجميع الفروع عبر `web/vercel.json`. لا تحذف هذا الحاجز ولا تعِد تفعيله.
- Netlify يستخدم `netlify.toml`: `production` و`deploy-preview` contexts يتم تخطيهما، والهدف branch deploy خاص لفرع `main` فقط بعد إعداد الحساب يدويًا.
- Branch deploy مجاني من ناحية deploy credits فقط؛ الوظائف الديناميكية ونقل البيانات والطلبات تظل تستهلك رصيدًا.
- عند وصول Netlify إلى 70% من الحد الشهري، خفّض الاختبارات إلى الحد الأدنى؛ عند 85% أوقف كل الاختبارات الحية حتى دورة الرصيد التالية. هذه حدود تشغيلية داخلية وليست حدودًا من Netlify.
- لا تستخدم Auto-recharge أو Free-to-Paid upgrade أو شراء credits. لا تضف مزودًا أو إضافة مدفوعة.
- حافظ على Netlify project Private، ولا تضف دومينًا أو DNS. لا تعتبر Preview بيئة إنتاج أو دليل جاهزية إطلاق.
- إعدادات Cron السبعة في `web/vercel.json` تخص Vercel فقط. لا تفترض أنها تعمل في Netlify branch deploy، ولا تنشئ Scheduler بديلًا أثناء الوضع المؤقت.
- لا تضع secrets في Git أو المستندات أو المحادثات. متغيرات Netlify تُضاف من الواجهة فقط، وبأقل مجموعة مطلوبة وفي branch-deploy context وحده.

## 3. سجل الحوادث (Incident Log)

| التاريخ | المنصة | الحادثة | التكلفة / الأثر | الإجراء |
|---|---|---|---|---|
| 2026-11-06 | GitHub Actions | Billing failed: "recent account payments failed" | تشغيلان فاشلان | مراجعة نوع المستودع وحصص CI؛ لا تغيّر الخصوصية أو الفوترة دون قرار المالك. |
| 2026-10-XX | Git History | VERCEL_OIDC_TOKEN in history | خطر أمني تاريخي | SEC-02b: تنظيف التاريخ سابقًا بـfilter-repo؛ لا تعِد كتابة التاريخ الآن. |
| 2026-12-05 | Vercel | المالك طلب تعطيل النشر التلقائي وعدم إنشاء Production بعد العودة | تجنب استهلاك الحصص ونشر غير مصرح | `git.deploymentEnabled=false` في `web/vercel.json`; لم يُنشأ Deployment جديد في فحص ما بعد التغيير. |
| 2026-12-05 | Netlify | تجهيز استضافة مؤقتة خاصة | إعداد فقط؛ لا موقع متصل أو Deployment بعد | `netlify.toml` يحدد `web` ويمنع production/deploy-preview contexts. انتظار ربط المالك للحساب واختبار branch deploy. |
| 2026-12-13 | Vercel | Preflight read-only inventory | No deployment/CPU quota consumed by this review; identified Preview secret-scope and request-triggered housekeeping risks | Keep Git deployment locks; isolate Preview credentials; no test deployment until explicit approval. |
| 2026-12-22 | Vercel | One owner-requested manual Preview for `main` / `63e14b5` failed in 19s at the QA-only Service Role fail-closed check (`dpl_J2NPHp7iXMPSMPNETHB7xFXnWSgk`) | One build attempt; exact CPU charge not independently measured; no Production deployment or secret/database change | Record failure; stop further builds until Hobby eligibility, QA backup/schema/RLS gates, and QA-only secret setup are resolved. |

## 4. نقطة مراجعة العودة إلى Vercel

- **التاريخ:** 15 ديسمبر 2026 — الساعة 00:00 بتوقيت القاهرة، حسب تأكيد المالك.
- **المطلوب:** إعادة قراءة حالة الحساب والـUsage وسبب الإيقاف وقيود Hobby، ثم تقرير هل أصبح النقل ممكنًا تقنيًا.
- **الممنوع:** لا تنفذ عودة أو Preview أو Production أو DNS أو تغيير إعدادات في الموعد تلقائيًا. يلزم طلب صريح منفصل من المالك.


## 5. مراجعة Vercel التشغيلية — 13 ديسمبر 2026

- **حالة الحساب حسب لقطة المالك:** Vercel Hobby متوقف منذ 15 نوفمبر 2026 بسبب Fluid Active CPU fair-use، وموعد رفع الإيقاف الظاهر 15 ديسمبر 2026 الساعة 00:00 بتوقيت القاهرة. لا نعرف من اللقطة وحدها أي مسار تطبيق تسبب في الاستهلاك؛ لا تُسجل السبب الجذري على أنه معروف.
- **حدود الخطة المرجعية وقت المراجعة:** 4 CPU-hours لـHobby، وما يصل إلى 100 Cron definition لكل مشروع؛ لكن كل Cron على Hobby يجب ألا يكون أكثر تكرارًا من مرة يوميًا. راجع صفحة Usage/limits الفعلية عند العودة؛ لا تعتمد على أرقام محفوظة إذا تغيّرت الخطة أو السياسة.
- **Cron inventory:** يوجد 7 تعريفات في `web/vercel.json`. كلها جداول يومية. مسار `/api/cron/review-reminder` له ثلاثة تعريفات مستقلة يومية عند 10:00 و15:00 و20:00 UTC. هذا ليس تعبير Cron واحدًا أسرع من مرة يوميًا؛ لا نعتبره خطأ مؤكدًا ولا نحذفه دون تحليل السلوك.
- **Preview secret scope:** جرد Vercel للقراءة فقط أعاد 35 سجل متغيرات. سجل `SUPABASE_SERVICE_ROLE_KEY` يستهدف Production وPreview وDevelopment. لم تُقرأ أو تُفك أي قيمة سرية؛ لا نستنتج من الجرد أن القيمة صالحة أو مكشوفة. قبل أي Preview يجب التحقق من القيمة/النطاق عبر لوحة آمنة، ومنع استخدام مفتاح قاعدة EAH الأساسية في Preview/Development، وتجهيز عزل معتمد. لا يوجد حاليًا مشروع Supabase QA مستقل متحقق منه.
- **استعمال CPU محتمل:** صفحات الطلبات في حساب المشتري والبايع ولوحة الأدمن تستدعي عمليات صيانة شاملة متعددة الأنشطة عبر Service Role. هذا قد يزيد Function Active CPU مع تكرار الزيارات، لكنه **ليس سببًا مثبتًا** لإيقاف نوفمبر. لا تحذف الاستدعاءات قبل بديل يحافظ على توقيت تسليم الطلب والتنبيه مع اختبارات idempotency والتزامن على QA معزولة.
- **إجراء الوقاية:** لا Vercel Build/Preview/Production، ولا إعادة تشغيل workflow يدوي، ولا اختبار حي إضافي قبل موافقة منفصلة. استخدم فحوص المصدر وCI القائم فقط، وسجل أي محاولة فاشلة أو تخطي أو إلغاء مع سببها.

- **Deployment-rate history (separate from CPU):** project records document a Hobby deployment-rate block after a burst of roughly 100 branch-preview pushes plus roughly 20 pushes to `main` in October, and a later HTTP 402 `api-deployments-free-per-day` response to a Preview request on 3 November 2026. Treat the 100/rolling-24h figure recorded in the historical playbook as a historical operational threshold, not a promise of the current plan. Recheck current team-level limits after unpause. Do not create Preview/redeploy/CLI/deploy-hook requests as tests; batch changes and require explicit approval for the one needed deployment.

- **GitHub workflow:** أُصلح commit التوثيق الآلي في `.github/workflows/context-map.yml` ليضيف `[skip netlify]` إلى `[skip ci]`، منعًا لمحاولة Netlify على تحديث توثيقي فقط. التغيير على commit `ece4c0afa509ca48d0918916495083400a23c8ad`; لم يُشغّل Build أو Deploy بسببه.

## 6. Vercel guard and automation verification — 2026-12-13

- Repository guard timing: git.deploymentEnabled=false was added to web/vercel.json on 2026-12-05 19:55 UTC; github.enabled=false was added at 20:00 UTC. The latest observed Vercel deployment is 2026-11-14 22:02 UTC from SHA 62e152d3a1d834416a4a307a279a9403298fb18f. No deployment after the guard was observed, so live effectiveness is not established.
- Dashboard uncertainty: project read-only API did not return Root Directory or current Git auto-deploy UI state. Expected Root Directory is web/; verify it and the Git settings manually before any push/event after the pause. Do not create a test deployment.
- Current main vs last deployed Cron: web/vercel.json was most recently modified on 5 December, including the new daily /api/cron/admin-health definition. That definition is present in current main but is not present in the 14 November deployment. Current repo has 7 daily definitions; the current live Deployment's exact active Cron inventory was not retrievable. Review the Cron list in dashboard before first approved Production deployment; do not infer which jobs are active now.
- GitHub automation: Dependabot checks weekly on Monday 03:00 UTC and can open grouped dependency PRs (up to five); CodeQL runs weekly Monday 06:00 UTC. E2E, encrypted prelaunch backup and dependency-remediation workflows are workflow_dispatch only. Dependency remediation pushes a branch and opens a PR; it does not auto-merge. E2E validates a dedicated non-production Supabase project reference and refuses the primary EAH project. Backup requires exact manual confirmation and exports encrypted data read-only. No manual workflow was run during this review.
- Repository control: the GitHub API reports main as unprotected; there are currently no open pull requests. This is recorded as a governance fact, not a request to enable rulesets; do not change branch protection without owner approval because the current workflow intentionally works directly on main.
- These GitHub schedule events use GitHub Actions, not Vercel deployment quota. Netlify private branch preview is configured for main only; Dependabot PRs should not generate Netlify PR previews under the owner-confirmed setting. Dashboard state must still be checked before relying on this.

## 7. Commercial eligibility and upload-size gates — 2026-12-13

- **Vercel Hobby policy gate:** current Vercel Terms/Fair Use restrict Hobby to personal/non-commercial use. EAH's intended ads/paid packages make Hobby an unapproved public/commercial target until written confirmation from Vercel. Account unpause does not override this. No automatic upgrade or spending.
- **Netlify Free alternative:** official Netlify pricing/FAQ states commercial use is allowed within 300 credits/month, with no auto-recharge; usage exhaustion can pause service. This is a policy fit, not proof that present credits are sufficient. Read live Usage before release.
- **Vercel Function payload limit:** 4.5 MB request/response body by default. Current app routes allow order uploads up to 5 MiB plus 256 KiB; comments up to 5 MiB/5.2 MiB request; merchant/admin business images 5 MiB plus 512 KiB; transcription audio 10 MiB/11 MiB request. Vercel can reject above-limit requests with 413 before application-level validation.
- **20 MiB Beta rejected as Hobby workaround:** documented as requiring 4 GB Performance memory; Hobby is capped at 2 GB. Do not attempt to enable it, upgrade plan or change memory automatically.
- **Potential fix path:** signed direct upload to an owner-approved S3-compatible object-storage provider with server-side signature and response verification, preserving existing order HMAC proof and authenticated media security; or deliberate client-side compression plus a lower size contract. Both need isolated QA; no source change or upload test yet.
- **Response playback:** order attachment proxy is streaming and Range-aware, but >4.5 MB behavior under Vercel needs a real authorized isolated QA test; do not assume it passes/fails solely from request cap.
- **Next.js 16:** `middleware.ts` remains Edge-based and no `proxy.ts` exists. Migration is not a rename-only operation; preserve Netlify compatibility and verify CSP/Supabase cookie behavior first.
- Official sources: Vercel Terms/Fair Use https://vercel.com/legal/terms and https://vercel.com/docs/limits/fair-use-guidelines; Vercel Function limits https://vercel.com/docs/functions/limitations; Netlify commercial use https://answers.netlify.com/t/can-i-use-netlifys-free-plan-for-commercial-projects/ and plan credits https://www.netlify.com/pricing/.

## Provider policy and cost evidence

- Vercel Terms of Service: https://vercel.com/legal/terms ; Fair Use Guidelines: https://vercel.com/docs/limits/fair-use-guidelines (Hobby is personal/non-commercial).
- Netlify Free plan: https://www.netlify.com/pricing/ ; official commercial-use FAQ: https://answers.netlify.com/t/can-i-use-netlifys-free-plan-for-commercial-projects/ (300 credits/month, no auto-recharge, service may pause at limit).
- Vercel Function limits: https://vercel.com/docs/functions/limitations (4.5 MB request and response body default; larger request beta requires 4 GB Performance memory).

## 8. Vercel return recheck — 15 December 2026

- Read-only Vercel state confirms the linked team remains Hobby. The latest deployment returned by the API is READY from 14 November 2026 on SHA `62e152d3a1d834416a4a307a279a9403298fb18f`; current main is newer. The API did not expose a reliable current pause flag. No deploy/Preview or project setting was changed.
- Hobby remains personal/non-commercial only. EAH's intended ads/paid packages mean the linked plan is not a commercial Production go-ahead. No upgrade, trial, billing change or credit purchase.
- Current source request bodies exceed Vercel's 4.5 MB default on order, comment, business-image and transcription routes. The 20 MiB public beta requires 4 GB Performance memory and Node runtime; Hobby is capped at 2 GB and Edge remains at 4.5 MB. The private order-attachment route is streaming/Range-aware but 5 MiB response playback must be verified under Vercel.
- Vercel env metadata: 35 records / 20 names; no values decrypted. `SUPABASE_SERVICE_ROLE_KEY` is targeted to Production, Preview and Development, but values were not compared. No independent QA Supabase is verified; Preview/Development stay blocked.
- Seven current Cron definitions are daily and fit the 100/project count and Hobby once-per-day frequency. They do not replace the current page-triggered order housekeeping. That housekeeping and the non-atomic reminder send/mark sequence need a scheduler with sufficient cadence and a database-side idempotency/claim design, validated on isolated QA.
- Dashboard Root Directory, Ignore Build Step, Git auto-deploy and Deploy Hook state remain unverified by the read-only project API. Keep the repository deployment lock and don't create a deployment just to check the dashboard.
- Full review: `docs/operations/VERCEL_MIGRATION_READINESS_2026-12-15.md`.
