# Current release status — 24 December 2026

**NOT READY for public marketing launch.** Production already contains existing records; preserve them and never treat them as disposable QA data.

- **Release model — owner-approved 24 December:** `develop` is the QA integration branch; `main` is the stable Preview-only source; `production-release` is the intended Production source/Branch. Features merge into `develop`; after QA acceptance a reviewed `develop → main` PR updates Preview. A separate owner-approved `main → production-release` PR updates Production source.
- **Vercel:** only intended host. Team `eah-74a0` remains Hobby; project is source-locked by `web/vercel.json`. No Preview is active. Intended Production Branch is `production-release`; `main` alone may auto-deploy to Preview after all gates pass. Production deployment is manual from an approved `production-release` SHA.
- **GitHub verification — 24 December:** The last code-bearing shared base on `main` and `production-release` was `f92a5b50b627660ef4036adff4fec152583530bc`. Docs-only PR #91 then advanced `main` via squash merge `961524a4124e9a5e0514325c2f4c8748d596728a`; it changed 12 documentation files only and did not promote application code or change `production-release`. `production-release` remains at `f92a5b50b627660ef4036adff4fec152583530bc`; `develop` is at `c51e33a0d238a84c6d6a219a4444278e3e458e7b`. The application/source checkpoint on develop (`fa071ac64996f6a27e3e12dbeff558b6b02a5f2d`) passed Quality Gate [51471687149](https://github.com/NExB7R/EAH/actions/runs/51471687149), CodeQL [51471687118](https://github.com/NExB7R/EAH/actions/runs/51471687118), Invariants [51471687249](https://github.com/NExB7R/EAH/actions/runs/51471687249) and Full Git History Secret Scan [51471687207](https://github.com/NExB7R/EAH/actions/runs/51471687207); PR #87 exact head passed Public UI Smoke. Docs-only PR #90 merged to develop and its Full Git History Secret Scan passed [51472715545](https://github.com/NExB7R/EAH/actions/runs/51472715545). Owner-confirmed Netlify detachment is reflected by no Netlify status/check on PR #91's merge commit; its earlier failed check is historical on the old head. Vercel returned zero deployments for the exact merge SHA. The post-merge Full Git History Secret Scan [51478438425](https://github.com/NExB7R/EAH/actions/runs/51478438425) was CANCELLED, not PASS. Database security companion remains NOT RUN and RLS/pgTAP remains SKIPPED because QA has no app schema.
- **Supabase QA:** `eah-qa` ref `qtuiklyvlboazwcgyvoz` is ACTIVE_HEALTHY but has zero public tables and zero migrations. The QA encrypted backup passed checksum verification; remote restore and canonical baseline remain NOT VERIFIED.
- **Supabase Production:** ref `npmpiivmdksdirrumbmt`, 104 migrations applied. Preserve existing rows and objects; no production test, fake account, cleanup or migration is authorized.
- **Release-note feature:** Draft PR #81 adds an authenticated Arabic updates page and user-approved PWA update prompt using a source-controlled QA/published catalogue. It is not merged into `develop` yet. The legacy Supabase `public.release_notes` table is not used; QA lacks the table and Production's authenticated SELECT privilege is missing.
- **PWA updates:** current service worker uses `skipWaiting: true`; it applies worker updates without a deliberate user prompt. A safe update-available prompt with user-controlled reload is a pending feature; do not treat current PWA update behavior as accepted.
- **Public marketing launch remains NO-GO.** Security/migration drift, QA recovery/bootstrap, RLS/pgTAP, hosting eligibility and complete create → publish → search/detail role testing remain open. Preserve all existing Production records. No database write, deployment, secret edit, billing or DNS change occurred.

The seasonal admin/homepage integration is also incomplete: admin links use `?season=`, the home route reads `campaignPreview`, only two of seven editions trigger the super-admin session check, and persisted `seasonal_edition_mode` is not read by the homepage. The required fix touches protected `web/app/page.tsx` and is awaiting explicit owner approval. See [seasonal integration record](SEASONAL_EDITION_2027.md) and [error register](ERROR_REGISTER.md).

See [read-only 24 December launch recheck](operations/READ_ONLY_LAUNCH_RECHECK_2026-12-24.md), [Vercel Preview setup](operations/VERCEL_PREVIEW_SETUP_2026-12-16.md), [QA bootstrap report](operations/QA_PROJECT_BOOTSTRAP_2026-12-16.md), and [database migration ledger](DATABASE_MIGRATION_LEDGER.md).

---

# Hosting and release gates — current model (24 December 2026)

- Vercel is the only intended host. The team remains Hobby; commercial eligibility is unresolved. No Preview or Production deployment is enabled.
- `develop` is QA integration; `main` is stable Preview-only source; `production-release` is Production source. Feature/bugfix PRs target `develop`; approved `develop → main` PRs update Preview; separate owner-approved `main → production-release` PRs update Production source. Production deployment remains manual from an exact approved `production-release` SHA.
- `web/vercel.json` keeps Git deployments globally disabled. Before Preview, set Dashboard Production Branch to `production-release`, verify Root Directory `web/`, SSO and environment scopes, and enable `main` only via the branch-specific deployment rule.
- Supabase QA `qtuiklyvlboazwcgyvoz` is active but has zero application tables and migrations. Restore and clean-install baseline are NOT VERIFIED; RLS/pgTAP is SKIPPED. No migration or test write may target Production.
- GitHub inventory on 24 December: `develop`, `main` and `production-release` are unprotected (`protected=false`) and repository Rulesets are empty. The owner must enable PR/review/required-check protections and disable force-push/deletion; require explicit owner approval for `production-release`. The connected tool can read but not write branch protections.
- Netlify has been detached by the owner from the EAH GitHub repository/site. PR #91's post-detachment merge commit shows no Netlify status/check; the historical failure on its earlier PR head is archived and does not represent a new deployment.
- Vercel Function request-body compatibility remains a separate technical blocker for order attachments (5 MiB), comment images (up to 5 MiB) and audio/AI requests (up to 10 MiB) against the documented 4.5 MB Function request limit. Review direct-upload architecture before release.
- Keep `middleware.ts` until a tested Next.js Proxy migration preserves CSP, Supabase session refresh and protected-route behavior.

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
- [ ] طلب تسجيل صاحب النشاط ينشئ فرعًا رئيسيًا نشطًا، ويحفظ `business_locations` فقط عند إرسال زوج إحداثيات كامل، ويتراجع عن السجلات التابعة عند فشل خطوة مطلوبة.
- [ ] اختبار الدورة كاملة على QA: إنشاء الأدمن أو تقديم صاحب النشاط ← فرع/موقع أساسي ← ربط اختياري ← صور ← نشر ← بحث ← صفحة عامة، مع اختبار rollback وفشل كل خطوة.

### 4. رحلتا صاحب النشاط والمستخدم
- [ ] صاحب النشاط لا يصل إلا إلى النشاط المرتبط بحسابه وبالصلاحيات الصحيحة.
- [ ] المستخدم يستكشف ويبحث ويفلتر ويفتح التفاصيل ويتواصل عبر المسارات المصرح بها.
- [ ] الزائر/المستخدم/صاحب النشاط المالك/صاحب النشاط غير المالك/الحساب المقيد تم اختبارهم.
- [ ] لا أرقام خاصة أو معلومات حسابات أو مسودات في HTML/JSON-LD/cache العام.

### 5. بيئة QA والإطلاق

- [ ] لا Preview لفرع `main` قبل خطة Vercel المسموح بها تجاريًا أو موافقة مكتوبة، واستعادة QA، وإثبات المخطط الأساسي، وإصلاح الصلاحيات الافتراضية، واكتمال RLS/pgTAP.
- [ ] Vercel Production Branch = `production-release`، وجذر المشروع `web/`، وSSO وحماية المعاينة مفعّلان.
- [ ] بعد إغلاق البوابات فقط، اسمح بفرع `main` وحده بالنشر Preview، مع إبقاء `develop` و`production-release` وكل الفروع الأخرى مستبعدة من النشر التلقائي.
- [ ] راجع أسرار Preview وتأكد أنها تخص QA فقط. لا تنسخ Production URL أو Service Role إلى Preview.
- [ ] اختبر الواجهة، رحلات الأدوار، الرفع، PWA وتنبيه التحديث على QA قبل اعتماد الإصدار.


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
