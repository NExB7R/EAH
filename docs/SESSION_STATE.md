# EAH — Canonical Session State

> **The only current operational status snapshot.** Refresh this file whenever verified status, evidence, blockers, hosting, database, ownership or the next safe action changes. Do not create parallel session summaries.

**Snapshot date:** 21 December 2026  
**Snapshot basis:** GitHub main `24b16ec42e917026d389a592f443da6805a20eca` before this documentation-only state refresh; latest application/UI source checkpoint `126f07eac806953dcbd631984bbb8e6bf15f012d`. Live local HEAD from the bootstrap always takes precedence.  
**Release decision:** **NO-GO** — no first real activity, Production migration, public launch or Vercel Preview.

The current repository HEAD is dynamic. Start with node scripts/session-start.mjs; never assume this snapshot SHA remains current.

## 1. Product and working contract

EAH is a pre-launch Egyptian local discovery and marketing platform, starting from Shebin El-Qanater and nearby villages. It is Arabic-first, RTL, mobile-first and covers local activities beyond restaurants.

The only registered user roles and display names are:

| Display name | Stored role |
|---|---|
| الأدمن | super_admin |
| البايع | merchant |
| المشتري | customer |

A visitor is an access state, not a fourth role. Activity ownership, account standing, verification, subscription, publication and order eligibility are separate facts. Admin-created activities may be ownerless; linking an existing account is optional.

## 2. Latest verified source and CI snapshot

**Remote main at verification:** `24b16ec42e917026d389a592f443da6805a20eca`. This state refresh is documentation-only; the live local HEAD reported by `node scripts/session-start.mjs` always takes precedence.  
**Latest application/UI source checkpoint:** `126f07eac806953dcbd631984bbb8e6bf15f012d`. A GitHub compare confirmed that the six commits after this source checkpoint changed only `docs/DEVLOG.md`, `docs/ERROR_REGISTER.md`, `docs/LAUNCH_CHECKLIST.md`, `docs/SESSION_STATE.md`, `docs/operations/LAUNCH_READINESS_STATUS_2026-12-21.md` and `docs/operations/PR_72_STATIC_REVIEW_2026-12-21.md`; no later application source changes were present at this snapshot.  
**Latest continuity tooling checkpoint:** `9030d872897149fa30206d2676860794ef20ceb2`.

### Application/UI verification — exact source SHA 126f07e

| Gate | Run | Result |
|---|---:|---|
| Quality Gate | [50823566490](https://github.com/NExB7R/EAH/actions/runs/50823566490) | **SUCCESS** — 149/149 test files, **871/871 unit tests**; TypeScript, ESLint, changed/full Prettier, Stylelint, Webpack production build, QA fixture/database-target guards, read-only SQL scanners and RLS-test inventory, Knip, jscpd; production npm audit: **0 vulnerabilities** |
| Public UI Smoke (no DB) | [50823566471](https://github.com/NExB7R/EAH/actions/runs/50823566471) | **SUCCESS — 24/24** Playwright tests, 320/360/390/430/768/1280px, 44px touch targets, 11px readable labels, no horizontal overflow, public routes and PWA checks without Supabase |
| CodeQL | [50823566698](https://github.com/NExB7R/EAH/actions/runs/50823566698) | **SUCCESS** |
| Invariants | [50823566474](https://github.com/NExB7R/EAH/actions/runs/50823566474) | **SUCCESS** |
| Context Map | [50823566416](https://github.com/NExB7R/EAH/actions/runs/50823566416) | **SUCCESS** |
| Full Git History Secret Scan | [50823566581](https://github.com/NExB7R/EAH/actions/runs/50823566581) | **SUCCESS** |

This source checkpoint includes the seasonal UI/admin polish: all seven campaign eyebrows are Arabic, seasonal colors/surfaces stay within the established EAH purple/gold token system, admin season option labels and quick-group headings meet the readability minimum, and the automatic-mode indicator uses the primary brand color rather than the success color. Seasonal engine tests now cover all seven manual overrides, inclusive start/end boundaries, all seven super-admin preview IDs, refusal for customer/merchant/null roles and invalid IDs, plus Arabic-only campaign copy and approved palette colors.

The responsive browser tests run in a no-database environment. Expected missing-auth/Supabase-fetch errors in that isolated harness are not a live Auth/RLS test; the assertions verify public UI fallback and responsive behavior. No owner phone, real device, fake account or persisted QA record was required.

### Session continuity / bootstrap verification

`scripts/session-start.mjs` compares the recorded `Latest application/UI code` checkpoint in this file with the latest application/source commit already present locally. It reports CURRENT, STALE, CHECK REQUIRED or UNAVAILABLE. The warning is read-only and non-blocking; it does not fetch, alter refs, read environment files, access providers or fail `--check`. Documentation-only commits and the bootstrap implementation/test files themselves are excluded from the source-change count.

| Gate | SHA covered | Run | Result |
|---|---|---:|---|
| Invariants + bootstrap regression tests | 9030d87 | [50820278956](https://github.com/NExB7R/EAH/actions/runs/50820278956) | **SUCCESS** — current/stale checkpoint tests |
| Quality Gate | 9030d87 | [50820278961](https://github.com/NExB7R/EAH/actions/runs/50820278961) | **SUCCESS** — 149/149 test files, 868/868 tests; build and all source quality checks |
| CodeQL | 9030d87 | [50820278895](https://github.com/NExB7R/EAH/actions/runs/50820278895) | **SUCCESS** |
| Context Map | 9030d87 | [50820278992](https://github.com/NExB7R/EAH/actions/runs/50820278992) | **SUCCESS** |
| Full Git History Secret Scan | 9030d87 | [50820278996](https://github.com/NExB7R/EAH/actions/runs/50820278996) | **SUCCESS** |

The first bootstrap CI attempts caught and corrected two real issues: parsing the Markdown-bold checkpoint and excluding documentation-only commits from the stale-source count. Neither warning was suppressed.

**Database security was not tested:** the companion database job records **NOT RUN**, and RLS/pgTAP is **SKIPPED**. Source tests, static SQL checks and no-database Playwright do not prove live RLS, grants, RPC boundaries, Auth or Storage behavior.

## 3. Database and data-protection state



- The isolated `eah-qa` Supabase project (ref `qtuiklyvlboazwcgyvoz`) is `ACTIVE_HEALTHY` in `eu-central-1` on PostgreSQL 17.12.0.002. Read-only catalog inspection confirms no application tables in `public` or `private`; the Supabase migration list is empty. The project has not been bootstrapped with the EAH application schema.
- Supabase Advisors returned no reported issues for QA, but the project has no application tables to test. This does not prove RLS, grants, RPC boundaries or application behavior. No SQL, DDL, DML, migration, backup, restore, seed or Auth/storage mutation was performed.
- QA backup/restore is not verified. No canonical clean-install schema baseline or safe migration chain exists.
- The Git tree inventory contains 196 SQL files: 112 historical files under docs/migrations/, 30 timestamped source migrations, 35 SQL tests and 20 retired fail-closed stubs (19 ancillary QA/rollback/seed files plus one historical profile one-off). The 142 migration-path entries are **not** a clean-install order. Never execute them alphabetically or treat the curated CI list as a full bootstrap.
- All 20 retired SQL stubs have valid END; terminators and raise exceptions. Regression coverage checks eight targeted paths. None was executed; original statements remain in Git history only.
- Production has existing QA/demo-related records that must be preserved during any approved cleanup: 50 activities, 10 offers, 50 contact methods, 3 related subscriptions and 10 audit-log records. Cleanup is not authorized by this status note.
- A read-only Production catalog review found authenticated grants on two identity-parameter helper functions in schema private. Actual Supabase API → Exposed schemas configuration remains unverified. Before launch, confirm private is not exposed; if it is, review the helper RPC boundary before proceeding.
- No QA or Production DDL/DML, migrations, cleanup, backup, restore, seed, test account or Storage upload has been performed in this verification.

## 4. Security review and pull request state

- PR [#72](https://github.com/NExB7R/EAH/pull/72) remains **open and Draft**. Its head is `fb7a97ebe8ecb241a91c27f15d6d54dbeef3b14b`. Against main at the latest comparison (`24b16ec`), the PR branch is **144 commits ahead and 172 commits behind** (diverged; merge base `a38d9a729ce87110459d5837b90af3f8a46ed893`). Do not merge it; it requires a deliberate reconciliation and re-review against the latest source, then isolated QA validation.
- PR [#73](https://github.com/NExB7R/EAH/pull/73) is an open grouped dependency update touching `web/package.json` and `web/package-lock.json`; it is based on stale main SHA `9b137b6a` and GitHub reports it non-mergeable. Do not merge blindly; rebase/refresh and rerun the full suite before considering the update.
- Dependabot PRs #74/#75/#76 were closed because all three CodeQL actions were updated to the same patched SHA in main and the CodeQL scan succeeded. No live Production security remediation is authorized by the existence of source migrations. First prove recovery, establish QA schema lineage, apply reviewed changes to isolated QA and execute RLS/pgTAP.

## 5. Hosting and release restrictions

- Earlier project records identify the Vercel team as Hobby/free, which is not approved for EAH's planned commercial use without written provider approval or an owner-approved commercially eligible plan. During this check the connected Vercel API returned **403** for project/deployment reads, so current plan and deployment inventory could not be independently reverified.
- Repository-side deployment locks were rechecked: `web/vercel.json` has Git deployments disabled and `github.enabled=false`; `netlify.toml` continues to lock Production and Deploy Preview. No Preview deployment was created, and no hosting settings were changed.
- The QA-specific Supabase Service Role key is missing from Preview. Never copy or reuse the Production Service Role key in Preview or Development.
- No plan, billing, secret, environment, alias, domain, DNS or hosting setting was changed in the checks above.

## 6. Repository collaboration state

- GitHub reports the repository is **Public** and main is **not protected**. Treat visibility and branch protection as owner decisions; do not change either silently.
- Work directly on main for routine tasks, per AGENTS.md. Do not create routine feature branches or multiple concurrent writers.
- The owner last confirmed their local checkout at `ece69a30d000018ebbb21fb9f0c7b4894c4c5f2c`. Current GitHub main at verification `24b16ec42e917026d389a592f443da6805a20eca` is **105 commits ahead** of that local checkpoint with no remote commits behind it. The local checkout should be fast-forwarded before local code work. The bootstrap utility is deliberately read-only and never fetches or updates refs automatically; it now also warns when SESSION_STATE.md is older than local application code.
- Local full production builds previously hit SIGILL; prefer GitHub Actions for heavyweight validation and run focused local checks only.

## 7. Ordered next work

1. **Owner local sync:** fast-forward the owner's local main from the verified remote head after confirming the working tree is clean; then run node scripts/session-start.mjs --check.
2. **Seasonal admin and preview wiring:** the saved `seasonal_edition_mode` is ignored by the public home resolver; admin links emit `?season=` while the page accepts `campaignPreview`; and session lookup is currently limited to Ramadan/Eid al-Fitr although seven previews are offered. Obtain the specific owner approval required by `SACRED.md` before editing protected `web/app/page.tsx`. Then correct the links, connect a narrow typed settings accessor, support all seven IDs through a verified `super_admin` session, and test role/override/cache/fallback behavior. Full evidence is in `docs/SEASONAL_EDITION_2027.md` and `docs/ERROR_REGISTER.md`.
3. **Design modernization:** the shared page header, section navigation, section-title foundation and mobile dock have been refined. Quality Gate passed 149/149 files and 871/871 unit tests, and Public UI Smoke passed 24/24 on the latest UI source checkpoint; this is not a full route-by-route redesign or authenticated role-flow sign-off. Continue bounded page-family work (public discovery, activity details, buyer, seller and admin), preserving SACRED files and adding automated responsive/accessibility evidence before each completion claim.
4. Establish a private, encrypted QA backup path and complete a verified restore drill.
5. Reconcile a reproducible clean-install schema baseline and migration lineage.
6. Apply reviewed migrations to isolated QA only and execute real RLS/pgTAP and catalog tests.
7. Review Production remediation and the exact QA-data cleanup separately, each with a recovery plan and explicit approval.
8. Resolve commercial hosting eligibility and QA-only Preview credentials; only then run an authorized private Preview.
9. Complete functional/visual role journeys, add the first real activity only after all gates pass, and make a separate launch decision.

## 8. Mandatory stop conditions

Never:
- create disposable Auth accounts or synthetic persisted activities, offers, orders, uploads or fixture batches;
- use the connected Production EAH project as QA, run random SQL, execute retired SQL files or delete existing QA/demo records;
- apply migrations, change RLS/grants/auth, expose private fields or perform destructive recovery without the exact approval and verified recovery path;
- reveal environment values, provider keys, cookies or credentials;
- change plans/billing, secrets, domains/DNS, hosting settings or deploy without separate explicit authorization;
- call a skipped, stale, source-only or static check a runtime/database pass.

## 9. Source-of-truth map

| Subject | Canonical reference |
|---|---|
| Operational state and next action | docs/SESSION_STATE.md |
| Rules, approvals and collaboration | AGENTS.md |
| Product and roles | docs/PRODUCT_SPEC.md, docs/ROLES_MATRIX.md |
| Security and database boundaries | docs/SECURITY.md, docs/DATABASE_RULES.md, docs/DATABASE_MIGRATION_LEDGER.md |
| Architecture and generated inventory | docs/ARCHITECTURE.md, docs/CONTEXT_MAP.md |
| Design and protected brand | docs/DESIGN_SYSTEM.md, docs/DESIGN_TOKENS.md, docs/SACRED.md |
| Test truth and QA constraints | docs/QUALITY_GATES.md, docs/TEST_ENVIRONMENT.md, docs/qa/README.md |
| Chronological decisions/evidence | docs/DEVLOG.md, docs/ERROR_REGISTER.md, docs/HANDOFF.md, docs/PROGRESS.md |
| Provider and release policy | docs/PALESTINE_POLICY.md, docs/operations/HOSTING_POLICY.md, docs/LAUNCH_CHECKLIST.md |
