# Current release status — 24 December 2026 (Cairo)

**PUBLIC MARKETING LAUNCH: NO-GO.** Production is already used with real-user data. This checklist never authorizes cleanup, migrations, database writes, deployment, or deletion of existing records.

## Verified branch state

- `develop`: `0d674c9ffdd31a29c5deecad903af92059d0a1af` (QA integration; includes documentation-only PR #157 after the SQL quoting correction on `efd32b1`). Local checkout last reported by the owner is still `efd32b1`.
- `main`: `edd5a4f6f1356fb5b7703dcd1f3ec8ca7bd6f92e` (stable Preview source only).
- `production-release`: `f92a5b50b627660ef4036adff4fec152583530bc` (intended Production source).
- All three branches are unprotected; GitHub Rulesets inventory is empty. See [issue #102](https://github.com/NExB7R/EAH/issues/102).
- `develop` is 39 commits ahead / 3 behind `main`; `main` is 3 commits ahead / 0 behind `production-release`. No automatic branch promotion. Latest `develop` push Quality Gate, CodeQL, Invariants and Full Git History Secret Scan all passed.

## Merged source work

- PR #153 — merged documentation-only reconciliation, including current P0 Production public-read policy evidence and the narrow private Hobby Preview exception.
- PR #147 — backup workflow pre-check/cleanup path fixed; workflow not dispatched.
- PR #148 — responsive transformations restricted to public Cloudinary image URLs.
- PR #152 — transient Whisper capped at 3.75 MiB file / 4 MiB request; durable media upload is still open.
- PR #138 — concurrent order-attachment upload lifecycle fixed.
- PRs #117/#132/#136 — QA ACL/bootstrap guard, CodeQL publication hardening and Storage ACL regression tests merged.
- PRs #144/#145/#146 were closed without merge; do not count them as delivered.

## Current PR #151 — Draft, not ready to merge

Current head: `82e17842e2c7c91789df63c87f6d09c3d98e978b`, base SHA `9e78f4942508f4f1369b7f67049280613857cc7b`, 20 application/test files; compared with current `develop` `efd32b1`, it is 6 commits ahead / 2 behind after the non-force sync.

On exact head `82e1784`, all five checks are SUCCESS: Invariants [51579808808](https://github.com/NExB7R/EAH/actions/runs/51579808808), Secret Scan [51579808802](https://github.com/NExB7R/EAH/actions/runs/51579808802), Quality Gate [51579808800](https://github.com/NExB7R/EAH/actions/runs/51579808800), CodeQL [51579808879](https://github.com/NExB7R/EAH/actions/runs/51579808879) and Public UI Smoke [51579808793](https://github.com/NExB7R/EAH/actions/runs/51579808793). PR #151 remains Draft and is currently 6 commits ahead / 2 behind `develop`.

Codex previously found a P1 legacy private-cache activation issue. The current source contains the install-time non-deferrable privacy migration and regression tests; the review thread is RESOLVED on the current PR. All five exact-head CI checks pass. Independent Codex re-review of the new head is not available because the review usage limit was reached. Keep Draft pending independent review when available, protected QA Preview, signed-in role journeys and installed desktop/mobile PWA acceptance. Do not merge while the feature branch remains 2 commits behind current `develop`.

## Database, hosting and launch gates
- **P0 — Production public read-policy drift:** a read-only audit found 50/50 `public.businesses` rows match QA/demo slug patterns and all 50 are published. `anon` has column-level SELECT on 41 columns; the live public RLS policy only checks `is_published = true` and omits the slug exclusions. The source fix `20261211120000_restrict_direct_business_reads_to_public_anon.sql` is not reflected in Production's migration ledger/live policy. The known search/follower RPCs filter these records, but direct table/Data API access remains open. Keep this as a P0 blocker; validate through QA first. Do not delete or modify the records.

- QA `qtuiklyvlboazwcgyvoz` is ACTIVE_HEALTHY on PG17.12 and **does contain EAH application tables/functions**, contrary to the older empty-schema note. Its migration ledger table is absent, `list_migrations` is empty, `schema.sql` is absent, manifest is NOT_READY, remote restore is NOT VERIFIED, and RLS/pgTAP are NOT RUN. Key business/profile/order/chat/message/review/media tables returned zero rows in aggregate-only checks. Current QA has unresolved function defaults: the implicit global `PUBLIC EXECUTE` remains for future postgres-created functions, and `storage` has explicit browser-role function defaults. Eight existing public tables grant both browser roles TRUNCATE/TRIGGER/MAINTAIN; all eight returned zero rows, but RLS cannot constrain TRUNCATE. Do not apply ACL changes; see [the read-only QA recheck](./operations/READ_ONLY_QA_SCHEMA_RECHECK_2026-12-24.md), [issue #124](https://github.com/NExB7R/EAH/issues/124) and [issue #158](https://github.com/NExB7R/EAH/issues/158).
- Production `npmpiivmdksdirrumbmt` contains live user data; 104 migrations are recorded and ten source migrations are missing from its ledger. Security advisor lists 5 anon and 43 authenticated SECURITY DEFINER execution warnings plus disabled leaked-password protection. No blanket revokes or Production SQL.
- Vercel `eah` remains Hobby, `live=false`; latest recorded deployment is ERROR on an old `main` SHA, and there is no current READY Preview. `web/vercel.json` still disables Git deployments. Preview has QA URL/publishable key/allow-list but lacks a QA-only `SUPABASE_SERVICE_ROLE_KEY` and `GROQ_API_KEY`; Cloudinary, Upstash, Turnstile and OpenRouter Preview resources are present but isolation from Production is NOT VERIFIED. No values were decrypted.
- Owner explicitly accepts a private, SSO-protected Hobby Preview for testing only, accepting possible suspension/payment request. This does not authorize public/commercial operation, Production deployment, upgrades or billing changes. Hobby is no longer a blocker for that narrow private test, but QA schema, restore, manifest, ACL/RLS/pgTAP, QA-only service-role credential, provider isolation and per-deployment approval remain required. See [issue #130](https://github.com/NExB7R/EAH).
- Durable 5 MiB order/comment uploads need private signed direct upload ([issue #129](https://github.com/NExB7R/EAH/issues/129)). The last complete artifact inventory counted 734 unexpired `codeql-sarif-*` files; retain the other three artifacts ([issue #134](https://github.com/NExB7R/EAH/issues/134)).
- Seasonal home integration remains open ([issue #126](https://github.com/NExB7R/EAH/issues/126)); `web/app/page.tsx` is protected by `docs/SACRED.md` and requires explicit file-specific owner approval.
- No branch protections/rulesets, no Production deploy, no DB mutations, no secret/billing/DNS changes in this review.
- The local `develop` sync completed cleanly at `efd32b1a`; remote `develop` has since advanced to `0d674c9` through documentation-only PR #157. The local checkout needs a fast-forward; no local modifications were reported.

**Release rule:** no develop→main promotion, main→production-release promotion, Production deploy, database write or data cleanup until each corresponding QA/recovery/security/review gate and separate owner approval is complete.

---

# EAH — قائمة اعتماد الإطلاق

**آخر مراجعة:** 24-12-2026  
**الحالة:** `NOT READY — P0 BLOCKERS OPEN`  
**مرجع الحالة التفصيلي:** [SESSION_STATE.md](./SESSION_STATE.md)

> هذه القائمة لا تعتبر الميزة مكتملة لمجرد وجود صفحة أو migration. كل علامة إكمال تحتاج SHA ونتيجة اختبار أو سجل موثق. فحوص RLS/pgTAP وQA التي تظهر `SKIPPED` أو `NOT RUN` ليست `PASS`.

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

- [ ] لا Preview لفرع `main` قبل أهلية Vercel التجارية أو موافقة مكتوبة، واستعادة QA، وإثبات المخطط الأساسي، وإصلاح الصلاحيات الافتراضية، واكتمال RLS/pgTAP.
- [ ] Vercel Production Branch = `production-release`، والجذر `web/`، وSSO وحماية المعاينة مفعّلان.
- [ ] بعد إغلاق البوابات فقط، اسمح لـ`main` وحده بالنشر Preview. اترك `production-release` خارج Git auto-deploy؛ وبعد طلب إصدار منفصل من المالك، انشر يدويًا الـSHA المعتمد فقط. امنع بقية الفروع.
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
