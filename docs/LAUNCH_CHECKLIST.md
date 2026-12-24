# Current release status — 24 December 2026

**NOT READY — NO-GO for public marketing launch.** Production contains real-user data. This checklist does not authorize cleanup, migrations, database writes, deployment or deletion of existing records.

## Verified Git state and release model

- `develop` = QA integration at `9bdcd70c838567a893b7637ae3268bec30bd95b7`.
- `main` = `16c490a75eed93ee09743a6369a52dc2517c22c4`; intended Preview-only branch.
- `production-release` = `f92a5b50b627660ef4036adff4fec152583530bc`; intended Production source.
- Read-only compare: develop is 35 commits ahead / 2 behind main, and 35 ahead / 0 behind production-release. Do not merge these release branches automatically.
- No branch protections or repository Rulesets are enabled. Owner action: [issue #102](https://github.com/NExB7R/EAH).
- Promotion from develop to main, main to production-release, and manual Production deployment remain separate owner-approved actions.

## Current merged changes

- PR #147: backup workflow pre-check/cleanup path fixed; workflow not dispatched.
- PR #148: responsive Cloudinary transformations only for public image URLs. Private/authenticated and other-provider URLs preserved; CI 5/5 passed.
- PR #152: transient Whisper cap 3.75 MiB audio / 4 MiB request, strict Content-Length parsing and direct route rejection tests; CI 5/5 and Codex no-major-issues on exact merged head. Preview runtime acceptance still pending.
- PR #138: concurrent order-attachment lifecycle race fixed; CI 5/5 passed. Durable-media request-size issue remains.
- PR #117/#132/#136: QA-only ACL/bootstrap guard, CodeQL artifact publication hardening and managed Storage ACL regression coverage merged. No live DB mutation.

## Current open work

- PR #151 remains Draft (18 files, head `a8e15bf2fb921be454a516f78cb2c4a6020e3e3b`). Quality Gate, CodeQL, Invariants, Secret Scan and Public UI Smoke all passed on its exact head. Codex current-head review is still running. New PWA tests cover first install, update consent, one-time reload and a later update after dismissal. Keep Draft pending protected Preview, role journeys and installed device acceptance.
- PR #80 Dependabot group is stale and non-mergeable; it would downgrade jsdom 31→25 and remove a QA guard from qa:test. Do not merge until regenerated on current develop. PR #78/#66/#65 are major-version reviews; keep separate.
- PR #72 security hardening remains Draft pending source/migration review and isolated QA restore.

## Database, hosting and release gates

- QA remains empty of EAH app schema/migrations. PG17 remote restore is NOT VERIFIED; canonical manifest is NOT_READY; pgTAP is absent; QA RLS/pgTAP not run. Function defaults still contain implicit PUBLIC EXECUTE and schema-specific browser EXECUTE. No SQL/ACL/data change was made.
- Production contains real-user data and migration-ledger drift. Preserve all data; reconcile on isolated QA first. No Production SQL is authorized.
- Vercel remains Hobby. No develop Preview exists; the old main Preview failed closed because the Preview-only QA service-role key is missing. Preview also has no Groq key for Whisper live acceptance. Never reuse Production secrets. See issues #93 and #130.
- Whisper's source-level cap does not solve durable 5 MiB order attachments/comment images; provider-neutral signed direct upload remains open in issue #129.
- 734 unexpired legacy `codeql-sarif-*` artifacts remain out of 737; owner-only prefix cleanup is in issue #134. Preserve the other three.
- Seasonal homepage/admin integration remains blocked in issue #126. `web/app/page.tsx` is protected by `docs/SACRED.md`; no changes without explicit file-specific approval.

**Release rule:** no develop→main, main→production-release, Git deployment enablement, Production deploy, SQL write or cleanup until QA restore/schema/RLS/pgTAP, function ACL inventory, Production reconciliation, commercial hosting, branch protection, seasonal integration and authenticated/PWA acceptance pass with separate owner approvals.

---

# EAH — قائمة اعتماد الإطلاق

**آخر مراجعة:** 2026-12-24  
**الحالة:** `NOT READY — P0 BLOCKERS OPEN`  
**خطة التنفيذ التفصيلية:** [LAUNCH_PLAN.md](./LAUNCH_PLAN.md)

> هذه القائمة لا تعتبر الميزة مكتملة لمجرد وجود صفحة أو migration. كل علامة إكمال تحتاج SHA ونتيجة اختبار أو لقطة/سجل موثق في `PROGRESS.md` و`ERROR_REGISTER.md`.

**مرجع CI تاريخي:** سجل SHA `63b5ca50908bfcc8aaa6aeddb4586b0d726dd526` نتائج نجاح سابقة على Quality Gate وPublic UI Smoke وCodeQL وInvariants وContext Map. لا تعتبره أحدث نسخة حالية. الحالة الحالية لكل فرع وPR والفحوص الدقيقة موجودة في [SESSION_STATE.md](./SESSION_STATE.md) وتُراجع على SHA نفسه. فحوص RLS/pgTAP وQA التي تظهر `SKIPPED` ليست PASS.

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
