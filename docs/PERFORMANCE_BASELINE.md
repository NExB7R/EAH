# EAH — PERFORMANCE_BASELINE.md

> قياسات Core Web Vitals لكل إصدار. المرجع لأي تحسين.
> §26 — مرجع تاريخي وقياسات معتمدة لكل إصدار. لا تعتمد القياسات القديمة كدليل للنسخة الحالية.

## 2026-12-30 — Current release performance status (replaces stale baseline for GO decisions)

**Status: NOT VERIFIED for the current release.** The measurements below dated 2026-10-02 are historical evidence for commit e2c7866 only. They are not a performance baseline for the current develop/main/production-release SHAs.

- The historic Mobile and Desktop LCP result was `NO_LCP`; therefore it did not provide a valid LCP measurement. The historic mobile Performance score was 84 and desktop 95. These values must not be reused as current release evidence.
- No new PageSpeed Insights / Core Web Vitals result for the current release SHA was verified during the 2026-12-30 review.
- No current-release concurrency, requests-per-second, throughput, p50/p95/p99 latency, error-rate, database saturation, or recovery result is recorded.
- Repository inspection did not identify maintained k6, Artillery, JMeter, Locust or autocannon scripts/commands. External tooling may exist outside this repository; do not assume its presence or use it without review.
- Vercel Fair Use requires provider authorization for load testing. Do not target Production or a Vercel deployment with load traffic without written authorization and a separate isolated test plan.
- Re-establish a baseline only on an approved, accessible release build. Measure representative public homepage/explore/business-detail flows on a low-end Android device and desktop, with throttled mobile network and cold/warm cache states. Record exact URL, deployment/SHA, tool version, device/network profile, date, percentile and artifact.
- Acceptance targets remain: LCP ≤ 2.5s, INP ≤ 200ms, CLS ≤ 0.1 at the 75th percentile for real-user field data where available. Lab tests are diagnostic; do not present one Lighthouse score as a guarantee.
- Capacity acceptance is separate from Core Web Vitals: define the owner-approved concurrency/RPS envelope and workload first, then capture p50/p95/p99, error rate, function and database saturation, throttling and recovery in an isolated, provider-authorized environment.

**No load test was run and no hosting/database setting was changed during this review.**

---


---

## 2026-10-02 — v1.0.0 Baseline (Pre-Launch)

**Commit:** `e2c7866`
**URL:** https://eah-sq.vercel.app
**الأداة:** PageSpeed Insights (Google Cloud)
**الجهاز:** Moto G Power (Mobile) / Desktop Chrome

### Mobile (Moto G Power)

| المقياس | القيمة | الحالة | الهدف |
|---------|--------|--------|-------|
| Performance | **84** | ⚠️ | 95+ |
| Accessibility | 100 | ✅ | 100 |
| Best Practices | 96 | 🟡 | 100 |
| SEO | 100 | ✅ | 100 |
| FCP | 3.0s | ⚠️ | < 1.8s |
| **LCP** | **Error (NO_LCP)** | ❌ | < 2.5s |
| CLS | 0 | ✅ | < 0.1 |
| Speed Index | 1.3s | ✅ | < 3.4s |
| TBT | Error | ❌ | < 200ms |

### Desktop

| المقياس | القيمة | الحالة | الهدف |
|---------|--------|--------|-------|
| Performance | **95** | ✅ | 95+ |
| Accessibility | **96** | ⚠️ | 100 |
| Best Practices | 96 | 🟡 | 100 |
| SEO | 100 | ✅ | 100 |
| FCP | 0.3s | ✅ | < 0.9s |
| **LCP** | **Error (NO_LCP)** | ❌ | < 2.5s |
| CLS | 0 | ✅ | < 0.1 |
| Speed Index | 1.3s | ✅ | < 1.3s |

---

## 🚨 المشاكل الحرجة

### 1. LCP Error على الجهازين
- **الرسالة:** "حدث خطأ في تحميل الصورة الرئيسية"
- **السبب المتوقع:** صورة الهيرو (لوجو EAH) مش بتتحمّل
- **الأثر:** Google ميقدرش يقيس LCP = تصنيف سلبي

### 2. Mobile Performance 84
- **السبب:** FCP 3.0s (الهدف 1.8s) + LCP fail
- **الأثر:** ترتيب أقل في البحث

### 3. Desktop Accessibility 96
- **السبب:** 14 عنصر فيهم contrast ضعيف
- **الأثر:** WCAG AA غير محقق

### 4. Best Practices 96 (الجهازين)
- CSP unsafe-inline (مؤقت)
- XSS-Protection 0 (مقصود)
- Trusted Types
- Baseline
- Third-party cookies

---

## خطة التحسين (مرتبة)

1. **LCP Error** — تشخيص + إصلاح صورة الهيرو (أولوية 1)
2. **Mobile FCP 3.0s** — preload + font optimization
3. **Desktop Contrast** — فحص 14 عنصر
4. **Best Practices → 100** — nonce CSP + Trusted Types
5. **Mobile Performance → 95+**

---

## التاريخ

- 2026-10-02: Baseline الأول (v1.0.0 pre-launch)

---

آخر تحديث: 2026-10-02
