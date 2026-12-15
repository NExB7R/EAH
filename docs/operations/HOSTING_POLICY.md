# EAH hosting and release policy — reviewed 2026-12-15

## Purpose and current state

EAH remains pre-launch. Netlify Free is the temporary, private QA runtime for the `main` branch. The owner-reported Vercel return date (15 December 2026, 00:00 Cairo) has passed. A read-only recheck confirms that the linked team remains on **Hobby**; the project API did not expose a reliable current pause flag. The latest deployment returned by the API is still a READY Production deployment from 14 November 2026, built from SHA `62e152d3a1d834416a4a307a279a9403298fb18f`, which is behind current main.

This recheck is not deployment permission. It does not authorize a Vercel build, Preview, Production deployment, migration, domain alias, DNS change, plan upgrade, or public launch. Current blockers are tracked in `docs/operations/VERCEL_MIGRATION_READINESS_2026-12-15.md`.

## Non-negotiable release controls

- Do not create, trigger, promote, alias, or roll back a public Production deployment on any provider unless the owner explicitly requests public release.
- Keep Vercel Git auto-deploy and GitHub Deploy Hooks disabled. The repository guard lives in `web/vercel.json` (`git.deploymentEnabled=false`, `github.enabled=false`).
- No Vercel CLI deploy, Preview, redeploy, manual deployment or test deployment. The project has a historical Hobby deployment-rate incident in addition to the current Fluid Active CPU pause.
- Do not create Vercel sandboxes or other billable resources as a substitute for local/CI testing.
- Do not upgrade a plan, enable paid add-ons, buy credits, enable auto-recharge, or alter billing.
- No DNS, domain, alias, custom-domain or public-routing changes.
- Do not mutate Supabase Auth, database, Storage, RLS, data or migrations as part of host preparation.
- Keep all real credentials out of Git, documentation, chat, screenshots and logs.

## Netlify temporary QA runtime

- Site: `eah-app`; private branch URL: `https://main--eah-app.netlify.app`.
- App root/build base: `web/`; build command: `npm run build`; output: `.next`; Node build runtime: 22.
- Repository config `netlify.toml` skips the `production` and `deploy-preview` contexts, while the intended QA source is `main` branch deploy only.
- The owner has confirmed the production branch lock `netlify-prod-lock`, private visibility (only the owner), and disabled pull-request previews. Recheck UI controls before any future provider setting change; never weaken the repository guard to force a build.
- Owner-provided 13 December log confirms a `branch-deploy` from `refs/heads/main`: Build ID `6b1dbd9292c0f358d66a3b11`, Deploy ID `6b1dbd9292c0f358d66a3b13`; Next.js 16.5.0 / Netlify Next runtime 5.16.10 built successfully, and the log reported `Site is live`. The log did not include the exact source SHA; it verifies build/deploy execution, not visual, auth, database or full runtime behavior.
- Keep `main` as the only permitted non-production branch. Do not use `netlify-qa` or `netlify-prod-lock` for application work.
- Before any additional Netlify build, compare the commit's changed paths with `web/` and the base config. Docs-only commits must use `[skip netlify]`; do not force-build when Netlify correctly reports no content change.
- Monitor Netlify credit usage and runtime compute independently; do not assume that a branch build or preview request is cost-free in every usage category.

## Vercel migration preflight

- Project: `eah`, team `eah-74a0`, project ID `prj_Wat1k5gK0vWXRi0n9bMhpQD20j9T`. Framework: Next.js. Project runtime setting observed via API: Node 24.x.
- Project response showed `live=false`; latest deployment returned by the read-only inventory was Production READY on 14 November 2026. No newer Vercel deployment was observed during the 13 December preflight.
- Keep Vercel deployment guards in `web/vercel.json`; do not rely on `live=false` alone as a release control.
- Dashboard Root Directory, Ignored Build Step, environment target scopes and some build settings were not returned by the read-only project response. Verify them in the dashboard before a separately approved deployment. Expected Root Directory is `web/`; `web/scripts/ignore-vercel-build.sh` exists but is not proven to be configured in the dashboard.
- A read-only environment inventory listed 35 variable records. No secret values were decrypted. `SUPABASE_SERVICE_ROLE_KEY` targets Production, Preview and Development; Preview/Development are blocked until an isolated QA project and dedicated QA service-role key are confirmed. Never expose the primary EAH Service Role key to a Preview or Development deployment.
- `NEXT_PUBLIC_SITE_URL` takes precedence over Vercel's system URL variables in application canonical URL construction. Verify its actual Production value and target scopes securely before deployment; do not print or paste the value into Git/chat.
- QA fixture display for buyer/merchant roles is explicitly bound to the exact private Netlify host in `web/lib/data/published-business-pool.ts`. A Vercel Preview will not inherit that access. Do not broaden the host allowlist or expose test fixtures on Vercel until an isolated QA environment and access policy are approved.
- Current source uses Node 24 in GitHub CI and Vercel, while Netlify builds on Node 22. Both satisfy Next.js 16's Node 20.9+ minimum. Keep the Vercel/CI match; do not change Node without a demonstrated incompatibility.
- Seven Cron definitions are present in `web/vercel.json`; all are daily. Three separate definitions call the review-reminder path at 10:00, 15:00 and 20:00 UTC. No Hobby schedule violation is confirmed; leave schedules unchanged pending product/behavior review.

## Resource and incident controls

- Distinguish the current Fluid Active CPU fair-use pause from the historical deployment-rate incident. Neither is proven to have caused the other.
- Historical repository records document a Hobby deployment-rate block after many branch previews and `main` pushes, plus a 3 November 2026 HTTP 402 `api-deployments-free-per-day` response. No Preview/redeploy/CLI deploy/Deploy Hook may be used as a diagnostic test.
- Global order housekeeping currently runs from buyer, merchant and admin page requests using Service Role. This is a potential Active CPU source, not a proven cause of the November pause. Do not remove it until a safe replacement preserves order delivery/reminder semantics and has concurrency/idempotency tests on isolated QA.
- See `docs/RESOURCE_BUDGET.md` and `docs/ERROR_REGISTER.md` for the evidence, scope and incident history.

## Verification boundaries

- GitHub quality, UI smoke, CodeQL and invariants passed on application SHA `63b5ca50908bfcc8aaa6aeddb4586b0d726dd526`.
- The database/RLS/pgTAP job skipped its DB checks because no dedicated non-production Supabase database is configured. Skipped is not pass.
- Browser visual/runtime QA on the private Netlify deployment remains open, including manifest response behavior and Service Worker activation/control.
- Authentication and real buyer/merchant/admin database journeys remain unverified against isolated QA.
- No Vercel build/deployment, manual workflow, secret change, DNS change, Supabase write or migration was performed during this preflight.

## Vercel guard verification status — 2026-12-13

- web/vercel.json received git.deploymentEnabled=false on 5 December 2026 at 19:55 UTC and github.enabled=false at 20:00 UTC (Deploy Hook guard).
- The latest deployment returned by Vercel is Production READY from 14 November 2026 at 22:02 UTC, source SHA 62e152d3a1d834416a4a307a279a9403298fb18f. No deployment after these guard commits proves that the repository settings were consumed.
- The Vercel project API response does not expose Root Directory or the current Git auto-deploy UI toggle. Expected Root Directory is web/, but it is not verified.
- Gate: before any post-unpause push or Vercel event, inspect the project dashboard and confirm Root Directory web/, Git auto-deploy disabled, and deployment hooks disabled. No deployment should be created just to test these controls.

## Commercial-use plan compliance — GO/NO-GO

- Vercel's current Terms of Service and Fair Use Guidelines restrict Hobby to personal/non-commercial use. The Guidelines describe commercial use broadly, including deployments used for financial gain by parties involved in producing the site. EAH is a business/discovery platform whose owner plans advertising and paid packages; do not treat Hobby as an approved public/commercial production target without written confirmation from Vercel for this exact use.
- The 15 December unpause only restores account access; it does not modify plan eligibility or authorize a deployment. Do not automatically upgrade to Pro or spend money. A paid Vercel plan requires explicit owner budget approval.
- Netlify's current official pricing/FAQ states that Free can be used for commercial projects within the plan's 300 monthly credit allowance, with no auto-recharge; usage exhaustion may pause the site. The existing private branch deploy proves the build works, not that the current credit balance can sustain production. Read actual Netlify Usage before approving a public launch.
- Therefore the migration target is **not yet approved**: either obtain written confirmation/compatible commercial Vercel plan approval, or keep/evaluate Netlify Free within measured credits, or select another commercially compatible host. Do not migrate production to Hobby by default.
- Official references: [Vercel Terms](https://vercel.com/legal/terms), [Vercel Fair Use](https://vercel.com/docs/limits/fair-use-guidelines), [Netlify Pricing](https://www.netlify.com/pricing/), [Netlify commercial-use FAQ](https://answers.netlify.com/t/can-i-use-netlifys-free-plan-for-commercial-projects/).

## Request payload compatibility — Vercel Function hard limit

- Vercel Functions currently enforce a 4.5 MB request-body limit. This limit applies to the entire incoming multipart request (including framing/metadata), before the route handler can apply its own limits. Requests exceeding it can receive 413 `FUNCTION_PAYLOAD_TOO_LARGE`.
- Current source permits larger bodies: `/api/orders/upload` accepts a file up to 5 MiB and declares `MAX_BODY_SIZE = 5 MiB + 256 KiB`; comment-image accepts request bodies up to 5.2 MiB and uses a 5 MiB default image limit; merchant/admin business image routes accept 5 MiB files plus 512 KiB overhead; `/api/ai/transcribe` accepts 10 MiB audio and 11 MiB request bodies. These exceed or can exceed Vercel's default 4.5 MB cap.
- Avatar upload is limited to 3 MiB plus multipart overhead and appears below the cap, but it still requires runtime validation. Order-attachment reads use a streaming proxy with Range support; confirm Vercel response-stream behavior and >4.5 MB playback during browser QA.
- Vercel documents a 20 MiB request-body Beta, but it requires 4 GB Performance memory. Hobby's function memory ceiling observed in plan docs is 2 GB, so this Beta is not a valid Hobby workaround.
- Preferred architecture candidate: signed direct uploads to an owner-approved S3-compatible object-storage target behind a provider-neutral storage adapter for large client files. The server must issue a narrowly scoped, short-lived signature (user/business folder, resource type, allowed format and max size), verify the provider's signed upload response and ownership, and only then create the existing order HMAC proof / persist records. Do not use unsigned presets or expose `CLOUDINARY_API_SECRET`. Preserve authenticated order assets, cleanup, rate limits, MIME/signature checks, ownership and idempotency.
- Alternative only if product owner accepts a size/quality change: pre-compress images and constrain total multipart body to a safe limit below 4.5 MB; re-evaluate audio capture and limits separately. Do not silently reduce current 5 MB/10 MB limits.
- No upload code has been changed and no live upload test was run. Treat Vercel transfer as blocked on a reviewed fix and isolated end-to-end QA.

## Next.js 16 middleware compatibility

- Current app has `web/middleware.ts` and no `web/proxy.ts`. Middleware applies nonce CSP and refreshes Supabase sessions on protected routes while running in the Edge runtime. Next.js 16 deprecates Middleware in favor of Proxy, whose Node.js runtime changes the execution model.
- Do not rename or port the file mechanically. Evaluate a dual-host adapter only after confirming Netlify runtime compatibility and testing CSP nonce propagation, Supabase cookie refresh, protected role routes, caching and static assets on isolated QA. Current Middleware stays unchanged.

## Storage-provider policy dependency

- Cloudinary is currently wired into image/audio upload, URL transformation, CSP and Service Worker paths, but `docs/PALESTINE_POLICY.md` classifies its replacement as P0 and temporary-only. Do not deepen Cloudinary coupling by implementing new direct-upload functionality to Cloudinary as the migration fix.
- The storage destination is not yet approved. Garage and SeaweedFS are research candidates only; both require ownership/region/security/backup/restore/cost and operational review. Implement upload compatibility through a provider-neutral adapter and an owner-approved S3-compatible target only after selection.
- Preserve existing Cloudinary URLs during the transition until assets and all stored references have migrated and rollback is tested. No bucket creation, asset transfer, new storage vendor, credentials or DNS changes in this preflight.

## Vercel return recheck — 15 December 2026

- Read-only Vercel API confirms team `eah-74a0` remains on Hobby; project `eah` is linked to `NExB7R/EAH`. The returned latest deployment is READY but dates to 14 November 2026 and uses SHA `62e152d3a1d834416a4a307a279a9403298fb18f`, while current main is `dd5e62950621b9b5d00fec113a5c33aa9f77444d`.
- The environment inventory contains 35 records / 20 unique keys. No secret values were decrypted. `SUPABASE_SERVICE_ROLE_KEY` is targeted to Production, Preview and Development; the values were not compared, so non-production isolation is unverified and Preview/Development remain blocked pending dedicated QA credentials. `NEXT_PUBLIC_SITE_URL` targets Preview and Production and currently resolves to `https://eah-sq.vercel.app` in both scopes.
- Root Directory and Ignored Build Step could not be verified through the read-only API. The Git deployment lock exists in `web/vercel.json`, but no post-guard deployment proves its live dashboard state. Keep auto-deploy and Deploy Hooks off.
- Current source upload caps exceed the 4.5 MB Vercel Function request limit on order, comment, activity-image and transcription routes. The 20 MiB beta needs 4 GB Performance memory and Node runtime; it is not available on Hobby, and current Middleware is Edge-based. No upload fix or beta opt-in has been approved.
- The seven current Cron definitions are daily and within the documented 100/project definition limit. They do not replace page-triggered global order housekeeping; moving those operations off page requests needs a cadence that preserves delivery timing and atomic reminder claims.
- The code-level Quality Gate/CodeQL/Invariants/Context Map/Public UI Smoke results are recorded in the migration readiness report. RLS/pgTAP remains skipped, not passed.
- No deployment, environment edit, project setting, billing action, DNS, database write, migration or provider-object operation was performed in this recheck.

See `docs/operations/VERCEL_MIGRATION_READINESS_2026-12-15.md`.
