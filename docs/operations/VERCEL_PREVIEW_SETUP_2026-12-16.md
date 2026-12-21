## Vercel legacy deployment and alias recheck — 21 December 2026

- The current project API reports `live=false` and SSO protection enabled for `all_except_custom_domains`.
- No Preview deployments are returned for the project.
- One old deployment still exists with target `production`: deployment ID `dpl_BQXxyVzXpPFKDusQYAR2krW5mU8e`, source branch `main`, SHA `62e152d3a1d834416a4a307a279a9403298fb18f`, created **14 November 2026**, state READY.
- Three non-deleted aliases currently point to that old deployment: `eah-sq.vercel.app`, `eah-eah-74a0.vercel.app`, and `eah-git-main-eah-74a0.vercel.app`. The project API says SSO protects all deployment types except custom domains; access was not separately tested. An old share-link bypass on `eah-sq.vercel.app` has an expiry timestamp in November and is not current.
- The Vercel project API's `live=false` flag is not proof that the old deployment or aliases were deleted. Do not state that no Production deployment exists; state that no new Production deployment has been created and the only listed current Production target is stale and SSO-protected by project configuration.
- The alias inventory also includes three older Dependabot/hotfix branch alias records. Do not delete aliases or deployments during pre-launch preparation without owner approval and a clear retention need.
- This check was read-only. No deployment, alias, SSO, password, domain, DNS, or project setting was changed.

## Current Hobby prototype interpretation — 21 December 2026

- Vercel Terms last updated 19 October 2026; Section 4 limits Hobby to personal or non-commercial use: https://vercel.com/legal/terms
- Vercel Pricing describes Hobby as personal/non-commercial, with Pro designed for professionals, freelancers and businesses: https://vercel.com/pricing
- An official Vercel staff accepted answer says Hobby can be used to try ideas/build a prototype, but once it becomes commercial — including when the owner intends to charge users — it should move to Pro: https://community.vercel.com/t/is-hobby-plan-suitable-for-a-saas-prototype/7205
- This distinction does not approve an EAH deployment on Hobby: EAH's established plan includes ads and paid packages. Unless Vercel gives written confirmation that this exact private pre-launch staging use is permitted, do not create a Vercel Preview on Hobby. The private label alone does not override commercial eligibility.
- The owner does not need to cancel or downgrade; the team is already Hobby/free. Do not upgrade or incur charges without explicit budget approval.
## Updated Hobby / prototype eligibility interpretation — 21 December 2026

- Vercel Terms of Service, last updated **19 October 2026**, Section 4 says the Hobby plan may only be used for personal or non-commercial use: https://vercel.com/legal/terms
- The current Vercel Pricing page repeats that Hobby is for personal, non-commercial use, while Pro is intended for professional developers/freelancers/businesses: https://vercel.com/pricing
- A Vercel staff accepted answer in the official community clarifies that Hobby can be used to try ideas/build a non-commercial prototype, but the project should move to Pro as soon as it becomes commercial — including when the owner intends to charge users: https://community.vercel.com/t/is-hobby-plan-suitable-for-a-saas-prototype/7205
- EAH's established product direction includes advertising and paid packages. Therefore, do not assume that calling the Vercel target a private Preview or a pre-launch staging environment makes this particular use eligible for Hobby. The safe gate is written confirmation from Vercel for the exact pre-launch private use, or an eligible paid plan before deploying EAH.
- No deployment was created and no paid plan was activated in this review. The project remains intentionally deployment-locked.
## Latest Vercel-only / Preview hold recheck — 21 December 2026

**Owner request:** keep EAH on the free tier before launch, use a private Preview rather than public Production, and subscribe before the eventual Production launch.

### What the connected account currently shows

- The EAH team `eah-74a0` is already on Vercel **Hobby**. It is the free plan; no downgrade or cancellation is necessary.
- The linked project is `eah` (`prj_Wat1k5gK0vWXRi0n9bMhpQD20j9T`), framework Next.js, Node 24.x. Vercel reports `live=false`.
- No Vercel Preview deployments are currently listed.
- The latest listed Production deployment is an old deployment from **14 November 2026**, built from SHA `62e152d3a1d834416a4a307a279a9403298fb18f`. No new Production or Preview was created in this recheck.
- SSO protection is enabled for `all_except_custom_domains`. Keep it enabled for private review.
- The project environment inventory was read without decrypting secret values. Preview has QA Supabase URL, publishable key and `EAH_QA_ALLOWED_PROJECT_REF`; the Production Supabase Service Role key is scoped to Production only and is absent from Preview. The QA-only Service Role key is still missing.
- Preview records also exist for Cloudinary, Upstash, Turnstile and OpenRouter. Their values were not compared, so do not assume those services are isolated from Production or safe to use in Preview.

### Deployment lock already present in source

The current `main` version of `web/vercel.json` contains:

- `git.deploymentEnabled: false` — disables automatic Git deployments for all branches.
- `github.enabled: false` — deprecated, but Vercel documents that this also disables GitHub deployments regardless of the GitHub App connection.

Therefore source configuration currently blocks both Preview and Production Git-triggered deployments. Do not remove either lock or push a Preview-enabling change until the plan/policy, QA database and environment prerequisites are resolved. Vercel documents that `git.deploymentEnabled` can later be narrowed to selected branches, allowing an explicit Preview branch while keeping `main` disabled; see [Git Configuration](https://vercel.com/docs/project-configuration/git-configuration).

### Important Hobby policy boundary

Vercel's current [Terms of Service](https://vercel.com/legal/terms) say Hobby Services may only be used for personal or non-commercial use. EAH is being developed as a discovery/marketing product with intended advertising and paid packages. The terms do not state a clear exception for a private pre-launch Preview of a future commercial service. Do not create an EAH deployment on Hobby unless Vercel confirms in writing that this exact private pre-launch use is allowed. Otherwise, keep free local/CI development and wait for an eligible subscription before the first Vercel Preview. The user has said a subscription is planned before Production; this does not itself authorize a commercial Hobby Preview.

### Ordered path to a private Preview, then Production

1. Keep Hobby as-is; no payment or plan change is required now.
2. Obtain Vercel's written answer for private pre-launch Preview on Hobby, or activate a commercially eligible plan later with explicit budget approval.
3. Complete the isolated QA project's secure SQL access, verified private backup/restore and canonical schema baseline; then run approved QA-only database security checks.
4. Add the dedicated QA `SUPABASE_SERVICE_ROLE_KEY` directly in Vercel Preview scope only. Never copy the Production key. Verify Preview values for Cloudinary, Upstash, Turnstile and OpenRouter are separate/safe before using those capabilities.
5. Keep Git auto-deployment locked until the exact Preview branch and deployment settings are reviewed. When authorized, allow only the selected private Preview path; keep `main` excluded from automatic Production deployment.
6. Create one protected private Preview only after the user explicitly authorizes it. Verify its environment, host, QA database, uploads and role boundaries.
7. Production is a later, separate release: subscription/plan eligibility, separate environment settings, full QA, final data cleanup and explicit public-launch approval are all required.

### Repository synchronization note

The owner reported local `main` and its locally cached `origin/main` at `ed2206cc68f0af3908319050600162565abc6cee`. GitHub currently reports remote `main` at `a38d9a729ce87110459d5837b90af3f8a46ed893`; the former commit is an ancestor and is **111 commits behind** that remote checkpoint. The previous `git status` compared two local references; it did not fetch GitHub. Run `git fetch origin --prune` to refresh the tracking reference, inspect status, then fast-forward only after the expected result is confirmed.

**Actions taken in this recheck:** read-only inspection only. No deployment, plan/billing change, project setting, environment variable, secret, domain, DNS or database change was made.

---

# Vercel-first private Preview setup — 16 December 2026

## Owner direction and release lock

The owner selected Vercel as EAH's primary intended private Preview host. Netlify is only a temporary fallback.

EAH is a commercial discovery/marketing product. Vercel's current Terms state that Hobby is for personal/non-commercial use only. Therefore an EAH Preview deployment is not allowed on the current Hobby team; the team must be on an eligible Pro or Enterprise plan first. No subscription, billing, trial or deployment action was made. A private Preview still requires explicit owner authorization. Production/public release is a separate authorization.

References: [Vercel Terms of Service](https://vercel.com/legal/terms), [Vercel Pricing](https://vercel.com/pricing).

## Current Vercel project

- Project: `eah` (`prj_Wat1k5gK0vWXRi0n9bMhpQD20j9T`)
- Team: `eah-74a0` (`team_UtR0uW1NJ2xDMLQNLB8KTBA4`)
- Plan: Hobby (not eligible for commercial Preview/Production)
- Framework/runtime: Next.js, Node 24.x
- SSO protection: enabled for all deployments except custom domains; retain this protection.
- Git auto-deploy: repository guard remains disabled (`web/vercel.json`). No Vercel build, Preview or Production deployment was created.
- Latest existing deployment remains stale Production from 14 November 2026 (SHA `62e152d3a1d834416a4a307a279a9403298fb18f`). No new deployment exists from the current work.

## Environment scopes verified and changed

The environment inventory was reviewed without decrypting secret values. The four original Production settings are now scoped to Production only:

- `SUPABASE_SERVICE_ROLE_KEY`
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
- `NEXT_PUBLIC_SITE_URL`

The existing Production values were not read or changed. The first three cannot be inherited by Preview or Development now.

Preview-only variables were configured for the isolated Supabase QA project:

- `NEXT_PUBLIC_SUPABASE_URL` → `https://qtuiklyvlboazwcgyvoz.supabase.co`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` → publishable key belonging to `eah-qa`
- `EAH_QA_ALLOWED_PROJECT_REF` → `qtuiklyvlboazwcgyvoz`

These have Preview target only. They are not branch-pinned because Vercel currently designates `main` as its Production branch and rejected branch-pinning Preview variables to `main`. Git-triggered deployment remains disabled; this is not permission to deploy.

**Missing variable:** the QA server-side Service Role/secret key has not been added. The owner must copy the dedicated QA project's server key directly from the `eah-qa` Supabase dashboard into Vercel Project → Settings → Environment Variables with key `SUPABASE_SERVICE_ROLE_KEY`, type Sensitive/Encrypted, Preview target only. Never use the primary EAH Production key. Do not paste the key into chat, documentation or Git.

Other Provider Preview variables (Upstash, Cloudinary, Turnstile, OpenRouter) have separate Preview records from Production, but their values have not been compared. Verify that they are safe/dedicated before testing those capabilities.

## Application protections added

Latest corrected source commit: `902cfcac87dec8a58bd20cb36b6c0dfada5a57b3`.

- `web/lib/supabase/preview-safety.ts` validates a canonical HTTPS Supabase URL and the exact QA project ref. It explicitly rejects the primary EAH Project Ref and all unknown/mismatched refs.
- The check is wired into Next.js config (build), Middleware, the session-aware Supabase client and Service Role client. The build also requires `SUPABASE_SERVICE_ROLE_KEY` to exist in Preview; runtime repeats that guard. A Preview with missing or incorrect QA variables must fail closed rather than connecting to Production. The QA-only Service Role key is still absent from Vercel and must be entered by the owner directly in Vercel's Preview secret UI.
- `SITE_URL` uses `VERCEL_URL` in Vercel Preview, not the Production alias. Admin Settings displays the actual `Preview` environment and deployment URL.
- CSP `img-src`/`connect-src`, Next.js remote image host and Service Worker public-image cache now derive the Supabase host from the configured URL, so QA media and auth/network access do not silently point at the Production host. Server Action allowed origins in Preview omit Production aliases and use the current Preview host.
- Preview adds `X-Robots-Tag: noindex, nofollow, noarchive`; public metadata indexing remains off.
- Buyer/merchant QA fixtures are readable in Vercel only when environment=Preview, deployment Host, Supabase URL and exact allow-listed QA Project Ref all match. Netlify's exact private host stays as temporary fallback only.
- Regression coverage includes URL parsing, Project Ref allow-listing, production DB rejection, missing QA service-key rejection, Preview canonical URL selection and fixture Host matching.

### Latest CI validation on 16 December 2026

Source SHA: `902cfcac87dec8a58bd20cb36b6c0dfada5a57b3`.

- Quality Gate: **PASS** — TypeScript, ESLint, Prettier (changed files and repository baseline), Stylelint, webpack build, QA fixture safety tests, **146 Vitest files / 830 tests**, production npm audit threshold (`high`), Knip and jscpd all passed.
- Public UI Smoke: **PASS — 23/23 Playwright tests** without a database, covering public routes, graceful no-database behavior, PWA manifest and responsive overflow.
- CodeQL, Invariants and Context Map: **PASS**.
- RLS/pgTAP: **SKIPPED**, because no dedicated non-production `SUPABASE_DB_URL` is configured and the new QA project still has no application schema. This is not a pass.
- Dependency warning: `semver` 7.8.5 under `@serwist/next` is affected by a newly published moderate ReDoS advisory (GHSA-rfgr-cjwv-66j6 / CVE-2026-137201); patched semver is 7.8.6. npm's automatic force-fix proposes changing `@serwist/next` to 9.2.3, a breaking downgrade, so the project lockfile was not changed blindly. Resolve with a compatible tested `@serwist/next` release or a reviewed npm override before launch.


## Business-image compatibility with Vercel Functions — 16 December 2026

Vercel's default Function body limit is 4.5 MB. The activity-image UI previously sent the full selected 5 MiB file through a Next.js Function, which could be rejected with 413 before route validation.

- Users can still select a source image up to 5 MiB.
- Files above 3.75 MiB are decoded in the browser and re-encoded to WebP using bounded quality/dimension attempts, capped at 2048 px. Re-encoding removes EXIF/GPS metadata.
- Prepared image output is at or below 3.75 MiB. Admin/merchant upload routes accept a maximum file of 4 MiB and a multipart body of at most 4.25 MiB, preserving headroom below the 4.5 MB Function cap.
- Admin single-image, admin gallery/menu and merchant logo/cover components use the shared preparation helper. Server-side MIME signature detection, exact ownership checks, rate limiting, Cloudinary signing, media compare-and-set behavior and persistence confirmation remain in place. Cloudinary and its credentials were not changed.
- Admin URL-paste uploads remain server-to-server and retain their independent 5 MiB remote-image limit.

Validated on source commit a7a81c4a5385d29adcb9f152105b9342eafac690:
- Quality Gate PASS, including build, QA fixture safety and 147 Vitest files / 838 tests. The full dependency-tree audit now reports 0 vulnerabilities (0 critical/high/moderate/low); production-only audit passes; npm audit fix dry-run proposes 0 package changes.
- Public UI Smoke PASS — 23/23.
- CodeQL, Invariants and Context Map PASS.
- RLS/pgTAP remains SKIPPED, not passed, because the isolated QA project has no application schema and no CI DB connection.

This only addresses public business-image uploads. The 5 MiB order-attachment, 5 MiB comment-image, and up-to-10-MiB transcription/voice flows remain potentially larger than Vercel's 4.5 MB Function limit. They still require a separately reviewed signed direct-upload or provider-approved design before those capabilities can be accepted on Vercel.

## QA database is not yet ready for Preview

The `eah-qa` project exists and is `ACTIVE_HEALTHY`, but its `public` application schema is empty. There is no verified private backup or restore drill. The repository's 137 SQL files are split across two paths and no canonical empty-project schema bootstrap exists. Do not run migrations alphabetically or mistake the CI security patch list for a full baseline.

Before Preview/runtime QA:

1. Create a private QA-only database dump with manifest and SHA-256 checksums from a trusted local environment, then document the restore boundary.
2. Reconcile the full SQL history by dependency, intended order, class (baseline/patch/one-off), applied-state evidence and test mapping.
3. Establish a repeatable empty-database EAH application schema; apply the required migrations on QA only.
4. Run the full pgTAP/RLS role matrix (anon, non-owner authenticated, owner, admin and service role); then install fixture registry and seed only after the runbook's gates pass.
5. Add the QA-only Service Role key to Vercel Preview scope.
6. After the owner activates Pro/Enterprise, obtain explicit authorization for one protected private Vercel Preview deployment and test the app.

## First real activity readiness

**Not ready yet.** The application code supports admin creation as an unpublished draft, optional linking to one existing buyer/merchant account, and runtime checks for the owner-link migration marker. But the complete database/role flow is not yet proven on QA. The first real activity must wait until schema/RLS tests and the end-to-end create → optional owner link → upload media → publish → public search/detail journey pass in isolated QA.

