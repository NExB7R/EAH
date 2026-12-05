# EAH temporary hosting policy — 2026-12-05

## Purpose
Use Netlify Free only as a temporary private QA runtime while EAH remains pre-launch. Keep the existing Supabase project and data in place. Do not move production data, change the primary domain, or introduce a public release.

## Non-negotiable release controls
- No Netlify Production publish or Vercel Production deployment unless the owner explicitly requests a public release.
- A successful build, a QA preview, or the 2026-12-16 review date does not authorize Production publishing.
- Keep Vercel configured but do not trigger, promote, or alias a Production deployment.
- Keep Netlify Deploy Previews disabled.
- Never enable all-branch deployment. The only QA branch permitted is `netlify-qa`.
- Do not change DNS, primary domains, or public routing.
- Do not trigger paid upgrades or enable paid features.
- Do not add, print, commit, or share environment secrets in Git.

## Netlify build configuration
- Site name: `eah-app`; temporary site address: `eah-app.netlify.app`.
- Application base directory: `web/`.
- Build command: `npm run build`.
- Next.js output directory: `.next`.
- Node.js build runtime: 22.
- Use Netlify's automatically managed Next.js/OpenNext adapter; do not pin an adapter version unless a verified compatibility issue requires it.
- The repository contains production and Deploy Preview ignore guards. However, the first import build ran in `production` context, so the UI branch controls below are mandatory; do not rely on TOML comments or ignore configuration alone.
- Set the Netlify Production branch to the inert `netlify-prod-lock` branch and do not push updates to that branch.
- Configure Branch deploys to the single named branch `netlify-qa`; never select All.
- Keep Deploy Previews disabled.
- Keep the QA site/project visibility Private and verify that setting in Project configuration before enabling the QA branch deploy.

## Access and secrets
- The Netlify preview UI displayed a `Private` label, but project-level visibility must still be confirmed in settings.
- Do not treat an unlisted URL or a no-index header as access control.
- Runtime environment values must be added through Netlify's private environment-variable UI only after reviewing the required keys. Never put secret values in this document, Git, screenshots, or chat.
- Supabase remains the existing project; no data migration or database modification is part of this hosting change.

## Build incident — 2026-12-05
- The owner pressed `Start building`; Netlify created Version 0 from `main`, in `production` context.
- Dependency installation and Next.js/Webpack compilation succeeded. The build failed during TypeScript validation.
- The detailed record is in [NETLIFY_BUILD_INCIDENT_2026-12-05.md](./NETLIFY_BUILD_INCIDENT_2026-12-05.md).
- Current `main` contains the growth-result binding correction (commit `cb9c9e8e50caa2556f7c7a1f7bfc2d14c8d7f335`) and the current growth-metrics type accepts scalar and array Supabase relations. A successful Netlify rebuild has not yet verified these corrections.
- No successful deploy or Publish action is evidenced. The failed build did not produce a usable preview.
- The supplied log does not prove how many credits were consumed. Review Netlify Usage/Activity before authorizing another build.

## Branch state and next QA gate
- GitHub repository: `NExB7R/EAH`; default branch: `main`.
- Netlify's GitHub App is limited to the EAH repository.
- The original `netlify-qa` branch was found to be divergent and 27 commits behind `main`; it must be synchronized with the current `main` snapshot before any QA build.
- Branch deploys are off by default in Netlify. Enable only `netlify-qa` after confirming Private visibility, Production branch lock, and Deploy Previews disabled.
- Do not trigger another build until the branch and UI gates are all confirmed. The goal is one deliberate QA build, not repeated production attempts.

## Temporary cost policy
- Stay on Netlify Free.
- Treat build activity, server execution, requests, and data transfer as metered credit usage.
- Prefer local checks and avoid repeated remote builds. Trigger only one deliberate QA branch build after all safety and environment checks are ready.
- Review remaining credits and Activity after that test.

## Review date
On **2026-12-16**, review Netlify Free usage, QA results, and Vercel availability. Prepare a recommendation only. Do not perform any transfer, Production deployment, promotion, DNS change, Supabase migration, or public release without the owner's explicit request.
