# EAH — Resource Budget and Hosting Limits

Snapshot: 24 December 2026
Hosting model: Vercel Preview for QA; manual Production release
Current plan: Vercel Hobby — commercial eligibility not approved

## 1. Vercel Usage snapshot

Values supplied from the owner's Vercel dashboard on 24 December 2026 (last 30 days):

| Resource | Usage | Displayed allowance |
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

Usage headroom does not establish commercial-plan eligibility. EAH has planned advertising and paid packages; do not deploy on Hobby unless Vercel confirms this exact use in writing or the owner approves Pro.

## 2. Deployment routing

- `develop` is the QA integration branch; no Vercel deployment by default.
- `main` is the only intended automatic Preview branch after all gates pass.
- `production-release` is the intended Vercel Production Branch/source.
- The intended future rule is `git.deploymentEnabled: { "*": false, "main": true, "production-release": false }`.
- Current source remains globally locked with `git.deploymentEnabled=false`. Do not enable any deployment until commercial, QA, secrets and Dashboard gates pass.
- Feature and Dependabot branches do not need Vercel builds by default; GitHub CI is the main review gate.
- Production is a manual deployment from the explicitly approved `production-release` SHA.

## 3. Supabase environment budget

| Project | Role | Current state |
|---|---|---|
| npmpiivmdksdirrumbmt | Production | ACTIVE_HEALTHY; 104 applied migrations; preserve all data |
| qtuiklyvlboazwcgyvoz | QA | ACTIVE_HEALTHY; zero public tables and zero migrations |

Do not create Supabase branches/projects or buy compute without quoting the cost and obtaining explicit approval. Use the dedicated QA project only after schema bootstrap, backup restore, grants and RLS/pgTAP are verified.

## 4. Preview gates

1. Pro or written commercial-use approval for this EAH deployment.
2. Verified QA backup/restore and canonical schema baseline.
3. Dedicated QA Supabase URL, publishable key and Service Role key; never copy Production credentials.
4. Review Cloudinary, Upstash, Turnstile and AI provider credentials for QA-specific account/project provenance.
5. Vercel Production Branch confirmed as `production-release`, Root Directory `web/`, SSO and deployment protection verified.
6. Enable only `main` automatic Preview deployments; keep `production-release` excluded from Git-triggered deployment.
7. Verify the stable branch URL and no-index behavior.

No new build should be triggered as a diagnostic or quota test.
