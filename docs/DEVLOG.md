# DEVLOG — EAH

> سجل تغييرات شامل لكل العمل على `main`.
> الترتيب: الأحدث فوق. معرّف كل تغيير: `EAH-NNN`.
>
> **الوضع الحالي:** المشروع في مرحلة **pre-launch**. مفيش مستخدمين حقيقيين.
> الشغل على `main` مباشرة **مسموح** لحد أول مستخدم Beta.
> بعد كده: أي تغيير على قاعدة البيانات لازم يعدي على QA منفصلة أولاً.

## القواعد الثابتة
1. قبل أي migration على قاعدة البيانات: نسخة احتياطية في `backups/` + ملف تراجع في `docs/rollback/`.
2. أي تغيير يتسجل هنا **قبل** التنفيذ، ويتحدث **بعد** التحقق.
3. الفروع المؤقتة تتحذف بعد الدمج. `main` هو المصدر الوحيد للحقيقة.
4. `web/package-lock.json` هو الوحيد المعتبر. ممنوع `package-lock.json` في الجذر.

---

## [2026-12-09] EAH-001 — تنظيف المستودع (فرع/ملفات)

- **النوع:** Cleanup
- **السبب:** إزالة `package-lock.json` الجذري (فاضي، 82 بايت، مصدر لبس). حذف فروع مدمجة في main لتقليل الفوضى.
- **الملفات:** `package-lock.json` (root) — حُذف
- **الفروع المحذوفة من remote:** `feature/launch-prep`, `netlify-prod-lock`, `netlify-qa` (كلها مدمجة في main عبر `git branch -r --merged`)
- **الفروع تحت المراجعة (مش هتتحذف قبل فحص):**
  - `fix/public-discovery-qa-fixtures-2026-12-02` (56 كوميت)
  - `ux/2027-homepage-business-detail` (27 كوميت)
  - `ux/home-visual-polish-dec-2026` (7 كوميت)
- **التراجع:** `git checkout d312d7ea -- package-lock.json` (لاسترجاع الملف)، والفروع تُستعاد من GitHub لو لزم.
- **الحالة:** ✅ تم (2026-12-09)


## [2026-12-09] EAH-002 — أرشفة وحذف الفروع الثلاثة القديمة

- **النوع:** Cleanup
- **السبب:** فحص 3 فروع غير مدمجة. النتيجة: محتواها موجود بالفعل في main (عبر SHAs مختلفة) أو بيتعارض مع قرارات تصميم لاحقة.
- **التحقق:** cherry-pick رجع `EMPTY` للـ 6 كوميتات = تغييراتها موجودة. `git show origin/main:...` أكدت وجود القيم المفتاحية.

- **الفروع المؤرشفة كـ tag ومحذوفة من remote:**
  - `fix/public-discovery-qa-fixtures-2026-12-02` → `archive/2026-12-09-discovery-qa`
    - كل ملفاته موجودة في main (comm -23 رجعت فاضي). main متقدم في الـ migrations (470 سطر vs 99).
  - `ux/2027-homepage-business-detail` → `archive/2026-12-09-ux-2027`
    - يعدّل `how-to-use-eah.tsx` اللي main حذفه عمدًا (5471244c, 4b1253b8). اتجاه تصميم مختلف.
  - `ux/home-visual-polish-dec-2026` → `archive/2026-12-09-ux-visual-polish`
    - 6 من 7 كوميتات cherry-pick رجعت EMPTY. السابع `b9a3bbd5` (horizontal category slider) بديل تصميمي للـ grid — قرار **deferred** ومحفوظ في الأرشيف.

- **التراجع:** `git checkout archive/2026-12-09-ux-visual-polish` (أو أي تاج آخر)
- **الحالة:** ✅ تم (2026-12-09)

