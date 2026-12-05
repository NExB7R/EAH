# Netlify initial build incident — 2026-12-05

## Scope and observed environment

- Project: `eah-app` (`eah-app.netlify.app`).
- Repository: `NExB7R/EAH`; initial Netlify build source: `main`.
- Build context reported by Netlify: `production`.
- Base directory: `web/`.
- Runtime: Node.js `v22.23.5`, npm `10.9.9`.
- Framework: Next.js `16.4.6`, Webpack build.
- Command: `npm run build`.

The dependency installation completed. Next.js compiled successfully with Webpack in 28.3 seconds. The build then failed during the TypeScript check; this was not a dependency-installation, Next.js adapter, or Webpack compilation failure.

## Exact TypeScript failures from the supplied Netlify log

1. `web/app/admin/analytics/page.tsx`: TS2304, `Cannot find name 'growth'`, reported at lines 72, 78, 83, 84, 89, 95, 100, 105, 110, 116, 122, 127, 129, and 137. The page rendered growth metrics without binding the `growth` result from its `Promise.all` call.
2. `web/lib/data/growth-metrics.ts`: TS2352 at line 162, column 30. A Supabase nested relation can be an array, but the build snapshot asserted it as a singular plan object.

## Current source status

- The current `main` page binds `growth` as the eighth `Promise.all` result and calls `getGrowthMetrics(days)`. Commit: `cb9c9e8e50caa2556f7c7a1f7bfc2d14c8d7f335`.
- The current growth-metrics implementation uses the shared `PlanPriceRelation` type, which explicitly accepts a single relation, an array relation, null, or undefined. `hasPositivePaidPlanPrice` normalizes array relations before reading `price_egp`.
- The Netlify log supplied for this incident does not expose the checked-out commit SHA. The current source contains corrections for both reported error patterns, but a fresh typecheck/build has **not** been run to verify the correction.

## Outcome and release state

- Netlify marked Version 0 as failed and displayed `Deploy preview failed`.
- No successful deployment or Publish action is evidenced by the supplied log/screenshots.
- The preview UI displayed a `Private` label. Project-level visibility still needs to be verified in Netlify settings before any live QA branch deploy.
- The first build ran in `production` context. The log detects a custom ignore command but proceeds into the build; therefore the owner must also enforce the branch and build controls in the Netlify UI rather than relying only on comments or TOML intent.
- The supplied build log does not establish the number of credits consumed. Check Netlify usage/activity before the next build.

## Required actions before a second build

1. Keep Publish disabled; do not create another build merely to test the current source.
2. Change the Netlify Production branch to an inert branch named `netlify-prod-lock` (created from the current main snapshot and never updated).
3. Keep Branch deploys disabled until explicitly configured for the single branch `netlify-qa`; do not select All.
4. Keep Deploy Previews disabled and confirm project visibility is Private.
5. Bring `netlify-qa` up to the current `main` snapshot before its first QA build. At incident review, the branch had diverged and was 27 commits behind main.
6. Confirm required runtime environment variables in Netlify privately, without putting secret values in Git or this record.
7. Run one deliberate QA branch build only after these gates are confirmed. Do not Publish or promote it to Production.

## Owner policy

No Netlify Production publish, Vercel Production deployment, DNS/domain change, Supabase migration, or public release is authorized by this temporary hosting work. Review the temporary hosting arrangement on 2026-12-16; that review is not an authorization to deploy or transfer.
