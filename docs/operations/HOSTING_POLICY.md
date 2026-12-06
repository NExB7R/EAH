# EAH temporary hosting policy — 2026-12-06

## Purpose
Use Netlify Free only as a temporary private QA runtime while EAH remains pre-launch. Keep the existing Supabase project and data in place. Do not move production data, change the primary domain, or introduce a public release.

## Non-negotiable release controls
- No Netlify Production publish or Vercel Production deployment unless the owner explicitly requests a public release.
- A successful build, a QA preview, or the 2026-12-16 review date does not authorize Production publishing.
- Keep Vercel configured but do not trigger, promote, or alias a Production deployment.
- Never enable all-branch deployment. The only QA Branch Deploy permitted is `main`.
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
- The intended Branch deploy allowlist is **Only the branches I choose**, with `main` as the sole permitted branch. The Netlify dashboard still needs this selection changed from the previously observed `netlify-qa` entry.
- Keep the site and previews Private.
- The owner confirmed enabling **Lock production deploys to Git**. This restricts the allowed source of Production publishing; it is not the same as disabling auto-publishing of Git Production deploys.
- The Manage summary still showed `auto publishing on`, while the site showed `Not published yet`. There is no published Production version to lock. The inert Production branch is therefore a required additional control; never push to it or press Publish.
- The owner confirmed Pull Request previews are now disabled.
- Keep a single application source branch. The repository now sets `NEXT_PUBLIC_SITE_URL=https://main--eah-app.netlify.app` in the `main` Netlify context and adds `X-Robots-Tag: noindex, nofollow, noarchive` to non-production Netlify responses. Once required runtime variables are saved, change Netlify's sole allowed Branch Deploy from `netlify-qa` to `main`. Keep Production branch `netlify-prod-lock`; do not select All branches.
- Do not synchronize or merge the stale `netlify-qa` branch into `main`; all application work remains on `main`. Retire `netlify-qa` only after the Netlify UI is confirmed to use `main` and a successful QA preview has been verified.

## Access, permissions, and secrets
- Dashboard verified: **Who can see it = Private · only you**; **Team permissions = Only you**.
- The Previews section also showed **Private · only you**.
- At last observation, Netlify showed Free plan and `0 of 300 credits used`; no environment variables had been configured.
- Required runtime environment inventory is in [NETLIFY_QA_ENVIRONMENT.md](./NETLIFY_QA_ENVIRONMENT.md). Actual secret values must be added only through Netlify's private Keys and secrets UI and scoped to the `main` branch context.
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
- `netlify-qa` is an older branch and is no longer the deployment source. Do not merge it into `main` or sync it forward.
- The only Branch Deploy to configure is `main`; Production remains `netlify-prod-lock`. Netlify's documented URL pattern gives `https://main--eah-app.netlify.app`.
- Adding/switching the selected preview branch may trigger a new Branch Deploy. Save and review all runtime variables first, then switch the allowlist to `main` and verify the deployed URL and exact branch SHA.
- Do not press Publish or promote the branch deploy to Production.


## Preview indexing guard — 2026-12-06
- Netlify Branch Deploys do not automatically receive `X-Robots-Tag: noindex`; `web/next.config.ts` now adds `noindex, nofollow, noarchive` whenever `NETLIFY=true` and `CONTEXT` is not `production`.
- Keep Netlify project and preview visibility at **Private · only you**. The response header is defense-in-depth, not a replacement for access control.
- `netlify.toml` sets the stable canonical URL only for the `main` Branch Deploy context. This is not a secret and does not configure runtime credentials.

## Temporary cost policy
- Stay on Netlify Free.
- Netlify's current credit-based plan documentation says Branch Deploys and Deploy Previews themselves do not consume deploy credits; compute used by preview functions/server runtime is still metered. Review actual Usage/Activity rather than assuming every preview build is free in all respects.
- Avoid repeated remote builds. Run one deliberate QA build only after all privacy, branch, environment, and code checks are ready.
- Review remaining credits and Activity after that test.

## Review date
On **2026-12-16**, review Netlify Free usage, QA results, and Vercel availability. Prepare a recommendation only. Do not perform any transfer, Production deployment, promotion, DNS change, Supabase migration, or public release without the owner's explicit request.


## Verified contradiction from the 2026-12-06 Netlify log

- The latest supplied log processed refs/heads/main in production context and executed the [context.production].ignore command, returning 0. Netlify explicitly said it was returning early from the build. No app build ran.
- This contradicts the earlier record that netlify-prod-lock was the Production branch while main was enabled only as a Branch Deploy. The log is current execution evidence; the UI state must be re-opened and verified rather than trusting the prior record.
- Do not remove or weaken the production ignore guard to force a build. The safe fix is to make the Netlify UI Production branch exactly netlify-prod-lock and allow only main as Branch Deploy.
- After saving, require a new deploy log that explicitly uses branch-deploy context and successfully runs npm run build. Do not click Publish or promote the deploy.
- Detailed incident: NETLIFY_BUILD_SKIP_INCIDENT_2026-12-06.md.

## Runtime secrets are distinct from build secrets — 2026-12-06

- A prior check of `env:list --context branch-deploy --scope builds --json` confirmed key availability to Builds only. It did not verify runtime Functions access.
- Netlify documentation states that serverless Functions/Netlify Server need environment variables in the `Functions` scope; `Builds` alone is available only during build. Netlify docs currently list granular scopes as a Pro/Enterprise feature, while EAH is intended to remain on Free.
- For EAH, the three server keys (`SUPABASE_SERVICE_ROLE_KEY`, `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`) must be available to the Functions runtime and remain secret. The two `NEXT_PUBLIC_SUPABASE_*` values and `NEXT_PUBLIC_SITE_URL` need build scope. If the Free UI offers only default all-scope variables, use that for the private `branch-deploy` context; do not upgrade the plan to gain granular scopes.
- Do not treat a successful build as runtime proof. The next approved private Branch Deploy must also verify read-only Supabase access and an Upstash-backed guarded request before E2E work. Do not call write operations during this check.
- Official Netlify documentation: Environment Variables Overview, Environment Variables and Serverless Functions, and Build Environment Variables.