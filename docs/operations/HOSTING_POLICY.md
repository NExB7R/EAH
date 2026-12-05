# EAH temporary hosting policy — 2026-12-05

## Purpose
Use Netlify Free only as a temporary QA runtime while the platform is still pre-launch. Keep the existing Supabase project and data in place. Do not move production data or change the primary domain.

## Non-negotiable release controls
- No production deploys on Netlify or Vercel unless the owner explicitly requests a public release.
- No production deploy is authorized by this temporary hosting setup, by a successful build, or by the date-based reminder.
- Keep Vercel configured but do not trigger or promote a production deployment.
- Keep Netlify Deploy Previews disabled.
- Do not change DNS, primary domains, or public routing.
- Do not trigger paid upgrades or enable paid features.
- Do not add, print, commit, or share environment secrets in Git.

## Netlify configuration
- Application package/base directory: `web/`.
- Build command: `npm run build`.
- Next.js output directory: `.next`.
- Node.js build runtime: 22.
- Next.js runtime: use Netlify's automatically managed OpenNext adapter; do not pin an adapter version unless a verified compatibility issue requires it.
- `[context.production]` uses an ignore command that exits 0, which Netlify documents as skipping the build.
- `[context.deploy-preview]` is also skipped.
- `[context.branch-deploy]` is the only intended build context for temporary QA. The Netlify UI must allow only the dedicated `netlify-qa` branch.
- Do not enable branch deploys for all branches.

## Access/privacy gate
- Before enabling the QA branch deploy, set the Netlify project visibility to **Private**, covering production and previews/branch deploys.
- The account is on the Free plan and is used by one owner. Netlify documents that a private project on Free is visible only to its Team Owner.
- Do not treat an unlisted branch URL or a no-index header as access control. If Private visibility is unavailable or cannot be confirmed, do not create a live QA deploy.
- Never expose the QA URL publicly.

## Current state as of 2026-12-05
- GitHub repository: `NExB7R/EAH`; default branch: `main`.
- Netlify GitHub app access has been limited to the EAH repository.
- Netlify project setup was reached, but **Start building has not been approved or pressed**.
- `main` has a Next.js build configuration with production and Deploy Preview skip guards.
- A dedicated `netlify-qa` branch was created from `main` for the isolated QA deploy context.
- On `netlify-qa`, the same build command/output configuration exists. The branch deploy must remain disabled until project privacy and branch allowlisting are confirmed.
- Build/runtime secrets have not yet been entered into Netlify. Do not copy secrets into this document or Git.
- No Netlify build, deploy, production release, DNS change, or Supabase migration is authorized by this record.

## Temporary cost policy
- Stay on Netlify Free.
- Treat build activity, server execution, requests, and data transfer as metered credit usage.
- Prefer local checks and avoid repeated remote builds. Trigger only one deliberate QA build after all safety checks and environment variables are ready.
- Review remaining credits and activity after that test.

## Review date
On **2026-12-16**, review Netlify Free usage, QA results, and Vercel availability. Prepare a recommendation only. Do not perform any transfer, production deploy, promotion, DNS change, or public release without the owner's explicit request.
