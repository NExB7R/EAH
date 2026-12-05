# Netlify initial build incident — 2026-12-05

## Scope and observed environment

- Project: `eah-app` (`eah-app.netlify.app`).
- Repository: `NExB7R/EAH`; initial Netlify build source: `main`.
- Build context reported by Netlify: `production`.
- Base directory: `web/`.
- Runtime: Node.js `v22.23.5`, npm `10.9.9`.
- Framework: Next.js `16.4.6`, Webpack build.
- Command: `npm run build`.

Dependency installation completed. Next.js compiled successfully with Webpack in 28.3 seconds. The build then failed during TypeScript validation; this was not a dependency-installation or Webpack compilation failure.

## Exact TypeScript failures from the supplied Netlify log

1. `web/app/admin/analytics/page.tsx`: TS2304, `Cannot find name 'growth'`, reported at lines 72, 78, 83, 84, 89, 95, 100, 105, 110, 116, 122, 127, 129, and 137. The page rendered growth metrics without binding the `growth` result from its `Promise.all` call.
2. `web/lib/data/growth-metrics.ts`: TS2352 at line 162, column 30. The generated nested Supabase relation could be an array, but the build snapshot cast it directly to a single plan object.

## Current source status at the latest review

- The analytics page binds `growth` as the eighth Promise.all result and passes `getGrowthMetrics(days)`. This correction was committed in `cb9c9e8e50caa2556f7c7a1f7bfc2d14c8d7f335`.
- The latest `main` source has since refactored growth metrics: business IDs are loaded in bounded pages, dependent demand/monetization queries are scoped to non-QA businesses, and plan relations are normalized as scalar-or-array types.
- `netlify-qa` was last verified at `f88533061d984bdb5d0fa1de77dadfc870a6af1a`. A later compare showed `main` 21 commits ahead before the final documentation updates in this review; re-run the compare immediately before synchronizing because `main` may continue to advance.
- GitHub Quality Gate run `47572385617` passed TypeScript and `Build (webpack)` on the code commit containing these source changes. ESLint, Prettier, Stylelint, QA fixture safety tests, unit tests, production audit, Knip, and jscpd also passed. CodeQL `47572385537`, Invariants `47572385577`, and Context Map `47572385559` passed.
- The same workflow's RLS job was skipped because no dedicated non-production Supabase database was configured. This is a skip, not a pass; no migrations or database writes were performed.
- A successful Netlify Branch Deploy is still pending. Keep the original Netlify incident open until one deliberate private QA Branch Deploy succeeds.
- The Netlify log did not expose the exact checked-out SHA for Version 0.

## Outcome and release state

- Netlify marked Version 0 as failed and displayed `Deploy preview failed`.
- The site subsequently showed `Not published yet`; no successful deployment or Publish action is evidenced.
- Dashboard settings later confirmed the site and previews as `Private · only you`, Production branch `netlify-prod-lock`, and the sole selected branch preview `netlify-qa`.
- Pull Request previews were still enabled in the latest screenshot and must be disabled before the next build.
- The owner confirmed enabling `Lock production deploys to Git`. The dashboard summary still showed `auto publishing on`; this setting is not the same as stopping auto-publishing from Git. The Production branch remains inert and must never receive application commits.
- The supplied log does not establish actual credit consumption. The dashboard later showed `0 of 300 credits used`; check Usage/Activity again before the next build.

## Required actions before a second build

1. Keep Publish disabled. Do not use the top-level Publish button.
2. Keep Production branch set to `netlify-prod-lock`; never push or merge to it.
3. Keep Branch previews restricted to the single `netlify-qa` branch.
4. Disable Pull Request previews.
5. Keep project and preview visibility Private.
6. Add reviewed runtime variables through Netlify Keys and secrets, scoped only to `netlify-qa`; see `NETLIFY_QA_ENVIRONMENT.md`.
7. `netlify-qa` remains at the older SHA `f88533061d984bdb5d0fa1de77dadfc870a6af1a`. Do not sync it until the previous gates are complete; compare it with the then-current `main` immediately before syncing because pushing to the enabled branch can automatically start a Branch Deploy.
8. After the gates are confirmed, sync the branch to the reviewed main SHA and allow one deliberate private QA Branch Deploy build. Do not publish or promote it to Production.

## Owner policy

No Netlify Production publish, Vercel Production deployment, DNS/domain change, Supabase migration, or public release is authorized by this temporary hosting work. Review the temporary hosting arrangement on 2026-12-16; that review is not an authorization to deploy or transfer.
