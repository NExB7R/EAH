# EAH — Current Session Brief

**Last verified:** 21 December 2026  
**Release status:** NO-GO. Keep Production locked; no Preview deployment yet.

## SQL baseline inventory — 21 December 2026

## Latest source/test verification — 21 December 2026

- Quality Gate [50808005297](https://github.com/NExB7R/EAH/actions/runs/50808005297): SUCCESS — 147 files / 859 tests, QA safety 61/61, DB target guard 8/8, SQL scanner 11/11, production npm audit 0 vulnerabilities.
- CodeQL [50808005254](https://github.com/NExB7R/EAH/actions/runs/50808005254), Invariants [50808005352](https://github.com/NExB7R/EAH/actions/runs/50808005352), Context Map [50808005234](https://github.com/NExB7R/EAH/actions/runs/50808005234): SUCCESS.
- Full Git History Secret Scan [50808005347](https://github.com/NExB7R/EAH/actions/runs/50808005347): SUCCESS, 4,991 commits / 14.06 MB; no leaks.
- RLS/pgTAP remains SKIPPED / NOT RUN; QA backup/restore and clean-install baseline remain blockers.


- Complete recursive Git tree: **196 SQL files** — 142 migration-path entries (112 historical + 30 timestamped), 35 SQL tests and 20 retired/fail-closed stubs (19 ancillary plus one profile one-off). No clean-install schema baseline is present. Read `docs/operations/SQL_BASELINE_INVENTORY_2026-12-21.md` before migration work.

## Retired legacy SQL safety files — 21 December 2026

- `docs/qa/verify-launch.sql` and `verify-launch-unified.sql` were retired because they rely on synthetic accounts, demo activities, orders and reviews.
- Five `docs/rollback/*.sql` files were retired because they restore weaker security policies/grants. One additional historical `docs/migrations/2026-09-25-normalize-profiles.sql` file was retired because it normalizes live profiles and inserts a role for a fixed test-account ID.
- All 20 retired SQL stubs now have valid `END;` terminators and raise an exception. The `qa:test` regression test checks eight targeted paths. None was executed; originals remain in Git history only.
- QA remains empty and read-only. No QA/Production writes, DDL, migrations, backup, restore, or pgTAP have occurred.

## Conditional private-schema API gate — 21 December 2026

- Production grants authenticated USAGE on schema `private` and EXECUTE on two helpers that accept user IDs as arguments. Direct Data API exposure is not confirmed.
- Supabase's default exposes `public`; custom schemas require explicit API → Exposed schemas configuration. Verify Production does not expose `private` before launch. If exposed, review helper RPC grants/self-scoping.
- No DB grant or dashboard setting was changed. See `PRIVATE-SCHEMA-API-EXPOSURE-REVIEW-01` in `docs/ERROR_REGISTER.md`.

## Latest PR #72 static review — 21 December 2026

- PR #72 remains Draft/unmerged. Current main and PR head diverged; PR is 39 commits behind current main from merge base `a38d9a7`.
- Static review of the four staged ACL/policy migrations and review server paths found the changes directionally consistent with the known Production findings. No live database behavior is proven.
- Previous PR Quality Gate/CodeQL/Invariants passed on the older head (147 test files / 861 tests). Reconcile with current main, review the diff and rerun workflows before merge.
- QA RLS/pgTAP remains NOT RUN. Read [PR #72 static review](./operations/PR_72_STATIC_REVIEW_2026-12-21.md).

## Latest QA connectivity recheck — 21 December 2026

- Local `psql` TCP to shared pooler ports 5432 and 6543 is NOT REACHABLE; DNS and HTTPS work. Network Restrictions allow all IP addresses. Do not reset the password again or request hotspot testing.
- Supabase integration SQL succeeds read-only against QA: Postgres 17.12; empty public application schema; no migration ledger; zero Auth users/identities and Storage buckets/objects.
- QA has no applied migrations. Backup/restore and canonical schema baseline are still missing. No DDL/DML/migration/pgTAP may run.
- `qa:backup:prelaunch` is restricted in code to the primary EAH project and is not the QA backup path.
- Full evidence: [QA connectivity recheck](./operations/QA_CONNECTIVITY_RECHECK_2026-12-21.md).

## Latest verified main checks — 21 December 2026

- Latest source/test checkpoint covered by Quality Gate: d51a0aa91e23bdda3fa8befb4a4dab663115c0fe. Subsequent main updates are docs-only. Owner last confirmed local main through ece69a30; pull the subsequent updates before the next local task.
- Quality Gate [50802710958](https://github.com/NExB7R/EAH/actions/runs/50802710958): **SUCCESS**, 147 test files / 859 tests. QA fixture safety **61/61**, DB target guard **8/8**, SQL read-only scanner **11/11**. TypeScript, ESLint, changed-file Prettier, Stylelint, Webpack Build, production npm audit (0 vulnerabilities), Knip and jscpd passed.
- CodeQL [50802710893](https://github.com/NExB7R/EAH/actions/runs/50802710893), Invariants [50802710705](https://github.com/NExB7R/EAH/actions/runs/50802710705), and Context Map [50802710942](https://github.com/NExB7R/EAH/actions/runs/50802710942): **SUCCESS**.
- Full Git History Secret Scan [50804422514](https://github.com/NExB7R/EAH/actions/runs/50804422514): **SUCCESS**, 4,971 commits / 14.01 MB scanned, no leaks. Seven exact no-wildcard fingerprints remain regression-tested.
- Seven legacy SQL files are retired fail-closed; the new regression test passes. They were not executed; original statements remain in Git history only.
- Vercel team is Hobby/free; project live=false; target=preview query confirmed **zero Preview deployments**. Old READY Production artifact from 14 Nov 2026 remains.
- Preview has QA Supabase URL/key/ref only. QA Service Role key is missing; Production Service Role key is scoped to Production only. Do not copy it to Preview.
- PR #72 remains Draft/unmerged and diverged from current main. RLS/pgTAP remains **SKIPPED / NOT RUN**.
- No database writes, migrations, backup/restore, deployment, billing, environment-secret or provider-setting changes occurred.


## Read these first

1. [Owner terminal guide](./OWNER_WORKING_GUIDE.md).
2. [Launch readiness status](./operations/LAUNCH_READINESS_STATUS_2026-12-21.md).
3. [Project rules](../AGENTS.md).
4. [Vercel hosting policy](./operations/HOSTING_POLICY.md).

## Verified state

- Owner last confirmed local `main` fast-forwarded cleanly to `ece69a30`. Remote `main` now includes the SQL safety fixes and complete 196-file inventory; fast-forward the local checkout before the next terminal task.
- Draft PR #72 remains open/unmerged. Latest checked PR head `fb7a97e`: Quality Gate, CodeQL and Invariants passed. Quality Gate: 147 files / 861 tests; production npm audit 0 vulnerabilities.
- RLS/pgTAP and database-security jobs were SKIPPED / NOT RUN. No database security pass is claimed.
- Dedicated QA project is ACTIVE_HEALTHY. The Supabase integration now provides successful read-only SQL access; local `psql` cannot reach TCP 5432/6543 from the owner's current network. QA public application schema, migrations, Auth users and Storage objects are empty. No backup, migration or database mutation was performed.
- Production QA-data inventory remains unchanged: 50 synthetic activities, 10 offers, 50 contact methods, 3 related subscriptions; preserve 10 audit-log rows.
- Current docs now use project-focused, professional wording; individual names and an old phone number were removed from the current copies of the reviewed documents. A historic one-off demo cleanup SQL draft was made exception-only and recorded as not proven applied.
- GitHub reports `main` unprotected and repository visibility Public; both are owner decisions. Current documentation has been neutralized, but older Git history is unchanged. A named signature still exists in the public UI and needs a brand decision.
- Vercel team is already on Hobby/free. Project has no Preview deployments, reports `live=false`, SSO protection is enabled, and an old Production deployment from 14 November 2026 remains with aliases.
- `web/vercel.json` disables automatic Git deployments for every branch. Keep it locked.
- Hobby is for personal/non-commercial use. EAH's planned ads and paid packages require written Vercel approval for any exact pre-launch Hobby staging exception or a commercially eligible plan before deploying.
- Preview lacks the QA Service Role key; never copy the Production key. Other Preview-provider values are not yet verified as QA-safe.

## Required continuation sequence

1. Establish a private/encrypted `pg_dump` path and verify the QA backup and restore drill; read-only Supabase integration access is already working.
2. Reconcile a reproducible clean-install schema baseline and migration order.
3. Apply reviewed migrations to QA only, then run real RLS/pgTAP and catalog checks.
4. Review and approve Production remediation and exact QA-data cleanup separately.
5. Resolve Vercel commercial eligibility and dedicated Preview variables; keep Production deployment locked.
6. Run private Preview tests, visual/functional QA, then add the first real activity only after all previous gates pass.

## Operating rules

- Terminal-first, explain commands in plain language.
- No fake/disposable Auth users or synthetic saved application data.
- No Production SQL, cleanup, deployments, billing, secrets or DNS changes without a specific approval and recovery plan.
- Use GitHub Actions for full builds; local build tooling previously hit SIGILL.
- `SKIPPED` is not `PASS`.
