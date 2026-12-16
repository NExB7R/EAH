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

Latest corrected source commit: `c9cbe5cc275cd40beba36147223dda31eb3e70e5`.

- `web/lib/supabase/preview-safety.ts` validates a canonical HTTPS Supabase URL and the exact QA project ref. It explicitly rejects the primary EAH Project Ref and all unknown/mismatched refs.
- The check is wired into Next.js config (build), Middleware, the session-aware Supabase client and Service Role client. A Preview with missing or incorrect QA variables must fail closed rather than connecting to Production.
- `SITE_URL` now uses `VERCEL_URL` in Vercel Preview rather than inheriting the Production canonical URL.
- Preview adds `X-Robots-Tag: noindex, nofollow, noarchive` and the public metadata indexing policy remains off.
- QA fixtures for buyer/merchant visitors are readable in Vercel only when the environment is Preview and the deployment Host, Supabase URL and exact allowed QA Project Ref all match. Existing admin/local preview rules remain unchanged. Netlify's exact private host stays as temporary fallback only.
- Unit regressions cover URL parsing, Project Ref allow-listing, production DB rejection, Preview canonical URL selection and fixture Host matching.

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

