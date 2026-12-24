# Current release status — 24 December 2026

**NO-GO for public marketing launch.** The repository has strong source-level CI, but the isolated QA database, Production migration/security drift, commercial hosting eligibility, branch protection and runtime acceptance gates are still open. Preserve every existing Production row, account and Storage object.

## Verified Git and CI state

- `main`: `16c490a75eed93ee09743a6369a52dc2517c22c4`. PRs #91 and #101 were documentation-only. PR #101 records the owner's confirmation that Netlify was detached. Full Git History Secret Scan [51478815280](https://github.com/NExB7R/EAH/actions/runs/51478815280) passed on this exact SHA. No application code was promoted and no Vercel deployment exists for this update.
- `develop`: `8e6941dca920ed3d003751e2e2e2310bedbbfe23`. The PR #114 head tree passed Quality Gate [51481132699](https://github.com/NExB7R/EAH/actions/runs/51481132699), CodeQL [51481132654](https://github.com/NExB7R/EAH/actions/runs/51481132654), Invariants [51481132713](https://github.com/NExB7R/EAH/actions/runs/51481132713) and Full Git History Secret Scan [51481132705](https://github.com/NExB7R/EAH/actions/runs/51481132705). The merge SHA has CodeQL [51481597509](https://github.com/NExB7R/EAH/actions/runs/51481597509), Invariants [51481597514](https://github.com/NExB7R/EAH/actions/runs/51481597514) and Full Git History Secret Scan [51481597544](https://github.com/NExB7R/EAH/actions/runs/51481597544) passed; its Quality Gate [51481597466](https://github.com/NExB7R/EAH/actions/runs/51481597466) is still running. The database companion is **NOT RUN** and RLS/pgTAP is **SKIPPED**; this does not establish database security.
- `production-release`: `f92a5b50b627660ef4036adff4fec152583530bc`. No production-source promotion or deployment occurred.
- **QA ACL preflight:** [PR #114](https://github.com/NExB7R/EAH/pull/114) merged into `develop` as `8e6941dca920ed3d003751e2e2e2310bedbbfe23`. It adds fail-closed inspection of global/public table, sequence and function defaults, implicit PostgreSQL `PUBLIC EXECUTE`, and privileges inherited by browser roles. Codex code review reported no major issues. The PR-head Quality Gate, CodeQL, Invariants and Secret Scan all passed. The merge SHA's Quality Gate was still running at the last check; database tests remain NOT RUN/SKIPPED and the live QA database was not changed.
- No GitHub protections are active: `develop`, `main` and `production-release` all report `protected=false`; repository Rulesets are empty. Owner must enable PR/review/required-check protections, disallow force-push/deletion and require explicit approval on `production-release`.

## Hosting and data gates

- **Vercel is the only intended host.** Team `eah-74a0` remains Hobby, and commercial eligibility for EAH's planned ads/paid packages is unresolved. [Issue #93](https://github.com/NExB7R/EAH/issues/93) tracks written approval or a commercially eligible plan and Model Training preference verification. No billing, preference, environment, domain or deploy change has been made.
- Git deployments are globally locked by `web/vercel.json`. Intended routing: `main` is the sole Preview branch; `production-release` is the Production source; `develop` is not deployed. Actual Dashboard branch/root/environment settings still require read-back before any Preview.
- The owner confirmed Netlify was detached from the repository/site; [issue #92](https://github.com/NExB7R/EAH/issues/92) is closed. Do not reconnect it or treat it as a fallback.
- QA Supabase ref `qtuiklyvlboazwcgyvoz` is ACTIVE_HEALTHY but has zero EAH tables/migrations. The encrypted backup checksum is verified; a remote PostgreSQL 17 restore drill is NOT VERIFIED. The canonical schema/manifest remains `NOT_READY`; QA default ACLs are still unsafe and have not been changed. No DDL or migrations are authorized.
- Production Supabase ref `npmpiivmdksdirrumbmt` has 104 recorded migrations; 10 timestamped source migrations are absent from that ledger. Production contains existing data and must not be used for QA. No Production migration, row change, Auth/Storage operation or cleanup is authorized.
- The 20 MiB Vercel Function request-body beta is not a Hobby workaround: current docs require Pro/Enterprise, Fluid Compute and Performance (4 GB) memory, and Routing Middleware receives no body when enabled. Edge functions remain at 4.5 MB. EAH order attachments (5 MiB), comment images (up to 5 MiB) and transcription/voice (up to 10 MiB) need a tested provider-neutral signed direct-upload design. See [Vercel limits](https://vercel.com/docs/functions/limitations).
- A Preview-only QA Service Role credential and third-party Preview credential provenance remain unverified. Never copy Production credentials into Preview.

## Product/runtime acceptance still open

- Complete create → publish → search → detail journeys for admin, seller and buyer have not been verified against the isolated QA database.
- CSP, Supabase session refresh, role separation, PWA manifest/service worker, media delivery, authenticated order attachments and actual Vercel runtime behavior require private Preview/browser QA after infrastructure gates close.
- The seasonal admin/home integration still has query-parameter and persisted-mode gaps; the protected homepage fix remains separately reviewed work before the Ramadan/Eid campaign.
- Signed-in Updates and user-approved PWA refresh remain draft in [PR #115](https://github.com/NExB7R/EAH/pull/115) (with older duplicate PR #111). They are not merged or accepted for release. Closed PR #81 is historical.
- Keep `middleware.ts` until a tested Next.js Proxy migration proves CSP, Supabase cookie refresh and protected-route behavior.

**Release rule:** Do not promote `develop → main`, promote `main → production-release`, enable Vercel deployments, deploy Production, or write any SQL until the relevant QA, hosting and owner-approval gates are independently satisfied. A green source CI run does not replace database or runtime validation.

See [read-only launch recheck](operations/READ_ONLY_LAUNCH_RECHECK_2026-12-24.md), [Vercel Preview setup](operations/VERCEL_PREVIEW_SETUP_2026-12-16.md), [QA bootstrap report](operations/QA_PROJECT_BOOTSTRAP_2026-12-16.md), [database migration ledger](DATABASE_MIGRATION_LEDGER.md), and [release process](RELEASE_PROCESS.md).

---


# سجل اعتماد الإطلاق التاريخي — 13 ديسمبر 2026

> هذه لقطة أرشيفية بتاريخ 13 ديسمبر 2026. الحالة التشغيلية الحالية والبوابات المفتوحة موضحة في القسم المحدّث أعلى الملف؛ لا تستخدم هذا السجل التاريخي بدلًا منه.

**آخر مراجعة تاريخية:** 2026-12-13  
**الحالة وقتها:** `NOT READY — P0 BLOCKERS OPEN`  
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
