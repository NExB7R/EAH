# EAH hosting recheck and rollback plan — 16 December 2026

## Executive decision

**NO-GO for Vercel deployment or migration today.** Keep the existing private Netlify branch deployment as the temporary fallback and preserve the current Vercel project in its locked state. This review is read-only with respect to provider configuration: no deployment, Preview, Production promotion, DNS/domain change, project setting, environment edit, billing action, Supabase write/migration, or storage operation was performed.

The owner’s standing release rule remains in force: no Production/public deployment on Netlify or Vercel unless the owner explicitly requests it. A private Preview is also not authorized by this review.

## 1. Current source and repository controls

- Repository: `NExB7R/EAH`; default branch: `main`; latest commit observed during this review: `c0b824a56e9d047395b6d936e6be5d909055b242` (16 December 2026).
- `web/vercel.json` contains `git.deploymentEnabled=false` and `github.enabled=false`. Keep both guards.
- `netlify.toml` uses `web/`, `npm run build`, `.next`, Node 22; skips `production` and `deploy-preview` contexts and defines the branch-deploy context.
- Current Git branch inventory includes `main` and `netlify-prod-lock`; no `netlify-qa` branch was returned. Do not recreate or switch branches as part of this review.
- No repository or hosting settings were changed in this review.

## 2. Netlify — temporary fallback

### Verified from repository record
- The owner’s 13 December 2026 build log records a successful private branch deployment from `main`, Next.js 16.5.0 and Netlify Next runtime 5.16.10, with “Site is live”. The log did not record the exact source SHA and did not prove browser, authentication, database, role, media or full runtime behavior.
- The current hosting policy records the site as `eah-app`, with the private branch URL `https://main--eah-app.netlify.app`, Production branch locked as `netlify-prod-lock`, private visibility, and PR previews disabled.
- Netlify’s account dashboard and live Usage meter were not accessible through the connected tools in this review. Therefore the current credit balance, current-cycle consumption, current site status and UI branch/visibility controls are **not independently re-verified** today.

### Cost policy (official current documentation)
- Netlify Free includes 300 monthly credits with a hard limit and no auto-recharge. When exhausted, projects pause until the next cycle.
- Usage includes compute (10 credits/GB-hour for functions/preview compute), bandwidth (20 credits/GB), and web requests (2 credits per 10,000 requests). A successful Production deploy consumes 15 credits; Preview and branch deploys do not consume Production-deploy credits, but their runtime compute, requests and bandwidth still consume credits.
- Do not infer that the current private branch deploy is free to operate. Read Netlify Usage before any further live testing.

## 3. Vercel — read-only live inventory

### Team and project
- Team: `EAH`, slug `eah-74a0`, plan **Hobby**.
- Project: `eah`, ID `prj_Wat1k5gK0vWXRi0n9bMhpQD20j9T`, linked to `NExB7R/EAH`, Next.js, Node 24.x.
- Project API returned `live=false`. Do not interpret this alone as proof that all deployments are inaccessible or that the previous deployment was removed.
- Deployment protection: SSO protection is enabled for deployments except custom domains; password protection is reported disabled. The returned project domain list contains Vercel-generated hostnames. Keep SSO protection enabled and do not add custom domains.
- Latest deployment returned by Vercel: Production READY, created 14 November 2026 22:02 UTC, source SHA `62e152d3a1d834416a4a307a279a9403298fb18f`. It predates the 5 December repository deployment guards and is stale relative to current main. No newer deployment was returned in the 13-record history.

### Commercial plan eligibility
- Vercel’s current Terms and pricing documentation restrict Hobby to personal/non-commercial use. EAH is intended to be a commercial discovery/marketing platform; Hobby is therefore **not an eligible plan** for EAH Preview/Production use unless Vercel gives written confirmation for this exact use.
- Current official Vercel pricing lists Pro at USD 20/month, with one deploying seat included and USD 20 monthly usage credit. Additional usage is billed on-demand; taxes may apply. Existing teams should verify their billing model and spend controls in the dashboard before any upgrade. This report does not recommend or authorize an upgrade.
- Pro’s included credit is not a guarantee that EAH’s total hosting bill will remain USD 20/month. Build, compute, transfer and other metered usage must be measured and spend controls reviewed.

### Usage and billing visibility
- The Vercel billing-charges API returned `costs_not_found` for the requested December range. This is **not evidence of zero charges** and does not provide current plan usage.
- The current Hobby Usage counters, Fluid Active CPU, deployment-rate quota, current pause/eligibility state and billing summary must be inspected directly in the Vercel dashboard. No test deployment should be created to infer them.

### Environment inventory (values were not decrypted)
- Read-only inventory returned 38 environment-variable records: 10 Preview-targeted, 19 Production-targeted, 7 Development-targeted, one Development+Preview and one shared across Development/Preview/Production.
- Production Supabase URL, publishable key and Service Role key are scoped to Production. Preview has a separate Supabase QA URL, QA publishable key and `EAH_QA_ALLOWED_PROJECT_REF` for project `qtuiklyvlboazwcgyvoz`.
- The dedicated QA `SUPABASE_SERVICE_ROLE_KEY` is still missing from Preview. Never copy the Production Service Role key into Preview or Development.
- Other Preview provider variables exist, but their values were not compared. Verify that Upstash, Cloudinary, Turnstile and OpenRouter Preview credentials are dedicated/safe before testing those capabilities.
- No secret was decrypted, copied, or changed.

## 4. Technical and release blockers

1. **Commercial eligibility:** Hobby is not acceptable for commercial EAH. Pro/Enterprise eligibility and actual cost controls need owner budget approval; no automatic upgrade.
2. **QA database is not runnable:** the separate Supabase project `eah-qa` (`qtuiklyvlboazwcgyvoz`) is ACTIVE_HEALTHY but its public application schema is empty. No verified private backup/restore drill exists. The 137 SQL files are split across paths and no canonical empty-database bootstrap is verified.
3. **RLS/role tests are not passed:** pgTAP/RLS was skipped because no dedicated CI DB connection/schema exists. Skipped is not pass. Production read-boundary and migration-history discrepancies are documented in the QA bootstrap report and remain blockers.
4. **Missing QA credential:** Preview-only QA Service Role key must be added by the owner directly in Vercel’s secure UI after QA backup/bootstrap approval.
5. **Upload compatibility is incomplete:** business-image uploads were changed to compress before submission (5 MiB source selection; <=3.75 MiB prepared image; <=4.25 MiB multipart) and code/CI checks passed. This has not been verified on Vercel runtime. Order attachments, comment images, and transcription/voice uploads can still exceed Vercel’s default 4.5 MB Function request-body limit. Do not silently reduce the user-facing limits or opt into a paid/beta workaround.
6. **Runtime validation is pending:** CSP nonce propagation, Supabase cookie refresh, role separation, manifest, Service Worker, Range playback, media upload/delivery and authenticated order flows need isolated browser QA.
7. **Vercel dashboard controls are not fully verified:** Root Directory `web/`, Ignored Build Step, current Git UI auto-deploy state and Deploy Hook settings were not exposed by the read-only project API. Source guards exist but do not prove dashboard configuration.
8. **Background work:** seven daily Cron definitions exist in `web/vercel.json`; confirm actual dashboard Cron inventory before any separately authorized Production release. Do not assume these Cron jobs run on Netlify.
9. **No first real activity yet:** wait for QA backup, reproducible schema, migrations, RLS/pgTAP role matrix, fixture safety and complete create → optional owner link → image upload → publish → public search/detail tests.

## 5. Recommended decision

- Keep Vercel as a **future candidate**, not the active migration target today.
- Keep Netlify’s existing private branch deployment unchanged as the temporary fallback, but do not assume it is cost-free or fully QA-verified.
- Do not upgrade Vercel, create a Preview, trigger a build, change DNS, promote Production, alter secrets, or change Supabase data until separately approved.
- If the owner later approves a private Preview, first verify commercial plan eligibility, Usage/spend controls, Vercel dashboard deployment locks and SSO, QA backup/schema/RLS gates, QA Service Role secret, and upload compatibility. Then request explicit authorization for exactly one protected Preview deployment.
- Production/public release requires a separate explicit owner request after end-to-end QA and rollback rehearsal.

## 6. Rollback plan (prepared only; not executed)

### A. Before any future Preview
1. Preserve the current Netlify private branch deployment and its URL as the fallback; do not delete the Netlify site or change its branch/visibility controls.
2. Record the exact source SHA, current provider settings, environment-variable names/scopes (never values), deployment IDs, and current Usage counters.
3. Verify that Preview is isolated to `eah-qa`; confirm a private QA backup, checksums and a tested restore procedure before any schema writes.
4. Ensure all migrations and upload changes are backward-compatible and tested on QA. Do not modify the primary EAH database as part of Preview setup.
5. Keep Vercel Git deployment guards and SSO protection enabled. Use only a manually authorized private Preview; do not enable Git auto-deploy.

### B. If the future Preview fails
1. Stop further Preview builds and do not promote or alias it.
2. Leave the existing Netlify private deployment untouched.
3. Capture build/runtime logs with secrets and personal data redacted; classify whether failure is build, environment, database, auth/RLS, storage, or routing.
4. Revert only the implicated source change on a dedicated reviewed commit/branch; do not rewrite shared history or change provider settings blindly.
5. Restore the QA database from its verified QA-only backup if a QA migration/data change caused the failure. Never restore QA data into Production.
6. Re-run the local/CI and QA checks before requesting another single Preview.

### C. If a future public cutover is separately authorized
1. Prepare a separate release checklist, DNS/alias change record, low-TTL plan where applicable, database compatibility window, storage continuity checks, and a known-good previous deployment.
2. Do not change DNS or aliases until the owner explicitly authorizes that exact cutover.
3. Keep the previous provider and its known-good deployment intact through the agreed observation window.
4. If the new public deployment fails, roll the production alias/DNS back to the recorded previous provider/deployment according to the approved change plan. Verify TLS, auth, APIs, media, search and order journeys after rollback.
5. Reconcile any database migrations separately. Prefer forward-compatible migrations; do not assume code rollback can reverse schema/data changes.
6. Close the incident only after monitoring, data integrity and all role-based journeys pass. This report does not authorize any of these actions.

## 7. Evidence and references

- Hosting policy: `docs/operations/HOSTING_POLICY.md`
- Vercel Preview setup: `docs/operations/VERCEL_PREVIEW_SETUP_2026-12-16.md`
- QA bootstrap status: `docs/operations/QA_PROJECT_BOOTSTRAP_2026-12-16.md`
- Resource budget: `docs/RESOURCE_BUDGET.md`
- Vercel Terms: https://vercel.com/legal/terms
- Vercel Pricing: https://vercel.com/pricing
- Vercel Fair Use: https://vercel.com/docs/limits/fair-use-guidelines
- Vercel Function limitations: https://vercel.com/docs/functions/limitations
- Netlify pricing: https://www.netlify.com/pricing/
- Netlify credit pricing: https://docs.netlify.com/manage/billing/billing-for-credit-based-plans/credit-based-pricing-plans/
- Netlify credit meters: https://docs.netlify.com/manage/billing/billing-for-credit-based-plans/how-credits-work/

## Review boundary

This document records read-only inspection on 16 December 2026. No Vercel or Netlify deployment, project-setting update, environment edit, plan upgrade, credit purchase, billing modification, DNS/domain change, Supabase write/migration, storage mutation or public release was performed.
