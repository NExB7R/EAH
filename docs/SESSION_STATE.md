# EAH — Canonical Session State

> **The only current operational status snapshot.** Refresh this file whenever verified status, evidence, blockers, hosting, database, ownership or the next safe action changes. Do not create parallel session summaries.

**Snapshot date:** 21 December 2026  
**GitHub main at snapshot:** 6086c72d9214db824a765a63c8e3627509072ef6  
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

The latest application/source validation checkpoint is 2bca238ea619bfb923747a5499640e5529ac449f. Fourteen commits after that checkpoint through 6086c72 were documentation-only. GitHub compare confirms that source-validation evidence remains applicable to the application code and SQL safety-test source.

| Gate | SHA covered | Run | Result |
|---|---|---:|---|
| Quality Gate | 2bca238 | [50808005297](https://github.com/NExB7R/EAH/actions/runs/50808005297) | **SUCCESS** |
| CodeQL | 2bca238 | [50808005254](https://github.com/NExB7R/EAH/actions/runs/50808005254) | **SUCCESS** |
| Invariants | 2bca238 | [50808005352](https://github.com/NExB7R/EAH/actions/runs/50808005352) | **SUCCESS** |
| Context Map | 2bca238 | [50808005234](https://github.com/NExB7R/EAH/actions/runs/50808005234) | **SUCCESS** |
| Full Git History Secret Scan | 6086c72 | [50810757157](https://github.com/NExB7R/EAH/actions/runs/50810757157) | **SUCCESS** |

Quality Gate completed TypeScript, ESLint, changed-file Prettier, Stylelint, Webpack production build, QA fixture-safety checks, QA database-target guard, SQL scanner regression, RLS inventory/coverage validation, Unit Tests, production-only npm audit, Knip and jscpd. The recorded run reports 147 test files / 859 tests; QA fixture safety 61/61; DB target guard 8/8; SQL scanner 11/11; production-only npm audit 0 vulnerabilities. Full-repository formatting remains an informational legacy baseline; changed-file formatting is blocking.

**Database security was not tested:** the separate "Database security tests NOT RUN" report completed while the RLS/pgTAP job was **SKIPPED**. Do not describe this as a database security pass.

This continuity commit adds a local Git bootstrap utility and regression tests. Its own Quality Gate and Invariants results are pending until the new commit's workflows finish.

## 3. Database and data-protection state

- The isolated eah-qa Supabase project is active, and read-only catalog SQL through the connected integration works.
- Its application schema remains empty: no application tables/policies, migration ledger, Auth users or Storage objects. Local PostgreSQL TCP to the shared pooler on ports 5432/6543 is unreachable from the owner's current network. Do not repeat password resets or request a hotspot/mobile test.
- QA backup/restore is not verified. No canonical clean-install schema baseline or safe migration chain exists.
- The Git tree inventory contains 196 SQL files: 112 historical files under docs/migrations/, 30 timestamped source migrations, 35 SQL tests and 20 retired fail-closed stubs (19 ancillary QA/rollback/seed files plus one historical profile one-off). The 142 migration-path entries are **not** a clean-install order. Never execute them alphabetically or treat the curated CI list as a full bootstrap.
- All 20 retired SQL stubs have valid END; terminators and raise exceptions. Regression coverage checks eight targeted paths. None was executed; original statements remain in Git history only.
- Production has existing QA/demo-related records that must be preserved during any approved cleanup: 50 activities, 10 offers, 50 contact methods, 3 related subscriptions and 10 audit-log records. Cleanup is not authorized by this status note.
- A read-only Production catalog review found authenticated grants on two identity-parameter helper functions in schema private. Actual Supabase API → Exposed schemas configuration remains unverified. Before launch, confirm private is not exposed; if it is, review the helper RPC boundary before proceeding.
- No QA or Production DDL/DML, migrations, cleanup, backup, restore, seed, test account or Storage upload has been performed in this verification.

## 4. Security review and pull request state

- PR [#72](https://github.com/NExB7R/EAH/pull/72) remains **open and Draft**. Its head is fb7a97ebe8ecb241a91c27f15d6d54dbeef3b14b; it diverged from current main at the latest static review. Reconcile against the current base and rerun all applicable checks before considering a merge.
- Its older Quality Gate/CodeQL evidence does not validate a future synchronized head.
- No live Production security remediation is authorized by the existence of source migrations. First prove recovery, establish QA schema lineage, apply reviewed changes to isolated QA and execute RLS/pgTAP.

## 5. Hosting and release restrictions

- Vercel team is Hobby/free. EAH has commercial intent through planned ads/paid packages; Hobby is not approved for commercial EAH use without written provider approval for the exact use or an owner-approved commercially eligible plan.
- No Preview deployment is currently recorded. Keep web/vercel.json deployment locks and Vercel SSO protection intact. Do not create Preview/Production deployments, redeploy, invoke deploy hooks or consume paid resources without the required separate authorization.
- The QA-specific Supabase Service Role key is missing from Preview. Never copy or reuse the Production Service Role key in Preview or Development.
- No plan, billing, secret, environment, alias, domain, DNS or hosting setting was changed in the checks above.

## 6. Repository collaboration state

- GitHub reports the repository is **Public** and main is **not protected**. Treat visibility and branch protection as owner decisions; do not change either silently.
- Work directly on main for routine tasks, per AGENTS.md. Do not create routine feature branches or multiple concurrent writers.
- The owner last confirmed their local checkout at ece69a30. GitHub compare shows current main 6086c72 is **41 commits ahead** of that checkpoint. The bootstrap utility reports the current local state but never fetches or updates it automatically.
- Local full production builds previously hit SIGILL; prefer GitHub Actions for heavyweight validation and run focused local checks only.

## 7. Ordered next work

1. **Session continuity foundation:** use this state file, the read-only Git bootstrap script, the root instructions and the single-session skill. Verify the new bootstrap test in CI before relying on it.
2. **Design modernization:** audit the existing route families and shared components against docs/DESIGN_SYSTEM.md. Work in bounded groups, preserve the protected brand files in docs/SACRED.md, and use automated viewport/accessibility evidence where available. Do not claim visual verification without browser evidence.
3. Establish a private, encrypted QA backup path and complete a verified restore drill.
4. Reconcile a reproducible clean-install schema baseline and migration lineage.
5. Apply reviewed migrations to isolated QA only and execute real RLS/pgTAP and catalog tests.
6. Review Production remediation and the exact QA-data cleanup separately, each with a recovery plan and explicit approval.
7. Resolve commercial hosting eligibility and QA-only Preview credentials; only then run an authorized private Preview.
8. Complete functional/visual role journeys, add the first real activity only after all gates pass, and make a separate launch decision.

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
