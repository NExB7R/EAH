# EAH — Resource Budget and Hosting Limits

Snapshot: 30 December 2026 (Cairo)
Hosting provider: Vercel; active team plan is Hobby
Public/commercial eligibility: NOT APPROVED
Production release source: production-release (manual, separately approved)
Stable Preview source: main (not currently proven READY)
QA integration source: develop
Git deployments: globally disabled in web/vercel.json

## 1. Latest available usage snapshot (historical dashboard evidence)

The figures below were supplied from the owner's Vercel dashboard on 24 December 2026 for the preceding 30 days. They have **not** been revalidated on 30 December and must not be treated as current capacity or a launch approval.

| Resource | Usage on 24 Dec | Displayed allowance then |
|---|---:|---:|
| Functions Storage | 891.64 MB | 10 GB |
| Fluid Active CPU | 16m 55s | 4h |
| Deployment Storage | 131.55 MB | 10 GB |
| Function Invocations | 12K | 1M |
| CDN Requests | 7.3K | 1M |
| Fluid Provisioned Memory | 1.9 GB-Hrs | 360 GB-Hrs |
| Fast Origin Transfer | 33.81 MB | 10 GB |
| Image Optimization | 5 | 5K |
| Web Analytics Events | 21 | 50K |
| CDN Request CPU Duration | 1s | 1h |

Usage headroom does not establish commercial-plan eligibility, database capacity, or concurrency capacity. EAH is intended to offer advertising and paid packages. Vercel Hobby is limited to personal/non-commercial use; EAH must not launch publicly/commercially on Hobby without written Vercel approval for this exact use or an owner-approved commercially eligible plan. No plan or billing change is authorized by this document.

## 2. Current release routing

- develop is the QA integration branch.
- main is the stable Preview source only.
- production-release is the intended Production source, released manually only after a separately approved main → production-release PR.
- Production deployment is a separate owner-approved action from an exact SHA. Merging a PR is not deployment approval.
- Current web/vercel.json keeps Git deployments globally disabled. Do not enable or broaden deployment routing as a diagnostic.
- Do not merge or promote the long-lived branches automatically; they are intentionally divergent. See docs/SESSION_STATE.md for exact current SHAs and evidence.
- Feature and Dependabot branches should rely on GitHub CI by default; do not trigger Vercel builds as quota tests.

## 3. Supabase environment state

| Project ref | Role | Current verified state |
|---|---|---|
| npmpiivmdksdirrumbmt | Production | ACTIVE_HEALTHY, PostgreSQL 17.6; 104 applied migrations; ten source migrations absent from the ledger; contains real data — preserve all rows and objects |
| qtuiklyvlboazwcgyvoz | QA | ACTIVE_HEALTHY, PostgreSQL 17.12; 85 public application tables; migration ledger empty; canonical baseline NOT_READY; remote disposable PG17 restore NOT_VERIFIED |

The earlier statement that QA had zero public tables is superseded by the read-only catalog evidence in docs/SESSION_STATE.md and docs/operations/READ_ONLY_QA_SCHEMA_RECHECK_2026-12-24.md.

Do not create Supabase branches/projects or purchase compute without a written cost estimate and explicit owner approval. Do not run migrations, ACL bootstrap, RLS/pgTAP or fixture-writing tests on the existing QA project until its schema provenance and a disposable PG17 restore are independently verified. Never use Production as QA.

## 4. Preview and provider-isolation gates

1. Commercial-use eligibility for EAH must be resolved with Vercel or an owner-approved eligible plan.
2. QA backup/restore and canonical schema/migration baseline must be verified against a disposable PostgreSQL 17 target.
3. Preview must use QA-only Supabase URL, publishable key and service-role credential; never copy Production credentials.
4. Verify QA-specific Cloudinary, Upstash, Turnstile and AI provider accounts/projects by provenance, not merely by variable names. Never print or decrypt secret values during routine inspection.
5. Verify Root Directory web/, protected Preview access, environment scopes and the stable main Preview before accepting it as QA.
6. Keep Git deployments disabled until these gates pass and the owner approves the exact provider setting.
7. No new build should be triggered as a diagnostic or quota test.

## 5. Capacity and load-test policy

- No current numeric concurrency/RPS capacity is established.
- No current-release load test has been evidenced. Repository search did not identify maintained k6, Artillery, JMeter, Locust or autocannon test scripts/commands; this is a repository search result, not proof that no external tooling exists.
- Supabase performance advisors currently include multiple-permissive-policy warnings; review them per table/policy and correlate with query plans and observed latency rather than treating the count as proof of a bottleneck.
- Vercel Fair Use says load testing without authorization is not permitted. Do not load-test Production or a Vercel deployment without written provider authorization and a separately approved, isolated test plan.
- Before any authorized load test, approve the request rate, concurrency, ramp, duration, workload mix, expected cost, test isolation, data reset strategy and abort thresholds. Measure p50/p95/p99, error rate, database CPU/connections, function duration/CPU/memory, throttling and recovery. Publish capacity only from these results.

See [Vercel Fair Use](https://vercel.com/docs/limits/fair-use-guidelines), [Vercel pricing](https://vercel.com/pricing), and [Vercel terms](https://vercel.com/legal/terms).

