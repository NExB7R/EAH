# EAH — Vercel migration readiness review

**Review date:** 15 December 2026  
**Repository:** `NExB7R/EAH`  
**Current main (documentation-only successors):** `6837b58101a5387791e5be4ade49d307da691c34`  
**Application source snapshot reviewed:** `dd5e62950621b9b5d00fec113a5c33aa9f77444d`  
**Latest independently verified application code:** `34b0a47f6560815a3aa0695143a4134cee22553c`  
**Vercel project:** `eah` — `prj_Wat1k5gK0vWXRi0n9bMhpQD20j9T`  
**Vercel team:** `eah-74a0` — `team_UtR0uW1NJ2xDMLQNLB8KTBA4`

## Owner direction and Preview isolation update — 16 December 2026

- Owner selected Vercel as the primary intended private Preview host; Netlify is now a temporary fallback only.
- Vercel team still uses Hobby. Under the current Vercel Terms, Hobby is limited to personal/non-commercial use. EAH is a commercial product, so Preview and Production require an eligible Pro/Enterprise plan. No upgrade, payment or deployment was performed.
- A separate Supabase QA project now exists: `eah-qa` / `qtuiklyvlboazwcgyvoz`, ACTIVE_HEALTHY, eu-central-1. It currently has an empty application schema; no private backup/restore, full schema baseline or RLS/pgTAP pass is verified.
- Production Supabase URL, publishable key and Service Role key were narrowed to Production only. Preview-only QA URL, publishable key and allow-listed ref now point to `eah-qa`. No secret values were decrypted or changed. The QA Service Role key remains to be added directly by the owner in Vercel Preview scope.
- Source commit `23abc91333d4b8cb9493e7df86cfd0d0c713658a` adds fail-closed Preview DB isolation, Preview-specific canonical URL/noindex, and host/ref-gated QA fixture display. Commit `59c6448a08f164e495f362ffa00762ee7c6ac55f` corrected the Supabase URL matcher; `c9cbe5cc275cd40beba36147223dda31eb3e70e5` removed a duplicated statement caught by CI. Quality validation is running on the corrected commit; do not describe it as passed until the run completes.
- No Vercel/Netlify deployment was created; `web/vercel.json` Git auto-deploy remains disabled and Vercel SSO protection remains enabled.
- First real activity creation remains blocked until QA backup, full schema baseline, required migrations, RLS/pgTAP role tests, fixture registry and complete create/link/media/publish/search journey pass.

See `VERCEL_PREVIEW_SETUP_2026-12-16.md` and `QA_PROJECT_BOOTSTRAP_2026-12-16.md`.

## Executive decision

**NO-GO for a public/commercial Production migration to the currently linked Vercel Hobby team. Preparation may continue, but deployment, Preview creation, plan changes, DNS, environment edits and database changes remain separately gated.**

The owner-reported Vercel return date has passed. A read-only inventory confirms that the team is still on **Hobby**. Vercel's current Terms/Fair Use restrict Hobby to personal/non-commercial use. EAH is designed as a business discovery/marketing product with intended advertising and paid packages. Re-enabling an account or restoring usage does not make Hobby a valid commercial production plan. No upgrade, Pro trial, credit purchase or spend was initiated.

The latest Vercel deployment returned by the API is a **READY Production deployment from 14 November 2026**, built from commit `62e152d3a1d834416a4a307a279a9403298fb18f`. The application source snapshot reviewed for this report was `dd5e629...`; subsequent commits `c6f37fd...` and `6837b58...` only updated migration documentation and the neutral `.env.example` URL placeholder, without changing application source. None of these later snapshots has been deployed to Vercel. The read-only API did not expose a reliable current pause flag, Root Directory, Ignored Build Step or dashboard Git-auto-deploy state. Do not infer those settings or create a deployment to test them.

## Verified positives

- The application is a Next.js project under `web/`, uses Next.js `16.5.0`, and the lockfile declares Next `^16.5.0`. GitHub Quality Gate uses Node 24; the Vercel project runtime setting is Node `24.x`. The Netlify QA runtime uses Node 22. Keep the Vercel/CI Node 24 alignment.
- The application build script is `next build --webpack`; `npm ci` is supported by `web/package-lock.json`.
- `web/vercel.json` contains `git.deploymentEnabled: false` and legacy `github.enabled: false`. Vercel documents `github.enabled` as deprecated in favour of `git.deploymentEnabled`. No post-guard deployment proves the live dashboard has consumed these controls.
- The same Vercel config contains seven daily Cron definitions. Current Vercel documentation allows up to 100 Cron definitions per project, and Hobby's frequency limit is once per day. The seven existing definitions are daily; the three review-reminder entries are separate daily invocations at 10:00, 15:00 and 20:00 UTC. This is not, by itself, a Cron-frequency violation.
- Existing Cron routes use fail-closed Bearer verification through `CRON_SECRET`. The Vercel environment inventory lists `CRON_SECRET` under Production.
- The last verified application SHA passed Quality Gate (144 Vitest files / 817 tests), CodeQL, Invariants, Context Map and public UI smoke (23/23). RLS/pgTAP remained skipped because isolated Supabase QA is unavailable; no real database role journey was verified.

## Hard blockers before a safe Vercel migration

### 1. Commercial plan eligibility — P1

The linked Vercel team is still Hobby. EAH's planned business advertising and paid packages make public/commercial production on Hobby ineligible under the current Vercel terms. The owner must choose a compliant commercial plan with explicit budget approval, obtain written Vercel confirmation for this exact use, or choose another approved provider. Do not start a Pro trial or alter billing automatically.

### 2. Upload and download payload compatibility — P1

Vercel Functions default to a 4.5 MB request/response body limit, including multipart framing. Current accepted request bodies exceed it:

| Route | Current application limit |
|---|---:|
| `/api/orders/upload` | 5 MiB file + 256 KiB multipart allowance |
| `/api/upload/comment-image` | 5.2 MiB request |
| `/api/admin/upload-business-image` | 5 MiB file + 512 KiB allowance |
| `/api/merchant/upload-business-image` | 5 MiB file + 512 KiB allowance |
| `/api/ai/transcribe` | 10 MiB file / 11 MiB request |
| `/api/upload/avatar` | 3 MiB file / 3.2 MiB request |

The avatar route appears below the request limit; the other listed routes can exceed it and may receive 413 before route validation. The authenticated order-attachment read route streams a response and supports Range, but its maximum stored attachment is 5 MiB; response behaviour above 4.5 MB must also be verified on Vercel.

Vercel's 20 MiB request-body Public Beta requires 4 GB Performance memory and Node.js/Python/Bun Functions. Hobby is limited to 2 GB, and Edge Middleware retains the 4.5 MB cap. Opting in also changes what Middleware receives. It is not a Hobby workaround and is not enabled here.

Preferred design: a provider-neutral, signed direct-upload adapter to an owner-approved S3-compatible storage target. It must preserve user/business/order ownership, short-lived scoped signatures, measured size and content verification, authenticated order-asset delivery, HMAC attachment proof, rate limiting, idempotency and safe cleanup. Client-side compression or smaller limits require explicit product approval; do not silently change the existing file-size contract.

### 3. Storage-provider approval — P0

Cloudinary remains integrated with uploads, image delivery, private order attachments, URL parsing, CSP and service-worker paths. The current EAH provider policy classifies Cloudinary as temporary and requires its replacement. Garage and SeaweedFS remain research candidates only; no provider, host, region, data centre, bucket or backup design is approved. Do not deepen the Cloudinary dependency, transfer/delete existing assets, create a bucket or change credentials until an owner-approved target and rollback design exist.

### 4. Preview credential isolation — P1

The read-only Vercel inventory returned 35 environment-variable records across 20 unique names. It showed `SUPABASE_SERVICE_ROLE_KEY` configured for **Production, Preview and Development**. The values were not decrypted or compared, so this inventory does not prove whether the three values are identical or distinct. It does prove that Preview/Development credentials are not yet verified as isolated. No independent non-production Supabase project is currently verified. Before any Preview/Development execution, provision an approved QA project with its own URL and service-role key, remove the primary production key from non-production targets, and validate the rest of the Preview/Development environment scopes. Never point Preview at the primary EAH database.

`NEXT_PUBLIC_SITE_URL` is configured for both Preview and Production and currently resolves to `https://eah-sq.vercel.app`. It takes precedence in canonical URL construction. Preview should not inherit the Production canonical origin once an isolated Preview environment is approved; use the correct target-specific URL and test canonical metadata, action origins and Turnstile.

### 5. Request-triggered global order housekeeping — P2, resource risk

`autoDeliverDueOrders()` and `sendFeedbackReminders()` run cross-business maintenance through the Service Role when customer, merchant and admin order pages render. `expireStaleOrders()` also runs on merchant/admin order views, and the admin dashboard starts global work. This means ordinary page visits can trigger global order scans/updates and notification work. It is a plausible Active CPU contributor, **not a proven cause** of the historical Vercel pause.

Move global maintenance to a verified scheduler only when its cadence preserves delivery/expiry/reminder timing. Hobby schedules can run only once per day, which is not sufficient to replace the current page-triggered order workflow without changing product behaviour. A more frequent schedule requires a plan that permits it or a separately approved scheduler. The send/check/mark reminder pattern also needs an atomic claim/idempotency mechanism before overlapping scheduled executions can be trusted. Do not remove the current page calls or add a database migration until isolated QA verifies order transitions, notification timing, duplicate suppression and concurrency.

### 6. Supabase/RLS verification — P1 release gate

Quality Gate's application tests and no-database Playwright suite do not prove RLS, SECURITY DEFINER grants, Auth or the three-role data boundaries. The database/pgTAP workflow skipped its SQL steps because no dedicated non-production Supabase database is available. The primary EAH project must not be used as QA. Migrations present in Git are not considered applied or runtime-verified.

### 7. Dashboard configuration — unverified

The read-only Vercel project API did not expose Root Directory, Ignored Build Step or live Git auto-deploy/Deploy Hook controls. Before any separately approved deployment, inspect the Dashboard and verify:
- Root Directory is `web`.
- Framework is Next.js; Node is 24.x; install/build behaviour matches `npm ci` and `npm run build`.
- Git auto-deploy and all Deploy Hooks remain disabled until release is authorized.
- Ignore Build Step is either deliberately unset or points to the reviewed script from the correct working directory. Vercel runs this script from the selected Root Directory; no live configuration was verified.
- SSO/protection and all production/preview domains are reviewed; no domain alias or DNS changes are included in this task.


### 8. Account Usage and suspension state — unverified

- The read-only team response returned the team identity but did not expose CPU/Fluid Active Usage or a reliable pause/suspension flag. The project response exposed `live=false`, which is not sufficient by itself to prove the cause or current suspension state.
- A read-only billing-charges request for 1–15 December 2026 returned `costs_not_found`; no usage or charge totals were available from that endpoint. No plan, billing or usage setting was changed.
- Therefore this review confirms the linked team is still Hobby but **cannot confirm that the historical Fluid Active CPU pause has fully cleared**. Check the Vercel Dashboard's Team Usage/Billing and project deployment status directly before authorizing any build or deployment. Do not create a deployment as a test.

## Required gates, in order

1. Owner decision: commercially compatible host/plan and explicit budget approval, if any.
2. Owner-approved storage target and written data-location/ownership/security/backup/restore review.
3. Independent non-production Supabase project, dedicated QA credentials, and secure per-environment secret scopes.
4. Provider-neutral upload/read adapter and end-to-end upload/stream tests at the existing size limits, plus rejection tests for oversize files and wrong owners.
5. Scheduler and atomic reminder-claim design; prove timely delivery, expiry and notification idempotency under concurrent runs.
6. Apply reviewed migrations to isolated QA only, then run pgTAP/RLS, Auth and admin/merchant/buyer role journeys, including create/link/publish/search, orders, ads and subscriptions.
7. Visual/runtime checks on an explicitly approved, protected Preview: CSP nonce, Supabase cookies, manifest, service-worker activation/offline/push, canonical metadata, image delivery and Range playback.
8. Recheck dashboard Root Directory, ignore command, Git locks, environment targets, Usage, rollback and deployment protection.
9. A single deployment only after the owner explicitly authorizes the target and scope. Production release remains a separate explicit approval.

## What this review did not do

This is source/API/documentation inspection only. No Vercel deployment, Preview, rebuild, project-setting change, environment-variable edit, billing change, DNS/domain change, Supabase Auth/DB/Storage write, migration, fixture, Cloudinary API call, object upload/delete, or provider transfer was performed. No secret value was decrypted or included in this report.

## Official references

- Vercel Terms: https://vercel.com/legal/terms
- Vercel Fair Use: https://vercel.com/docs/limits/fair-use-guidelines
- Vercel Function limitations: https://vercel.com/docs/functions/limitations
- Vercel 20 MiB request-body Beta: https://vercel.com/changelog/vercel-functions-now-support-request-bodies-up-to-20mib
- Vercel Git configuration: https://vercel.com/docs/project-configuration/git-configuration
- Vercel Ignored Build Step / Root Directory behaviour: https://vercel.com/kb/guide/how-do-i-use-the-ignored-build-step-field-on-vercel
- Vercel Cron limits: https://vercel.com/docs/limits
- Next.js 16 Middleware/Proxy migration: https://nextjs.org/docs/app/api-reference/file-conventions/proxy
