> **HISTORICAL INCIDENT — CURRENT BRANCH-DEPLOY CONTEXT LATER CONFIRMED (2026-12-13).**
> The 6 December log correctly documents why that specific run was classified as `production` and skipped by the guard. The owner-supplied 13 December log later shows `Context = branch-deploy` for `refs/heads/main`, a successful Next.js build and `Site is live`. The context issue is therefore resolved for that later run. Keep the guards/settings; do not repeat a build merely to prove this. Runtime/browser/DB QA remains open.

---

# Netlify build skip incident — 2026-12-06

## Evidence supplied from the Netlify build log

- Build image: `cdb71eab71173d28b26d5f9d68e802b5745d1a21` (`noble-new-builds`).
- Buildbot: `1dbc0e4c8e6a29008dcbbdd29eb035808952f8db`.
- Dependency cache retrieval failed; Netlify continued and cloned the repository. This cache miss is not the cause of the skipped build.
- Git reference: `refs/heads/main`.
- Base directory: `web`.
- Publish directory: `web/.next`.
- The build log reported a no-content-change cancellation, then identified a custom ignore command:
  `echo 'EAH Production deployment is locked by owner policy.' && exit 0`.
- Netlify explicitly reported: `User-specified ignore command returned exit code 0. Returning early from build.`

## Confirmed root cause

The command comes from the repository's `[context.production]` block in `netlify.toml`. Netlify's documented ignore-command contract is:

- Exit code `0`: stop/skip the build.
- Exit code `1`: continue with the build.

Therefore Netlify treated this `main` deployment as `production`, applied the production safety guard, and skipped the build before `npm run build`, dependency installation for the application, Next.js compilation, TypeScript validation, or the Next.js adapter ran. This log is not evidence of a Next.js build failure and is not evidence of a successful deployment.

The no-content-change message and cache miss are separate log events. The final explicit reason for returning early is the custom ignore command's zero exit code.

## Why this matters

Netlify defines `production` as a deploy from the production branch configured in the Netlify UI. A branch deploy is a deploy from a non-production branch with Branch Deploys enabled. The log shows that the intended QA source branch `main` was processed in production context at the time of this run.

The repository policy intends:
- Production branch: `netlify-prod-lock` (inert; never push application commits to it).
- Sole Branch Deploy allowlist: `main`.
- Pull Request previews: disabled.
- Site and preview access: private / owner-only.
- No Publish button, Production promotion, DNS changes, paid upgrades, or Vercel Production deployment.

The previous hosting notes recorded those settings as configured, but this actual build log conflicts with that record. The live Netlify UI state must be checked and corrected; repository TOML cannot override the fact that Netlify classified this run as production.

## Safe corrective action

In Netlify, open:

`Project configuration → Developer settings → Continuous deployment → Branches and deploy contexts → Configure`

Verify the effective values, save, and re-check the deploy context before any retry:

1. Production branch is exactly `netlify-prod-lock`.
2. Branch Deploys are restricted to the single branch `main`; do not choose All branches.
3. Pull Request Deploy Previews remain disabled.
4. Project and preview visibility remain Private / only you.
5. Core runtime variables remain scoped to `branch-deploy` and secret server-side values remain marked secret.

Do not remove or weaken the `[context.production]` ignore guard to force a build. Do not change the production branch to `main`, do not press Publish, and do not promote a Branch Deploy.

That acceptance criterion was met for the 2026-12-13 Branch Deploy context/build evidence. The exact SHA was not present in the supplied log. Do not run another build solely for confirmation; use the existing private deployment for read-only runtime/browser validation.

## Current application-source verification

- The application code is on GitHub `main`; latest code changes include resilient homepage loading and a useful directory state when there are no eligible public activities.
- GitHub Quality Gate, CodeQL, Invariants and Context Map passed on code SHA `d19cab75b652c1e14ccf6846ef39b3ea92914b3b`.
- The Quality Gate ran Webpack build and TypeScript successfully, QA fixture safety tests, 412 Vitest tests across 72 files, and production dependency audit with 0 vulnerabilities.
- The separate RLS/pgTAP job completed without failures but skipped actual database tests because there is no dedicated non-production Supabase database. It is not an RLS pass.
- This GitHub CI result does not substitute for a successful Netlify Branch Deploy or browser verification.

## Safety

No Netlify production setting was changed through this session. No secrets were read or changed. No Supabase data, Auth, Storage, Schema, grants, RLS, or migrations were modified. No deployment was triggered by the repository connector.
