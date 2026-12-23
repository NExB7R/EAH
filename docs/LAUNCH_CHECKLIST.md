# Current release status — 23 December 2026

**NOT READY for the first real activity.**

- **Owner hosting direction — 23 December 2026:** use the existing Netlify `main` Branch Deploy as the temporary private code-preview target until Vercel has a commercially eligible Pro plan. This supersedes the earlier immediate Vercel Preview preference; Vercel remains on Hobby and its Git deployment locks stay enabled. The Vercel Preview attempt for `main` / `63e14b5` (`dpl_J2NPHp7iXMPSMPNETHB7xFXnWSgk`) remains a failed-closed historical attempt because its QA-only `SUPABASE_SERVICE_ROLE_KEY` was absent. The Netlify branch-build result for the latest source is **NOT VERIFIED** because the connected tools cannot inspect the Netlify dashboard; keep Production locked and do not promote/publish. No plan upgrade or paid spend is authorized.
- **23 December Preview scope recheck:** alongside the QA Supabase URL/publishable key/ref, Preview has Cloudinary, OpenRouter, Upstash and Turnstile integration records plus `NEXT_PUBLIC_APP_VERSION`; the integration variable names also appear in Production scope. Values were not decrypted or compared, so QA provenance is unverified and no shared-value leak is confirmed. `SUPABASE_SERVICE_ROLE_KEY` is Production-only and absent from Preview. Owner review of each provider/account/project and removal/retention decision is required before any separately authorized Preview.
- Production Supabase URL, publishable key, Service Role and canonical site URL remain Production-scoped. Preview has a separate QA URL/publishable key/allow-list, but no QA Service Role. The `eah-qa` project is ACTIVE_HEALTHY but currently has zero public application tables and zero recorded migrations. Do not add its Service Role key or rerun Preview until a private backup/restore and reproducible QA schema baseline are verified, RLS/pgTAP passes, and commercial hosting eligibility is resolved.
- Source enforces exact QA URL/ref/key, dynamic QA CSP/image/service-worker host, Preview-only Server Action origin, canonical URL, noindex and exact-host fixture display.
- **Latest order-creation boundary source checkpoint (22 December):** `09de07a5598f142d89c23afc35bb077eada4bdd4` plus the staged migration `20261222160000_restrict_order_requests_to_validated_server_writes.sql`. Quality Gate [51066942523](https://github.com/NExB7R/EAH/actions/runs/51066942523) **SUCCESS** (149/149 test files, 871/871 unit tests; TypeScript, ESLint, Prettier on changed files, Stylelint, Webpack, QA safety/DB-target guards, 27-file read-only SQL scan, 107-assertion catalog plan guard, production audit 0 vulnerabilities, Knip/jscpd). CodeQL [51066942432](https://github.com/NExB7R/EAH/actions/runs/51066942432), Invariants [51066942402](https://github.com/NExB7R/EAH/actions/runs/51066942402), Context Map [51066942439](https://github.com/NExB7R/EAH/actions/runs/51066942439) and secret scan [51066942417](https://github.com/NExB7R/EAH/actions/runs/51066942417) all passed. This is code/source verification only; the database companion was NOT RUN and RLS/pgTAP was SKIPPED because isolated QA still has no EAH schema. Production remains NO-GO until the staged migration is validated on a complete QA baseline and separately approved/applied.
- **Latest cross-role source checkpoint (22 December):** `b388c586ae4e3687a281c096c96cd61e2f26b387`. Quality Gate [50963219179](https://github.com/NExB7R/EAH/actions/runs/50963219179) **SUCCESS** — 149/149 test files, 871/871 unit tests; TypeScript, ESLint, changed-file Prettier, Stylelint, Webpack, QA/static SQL guards, Knip/jscpd and production npm audit (**0 vulnerabilities**). CodeQL [50963219127](https://github.com/NExB7R/EAH/actions/runs/50963219127), Invariants [50963219116](https://github.com/NExB7R/EAH/actions/runs/50963219116), Context Map [50963219119](https://github.com/NExB7R/EAH/actions/runs/50963219119), and Full Git History Secret Scan [50963219289](https://github.com/NExB7R/EAH/actions/runs/50963219289) **SUCCESS**. Public no-database Playwright [50963219183](https://github.com/NExB7R/EAH/actions/runs/50963219183) **SUCCESS — 24/24**, covering public routes, PWA, responsive overflow and touch navigation from 320px through desktop. This does not authenticate admin/seller/buyer roles or test the CTA against a real activity. Database security is **NOT RUN** and RLS/pgTAP is **SKIPPED** because isolated QA has no EAH schema. Full dependency audit still has two High dev-tree findings (`jsdom` / transitive `parse5`, major update required); repository-wide Prettier legacy debt remains in 440 files while changed-file formatting passed. No deploy or database changes.
- Production direct-read P1 remains open: 50 published QA/demo-prefixed businesses remain reachable through direct selected-column reads because `businesses_public_select` still includes `anon, authenticated`; corrective source migration is not applied.
- **Business-media integrity remains a pre-launch P2:** Production currently has zero media rows and no duplicate primary groups, but `business_media_one_published_primary_per_business` is absent. `authenticated` retains table INSERT/UPDATE/DELETE/MAINTAIN and all-eight-column INSERT/UPDATE grants; `anon` retains MAINTAIN without DML. RLS is enabled and only SELECT policies exist, so this is not a confirmed browser DML bypass. The server upload routes still lack database serialization for simultaneous first logo/cover inserts. A fail-closed fix is staged only in Draft PR #72; it is not on `main` or applied.
- **P1 — Public schema default ACLs:** `anon`/`authenticated` have `MAINTAIN` across 75/77 of 85 Production public tables and both roles have `TRUNCATE`/`TRIGGER` on eight tables. Future tables owned by `postgres` inherit these browser privileges; the `supabase_admin` default is broader still (all table privileges), though no current public table has that owner. All current tables have RLS and the current PostgREST table API does not expose `TRUNCATE`; no app-schema RPC path was identified, so this is not a confirmed remote exploit. Four catalog regression assertions are now present in the 111-plan suite and passed static CI, but have not run on QA. Correct current/default ACLs through an isolated-QA-reviewed least-privilege migration before launch. Authenticated still has direct INSERT/UPDATE on `chats/messages`; RPC hardening migrations remain source-only. **Order requests are also a live P1:** authenticated still has table-level INSERT on `public.order_requests` (no separate per-column INSERT grants were found) and the current policy does not enforce business eligibility; source now routes the Server Action through the server-only client and includes a trigger/grant-revocation migration, but the migration has not run on QA or Production. Ten reviewed source migrations are absent from the live Production migration ledger ending at `20261211110948`.
- QA schema is still empty; no private backup/restore or complete baseline is verified. Production database repair and QA/demo-data cleanup remain blocked pending independent recovery and approval.
- One Vercel Preview build was attempted and failed closed at the missing QA-only Service Role guard; it did not reach a READY deployment. Owner has since reselected the private Netlify `main` Branch Deploy as the temporary preview target; commits `4ca567b` and `5946186` were pushed to `main`, which is configured for normal branch builds, but the live Netlify result and current dashboard privacy/usage are **NOT VERIFIED**. No Vercel Production deployment/promotion, Production DB change, QA schema write, billing change, alias/domain assignment or DNS change occurred.
- Do not create first real business until QA backup, reproducible baseline, required migrations, RLS/pgTAP role tests and full admin create → optional owner link → image upload → publish → public search/detail QA journey pass.

The seasonal admin/homepage integration is also incomplete: admin links use `?season=`, the home route reads `campaignPreview`, only two of seven editions trigger the super-admin session check, and persisted `seasonal_edition_mode` is not read by the homepage. The required fix touches protected `web/app/page.tsx` and is awaiting explicit owner approval. See [seasonal integration record](SEASONAL_EDITION_2027.md) and [error register](ERROR_REGISTER.md).

See [Vercel Preview setup](operations/VERCEL_PREVIEW_SETUP_2026-12-16.md), [QA bootstrap report](operations/QA_PROJECT_BOOTSTRAP_2026-12-16.md), and [database migration ledger](DATABASE_MIGRATION_LEDGER.md).

---

# Hosting migration decision gates — 13 December 2026

## P1 blockers before Vercel use

- [ ] Resolve Vercel Hobby non-commercial restriction for EAH: obtain written Vercel confirmation or separately approved commercial-compatible plan/provider. No automatic upgrade/spend. Do not treat 15 Dec unpause as eligibility approval.
- [ ] Resolve Vercel Function 4.5 MB request-body incompatibility with the current 5–10 MB upload APIs. Design and test signed direct upload to the approved S3-compatible storage target or an explicitly accepted compressed-size contract; preserve order HMAC proof/authenticated media and ownership.
- [ ] Establish isolated non-production Supabase QA project and dedicated Preview credentials. Never use the primary EAH project or Production Service Role key in Preview.
- [ ] Verify Vercel dashboard Root Directory (`web/`), Git auto-deploy and Deploy Hooks are disabled, deployment protection, ignored build step, Cron inventory and environment scopes. Source-level locks have not been proven live.
- [ ] On isolated QA, test order/image/audio/comment/business uploads, auth/roles, Range playback, CSP/Supabase cookies, and browser manifest/Service Worker behavior.

## Hosting cost/policy comparison

- Vercel Hobby: personal/non-commercial only under current Vercel Terms/Fair Use; not an approved EAH commercial production plan without written confirmation.
- Netlify Free: officially allows commercial use within 300 monthly credits and has no automatic recharge; exhaustion may pause the site. Current credits must be inspected before public release.
- No provider plan upgrade, credit purchase, auto-recharge, DNS change or public launch without owner approval.

## Reviewed technical compatibility notes

- Request-body caps: business-image flows now pre-compress files over 3.75 MiB to WebP, with API file cap 4 MiB / multipart 4.25 MiB and CI pass (147 Vitest files / 838 tests); Vercel runtime upload remains untested. Order attachments 5 MiB, comment images up to 5 MiB and AI transcription/voice up to 10 MiB still exceed or can exceed the 4.5 MB Vercel Function request cap. Avatar 3 MiB is likely below. Verify authenticated streaming response playback separately.
- The 20 MiB Beta requires 4 GB Performance memory and cannot be treated as a Hobby workaround (Hobby max 2 GB).
- Keep `middleware.ts` until a tested Next.js 16 Proxy migration preserves Edge-dependent CSP/Supabase behavior and Netlify compatibility.
- `web/.env.example` has a stale Netlify URL placeholder. Correct in a future app-source commit, not this docs-only commit.

---

---

# EAH — قائمة اعتماد الإطلاق

**آخر مراجعة:** 2026-12-13  
**الحالة:** `NOT READY — P0 BLOCKERS OPEN`  
**خطة التنفيذ التفصيلية:** [LAUNCH_PLAN.md](./LAUNCH_PLAN.md)

> هذه القائمة لا تعتبر الميزة مكتملة لمجرد وجود صفحة أو migration. كل علامة إكمال تحتاج SHA ونتيجة اختبار أو لقطة/سجل موثق في `PROGRESS.md` و`ERROR_REGISTER.md`.

**آخر SHA كودي اجتاز بوابات GitHub:** `63b5ca50908bfcc8aaa6aeddb4586b0d726dd526` — Quality Gate [49039658651](https://github.com/NExB7R/EAH/actions/runs/49039658651)، Public UI Smoke بلا قاعدة بيانات [49039658636](https://github.com/NExB7R/EAH/actions/runs/49039658636)، CodeQL [49039658644](https://github.com/NExB7R/EAH/actions/runs/49039658644)، Invariants [49039658659](https://github.com/NExB7R/EAH/actions/runs/49039658659)، Context Map [49039658614](https://github.com/NExB7R/EAH/actions/runs/49039658614) كلها `success`. RLS/pgTAP لم تنفذ لعدم وجود قاعدة QA مستقلة؛ `SKIPPED` ليست PASS. هذا فحص للكود على ذلك SHA، وليس إثباتًا لنجاح رحلات قاعدة البيانات أو المعاينة البصرية.

## موردون والمقاطعة — بوابة قبل الإطلاق

هذه القائمة تتبع الحالة الموثقة في [PALESTINE_POLICY.md](./PALESTINE_POLICY.md) و[PALESTINE_MIGRATION_PLAN.md](./PALESTINE_MIGRATION_PLAN.md). **لا تعتبر هذه البوابة إذنًا بحذف أي تكامل قائم أو تعطيله.** هدف خطة الهجرة هو توعية المطورين بما يمكن استبداله مستقبلًا، وبأي بديل، وبشروط القبول قبل اتخاذ قرار من المالك.

- [ ] مراجعة الموردين والعقود والمعالِجين الفرعيين ومواقع البيانات قبل الإطلاق أو أي تجديد/إنفاق جديد.
- [ ] **الإبقاء على تكاملات الذكاء الاصطناعي الحالية في الكود:** Groq وGemini وOpenRouter وCerebras. لا تحذف أو تعطل أي مزود أو مفتاح بناءً على قائمة الإطلاق وحدها. الجرد project-level بتاريخ 2026-12-05 وجد `OPENROUTER_API_KEY` في البيئات الثلاث، ولم يجد `OPENROUTER_MODEL` أو مفاتيح Gemini/Groq/Cerebras المباشرة؛ لا يشمل ذلك متغيرات الفريق أو الملفات المحلية. القيم السرية لم تُقرأ.
- [ ] قبل إعلان المساعد جاهزًا للإطلاق، اختبر على بيئة آمنة أي مسار مزود مفعل ومفتاحه متاح، وتحقق من استجابة المساعد والأدوات والـfallback والمهل. أي انتقال إلى مزود آخر أو نموذج ذاتي الاستضافة يحتاج قرارًا منفصلًا واختبارات قبول وموافقة المالك؛ لا تنفذ انتقالًا الآن من هذه القائمة.
- [ ] **عدم إزالة Google Maps أو Google Authenticator أو Chrome Web Push/FCM:** حقل `map_url` الاختياري وروابطه القديمة محفوظة، وOSM يعمل كمكمل؛ Google Authenticator مجرد تطبيق TOTP متوافق لا يستخدم Google API؛ وسلوك Web Push الحالي يقبل endpoints المتصفحات بما فيها Chrome/FCM. راجع خطة الهجرة لأي قرار مستقبلي، ولا تغيّر السلوك دون موافقة واختبار.
- [ ] ترحيل الصور والروابط من Cloudinary إلى بنية بديلة بعد تدقيق الملكية والمضيف والتخزين والرفع والتحويل والحذف والنسخ الاحتياطي؛ يستمر التكامل الحالي إلى أن ينجح الترحيل ويُعتمد، ولا تغلق الحساب أو تحذف الروابط القديمة قبل التحقق والتراجع.
- [ ] قرار المالك بشأن رخصة EAH؛ المستودع عام لكن لا توجد رخصة معلنة حاليًا. لا تنشر LICENSE أو تسمح بإعادة استخدام الكود قبل حسم حقوقك.
- [ ] قرار موثق بخصوص انتقال GitHub/Microsoft؛ لا تنقل المستودع أو CI قبل حسم الرخصة واختبار workflows والنسخ الاحتياطي والتراجع.
- [ ] اختبار تشغيل Next.js خارج Vercel وقرار استضافة موثق قبل تغيير أي نشر قائم. حالة Vercel الحالية يجب أن تُراجع منفصلة؛ لا تفترض أن فشل الحساب يعني أن المشروع نُشر.
- [ ] مراجعة Supabase وCloudflare وUpstash وGroq وCerebras وOpen-Meteo وOpenStreetMap/OSMF/Tile CDN والملكية والكيانات القانونية ومناطق البيانات والمعالجين الفرعيين.
- [ ] تحديثات آمنة للتبعيات الانتقالية بعد تحديد الآباء: cross-spawn (critical)، ws (high)، و@typescript-eslint/* وfast-uri وminimatch وvite (moderate). اختبر كل تحديث ولا تستخدم `npm audit fix` عشوائيًا.

- [ ] لا يجوز إعلان EAH «مقاطعة بالكامل» قبل إغلاق البنود الحرجة وتدقيق الفوترة والبيئات الفعلية.

## P0 — موانع الإطلاق

### 1. الكود وCI
- [x] Quality Gate ناجح على SHA `ad1808aa0646f325404994a7be9cc645e6aa66ea` (TypeScript, ESLint, Prettier changed files, Stylelint, Webpack Build, Vitest: 51 ملفات / 329 اختبارًا، production audit, Knip, jscpd) — [run 47513450859](https://github.com/NExB7R/EAH/actions/runs/47513450859).
- [x] CodeQL وInvariants وContext Map ناجحة على SHA نفسه — [CodeQL](https://github.com/NExB7R/EAH/actions/runs/47513450903)، [Invariants](https://github.com/NExB7R/EAH/actions/runs/47513450904)، [Context Map](https://github.com/NExB7R/EAH/actions/runs/47513450876).
- [x] لا توجد اختبارات متخطاة موصوفة على أنها ناجحة؛ RLS/pgTAP متخطية وموسومة `BLOCKED — INFRA` وليست `PASS`.
- [x] إصلاح موثوقية الخروج من الحساب على SHA `03eb6135f6c9dbcdf9b68652954dec8ddf97e088` مع اختبارات API والواجهة؛ ينتظر تحقق Runtime/visual على معاينة خاصة.
- [ ] إصلاح ترتيب اختبار التصنيفات العربية في commit `092d8b6` أعقبه Quality Gate ناجح. حتى ظهور التشغيل، يظل `FIXED — VERIFY`.

### 2. قاعدة البيانات والأمان
- [ ] بيئة QA منفصلة عن قاعدة EAH المتصلة. لا تستخدم الإنتاج للاختبار أو seed أو cleanup.
- [ ] migrations الأمنية تُراجع وتُطبق على QA فقط، ثم pgTAP/RLS ينجح تحت anon وauthenticated وservice_role.
- [ ] إغلاق مراجعة SECURITY DEFINER و`search_path` وEXECUTE grants، خصوصًا `can_interact(uuid)` و`expire_standings()` و`check_trigger_status(text,text)`.
- [ ] مراجعة Auth leaked-password protection وrate limits وخصوصية الهاتف/واتساب.
- [ ] جرد الأسرار التاريخية وتدوير المتأثر منها، دون إعادة كتابة تاريخ Git تلقائيًا.
- [ ] backup واستعادة تجريبية موثقان قبل أي نشر عام.

### 3. رحلة إضافة النشاط ونشره
- [ ] الأدمن ينشئ نشاطًا بلا مالك.
- [ ] الأدمن يربط مستخدمًا موجودًا كمالك اختياري وحيد دون طلب رقم هاتفه الشخصي.
- [ ] رفع الصور والشعار والغلاف والتحقق من الحفظ والفشل.
- [ ] المسودة لا تظهر للزائر؛ النشر المعتمد يظهر في البحث والتصنيفات والصفحة العامة.
- [ ] التصنيف المخصص يظهر في سلايدر الهيرو فقط بعد اعتماده ووجود نشاط منشور مؤهل.
- [ ] طلب تسجيل البايع ينشئ فرعًا رئيسيًا نشطًا، ويحفظ `business_locations` فقط عند إرسال زوج إحداثيات كامل، ويتراجع عن السجلات التابعة عند فشل خطوة مطلوبة.
- [ ] اختبار الدورة كاملة على QA: إنشاء الأدمن أو تقديم البايع ← فرع/موقع أساسي ← ربط اختياري ← صور ← نشر ← بحث ← صفحة عامة، مع اختبار rollback وفشل كل خطوة.

### 4. رحلتا البايع والمشتري
- [ ] البايع لا يصل إلا إلى النشاط المرتبط بحسابه وبالصلاحيات الصحيحة.
- [ ] المشتري يستكشف ويبحث ويفلتر ويفتح التفاصيل ويتواصل عبر المسارات المصرح بها.
- [ ] الزائر/المشتري/البايع المالك/البايع غير المالك/الحساب المقيد تم اختبارهم.
- [ ] لا أرقام خاصة أو معلومات حسابات أو مسودات في HTML/JSON-LD/cache العام.

### 5. الاستضافة والنقل من Netlify إلى Vercel

> **قرار المالك:** لا Production أو رابط عام أو DNS أو promotion على أي مزود دون طلب صريح منفصل. موعد عودة Vercel المتوقع **15 ديسمبر 2026 الساعة 00:00 بتوقيت القاهرة** هو فحص Usage والحالة فقط، وليس إذن Preview أو Deploy أو Migration.

**Netlify — الحالة الموثقة حتى 13 ديسمبر**
- [x] سجل المالك يؤكد Branch Deploy خاصًا من `main`، Build ID `6b1dbd9292c0f358d66a3b11` وDeploy ID `6b1dbd9292c0f358d66a3b13`، وNext.js build نجح. الـSHA الدقيق غير موجود في السجل.
- [x] إعداد المستودع `netlify.toml` يحدد `web/` ويوقف سياقي `production` و`deploy-preview`.
- [x] إعدادات المالك المؤكدة: `netlify-prod-lock` كفرع Production الخامل، `main` كفرع QA، الموقع Private/only-you، وPR previews متوقفة.
- [ ] تحقق بصري/تشغيلي من المتصفح: manifest، Service Worker، الاستجابة والتحميل، تسجيل الدخول، صلاحيات الأدوار والرفع. Build success لا يغلق هذه الاختبارات.
- [ ] إعادة قراءة Netlify Usage/Activity قبل أي Build آخر؛ لا تكرر Builds لمجرد فحص ملفات لا تغيّر التطبيق.

**Vercel — الحالة الموثقة حتى 13 ديسمبر**
- [x] `web/vercel.json` يعلن `git.deploymentEnabled=false` و`github.enabled=false` في المصدر.
- [ ] **مانع تحقق P1:** آخر Vercel Deployment بتاريخ 14 نوفمبر يسبق Commit القفلين في 5 ديسمبر؛ لذلك لم تُثبت فعاليتهما على مشروع Vercel. قبل أي push/event بعد رفع الإيقاف، تحقق من Dashboard أن Root Directory=`web/` وأن Git auto-deploy وDeploy Hooks معطلان. لا تنشئ Deployment تجريبيًا.
- [x] المشروع `eah` على Hobby، وواجهة API أعادت `live=false`. أحدث Deployment مسترجع Production READY بتاريخ 14 نوفمبر 2026؛ لا يوجد Deployment أحدث في السجل الذي تمت مراجعته.
- [x] توثيق حادثة Deployment quota التاريخية منفصلًا عن إيقاف Fluid Active CPU الحالي.
- [ ] بعد 15 ديسمبر 00:00: أعد قراءة حالة الإيقاف وكل عدادات Usage/limits؛ لا تنشئ Deployment.
- [ ] راجع Dashboard يدويًا: Root Directory = `web/`، Node/build/install settings، Ignored Build Step، Deployment Protection، Cron configuration.
- [ ] عالج مانع الأسرار: جرد 13 ديسمبر أظهر أن `SUPABASE_SERVICE_ROLE_KEY` يستهدف Production وPreview وDevelopment. لا Preview قبل مشروع Supabase QA مستقل ومفتاح QA منفصل. لم تُقرأ أي قيمة سرية.
- [ ] راجع قيمة/نطاق `NEXT_PUBLIC_SITE_URL` بسرية؛ التطبيق يعطيها أولوية على متغيرات Vercel النظامية.
- [ ] قرار واعتماد سلوك QA fixtures: السماح الحالي للمشتري/البايع مربوط بمضيف Netlify الخاص؛ يظل مغلقًا على Vercel إلى أن تتوفر قاعدة QA معزولة.
- [ ] أثبت حماية عدد Deployments وFunction Active CPU من بيانات Usage الفعلية، لا من الافتراضات. لا CLI deploy أو Preview أو redeploy أو Deploy Hook للاختبار.
- [ ] اختبر middleware/nonce CSP، Supabase cookie refresh، manifest وService Worker في معاينة خاصة بعد حل العزل وموافقة المالك.

**المتبقي قبل النقل**
- [ ] قاعدة QA مستقلة معزولة، واختبارات RLS/pgTAP/الأدوار تحت anon وauthenticated وservice_role.
- [ ] تحقق من المتغيرات اللازمة لكل Runtime دون نسخ Production secrets.
- [ ] خطة rollback للكود وخطة مستقلة لاستعادة قاعدة البيانات.
- [ ] لا تغيير DNS أو alias أو custom domain أو Promotion أو Production حتى يطلب المالك ذلك صراحة.

## P1 — جودة تجربة الإطلاق

- [ ] صور فعلية عند 320 / 360 / 390 / 414 / 768 / 1280px للرئيسية والاستكشاف والتفاصيل والإضافة ولوحات الأدوار.
- [ ] لا يوجد scroll أفقي أو قص أو تداخل؛ عناصر اللمس واضحة ومناسبة.
- [ ] RTL، لوحة المفاتيح، focus، reduced motion، وأسماء الوصول تم اختبارها.
- [ ] حالات التحميل والفراغ والخطأ والنجاح وفشل رفع الصور والشبكة واضحة.
- [ ] قياس LCP ≤ 2.5s، INP ≤ 200ms، CLS ≤ 0.1 وتوثيق ظروف القياس.
- [ ] SEO: metadata, canonical, sitemap, robots, JSON-LD, share previews.

## P2 — مؤجل بعد إثبات الاستخدام

- [ ] المدفوعات والباقات.
- [ ] دورة الحملات الإعلانية المتقدمة والتحصيل والتقارير.
- [ ] السماح لـEAH AI بتنفيذ تغييرات؛ يظل مساعدًا للبحث والقراءة حتى تصميم أدوات آمنة ومصرح بها ومؤرشفة.
- [ ] التوسع الجغرافي خارج شبين القناطر.

## تنبيهات بيانات لا تُحذف

- فحص القراءة فقط بتاريخ 2026-12-02 رصد 50 نشاطًا منشورًا ببادئة `qa-test-*` و10 عروض مرتبطة بها في قاعدة EAH الأساسية.
- هذه السجلات ليست بيانات سوق حقيقية، لكنها موجودة في قاعدة المشروع المتصلة. يجب أن تظل مخفية عن المسارات العامة ولا تُحذف تلقائيًا.
- ممنوع تشغيل `docs/seeds/cleanup.sql` أو أي seed/cleanup/migration على القاعدة المتصلة. أي تغيير بيانات يتطلب جردًا وبيئة معزولة ومراجعة وموافقة مستقلة.

## طريقة إغلاق البنود

لكل بند مغلق اكتب في `ERROR_REGISTER.md`:
- ID والأولوية والحالة.
- SHA المحدد وروابط Actions أو سجل الاختبار.
- خطوات الاختبار والنتيجة والبيئة.
- لقطة الشاشة للمراجعة البصرية عند الحاجة.

الحالات الصحيحة: `OPEN`, `IN PROGRESS`, `FIXED — VERIFY`, `VERIFIED`, `BLOCKED — INFRA`.  
لا تعتبر `SKIPPED` أو `NO RUN` أو وجود الكود دليل نجاح.
