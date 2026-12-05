# EAH temporary hosting policy — 2026-12-05

## Purpose
Use Netlify Free only as a temporary private QA runtime while EAH remains pre-launch. Keep the existing Supabase project and data in place. Do not move production data, change the primary domain, or introduce a public release.

## Non-negotiable release controls
- No Netlify Production publish or Vercel Production deployment unless the owner explicitly requests a public release.
- A successful build, a QA preview, or the 2026-12-16 review date does not authorize Production publishing.
- Keep Vercel configured but do not trigger, promote, or alias a Production deployment.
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
- The first import build ran in `production` context despite the repository ignore guard. UI branch controls are mandatory; do not rely on TOML comments or ignore configuration alone.
- The Netlify UI now has Production branch `netlify-prod-lock`; do not push or merge application changes to this inert branch.
- Branch previews are set to **Only the branches I choose**, with `netlify-qa` added as the sole permitted branch.
- Keep the site and previews Private.
- The owner confirmed enabling **Lock production deploys to Git**. This restricts the allowed source of Production publishing; it is not the same as disabling auto-publishing of Git Production deploys.
- The Manage summary still showed `auto publishing on`, while the site showed `Not published yet`. There is no published Production version to lock. The inert Production branch is therefore a required additional control; never push to it or press Publish.
- The owner confirmed Pull Request previews are now disabled.
- Simplify to a single application source branch: after the required QA environment variables are ready, change the sole allowed Netlify Branch preview from `netlify-qa` to `main`. Keep Production branch set to `netlify-prod-lock`; `main` will then build only as a private Branch Deploy, not as Production. Never select All branches.
- Do not synchronize or merge the stale `netlify-qa` branch into `main`; all application work remains on `main`. Retire `netlify-qa` only after the Netlify UI is confirmed to use `main` and a successful QA preview has been verified.

## Access, permissions, and secrets
- Dashboard verified: **Who can see it = Private · only you**; **Team permissions = Only you**.
- The Previews section also showed **Private · only you**.
- At last observation, Netlify showed Free plan and `0 of 300 credits used`; no environment variables had been configured.
- Required runtime environment inventory is in [NETLIFY_QA_ENVIRONMENT.md](./NETLIFY_QA_ENVIRONMENT.md). Actual values must be added only through Netlify's private Keys and secrets UI and scoped to `netlify-qa`.
- Never copy secrets into this document, Git, screenshots, or chat.
- Supabase remains the existing EAH project; no data migration or database modification is part of this hosting change.

## Build incident — 2026-12-05
- The owner pressed `Start building`; Netlify created Version 0 from `main`, in `production` context.
- Dependency installation and Next.js/Webpack compilation succeeded. The build failed during TypeScript validation with an unbound `growth` identifier in the analytics page and an incorrect assumption about the Supabase nested plan relation shape.
- GitHub Quality Gate run `47572385617` passed on the code commit containing the current source and environment-key changes: TypeScript, Webpack Build, ESLint, Prettier, Stylelint, QA fixture safety tests, unit tests, production dependency audit, Knip, and jscpd all succeeded. CodeQL `47572385537`, Invariants `47572385577`, and Context Map `47572385559` also passed.
- The RLS job in that Quality Gate was **skipped**, because no dedicated non-production Supabase database was configured. This is not an RLS pass; no migrations or database writes were run.
- The Netlify Branch Deploy has not yet been run on the current code. Source CI success does not authorize Publish or Production release.
- The detailed record is in [NETLIFY_BUILD_INCIDENT_2026-12-05.md](./NETLIFY_BUILD_INCIDENT_2026-12-05.md).
- No successful deploy or Publish action is evidenced. The site still showed `Not published yet`.
- The supplied build log does not establish actual credit consumption; review Usage/Activity before and after the next deliberate QA build.

## Branch state and next QA gate
- GitHub repository: `NExB7R/EAH`; default branch: `main`.
- Netlify's GitHub App is limited to the EAH repository.
- `netlify-qa` remains an older branch and was 29 commits behind `main` in the latest comparison. It is no longer the recommended long-term workflow.
- Do not merge `netlify-qa` into `main` or sync it forward. After the required Netlify environment variables are ready, replace `netlify-qa` with `main` in the sole allowed Branch previews list. Because Production remains `netlify-prod-lock`, Netlify treats `main` as a Branch Deploy context.
- Adding/switching the selected preview branch may trigger a new Branch Deploy. Do this only after all runtime variables are saved and reviewed. Then verify the resulting preview URL and branch SHA.
- Do not press Publish or promote the branch deploy to Production.

## Temporary cost policy
- Stay on Netlify Free.
- Netlify's current credit-based plan documentation says Branch Deploys and Deploy Previews themselves do not consume deploy credits; compute used by preview functions/server runtime is still metered. Review actual Usage/Activity rather than assuming every preview build is free in all respects.
- Avoid repeated remote builds. Run one deliberate QA build only after all privacy, branch, environment, and code checks are ready.
- Review remaining credits and Activity after that test.

## Review date
On **2026-12-16**, review Netlify Free usage, QA results, and Vercel availability. Prepare a recommendation only. Do not perform any transfer, Production deployment, promotion, DNS change, Supabase migration, or public release without the owner's explicit request.
