## Latest QA connectivity recheck — 21 December 2026

- Local `psql` TCP to shared pooler ports 5432 and 6543 is NOT REACHABLE; DNS and HTTPS work. Network Restrictions allow all IP addresses. Do not reset the password again or request hotspot testing.
- Supabase integration SQL succeeds read-only against QA: Postgres 17.12; empty public application schema; no migration ledger; zero Auth users/identities and Storage buckets/objects.
- QA has no applied migrations. Backup/restore and canonical schema baseline are still missing. No DDL/DML/migration/pgTAP may run.
- `qa:backup:prelaunch` is restricted in code to the primary EAH project and is not the QA backup path.
- Full evidence: [QA connectivity recheck](./operations/QA_CONNECTIVITY_RECHECK_2026-12-21.md).

## Latest verified main checks — 21 December 2026

- Current documentation-only main checkpoint before this update: `0267bab4229c7fe88fa676481849010148d8f77a`.
- Main Quality Gate [50709578859](https://github.com/NExB7R/EAH/actions/runs/50709578859): **SUCCESS**. TypeScript, ESLint, changed-file Prettier, Stylelint, Webpack build, QA safety/target checks, SQL read-only scanners, **147 test files / 859 tests**, and production npm audit (**0 vulnerabilities**) passed.
- Full Git History Secret Scan on the latest main checkpoint [50709938540](https://github.com/NExB7R/EAH/actions/runs/50709938540): **SUCCESS**.
- Draft PR #72 separately remains **SUCCESS** on Quality Gate/CodeQL/Invariants with **147 files / 861 tests** on PR head `fb7a97e`. It remains Draft and unmerged, and its base is behind the latest main documentation commits.
- RLS/pgTAP execution against QA remains **SKIPPED / NOT RUN**. No live database security pass is claimed.
- The archived demo cleanup file is now exception-only and has no DML/DDL. Its previous applied state is unknown; no database was touched.
- Current documented privacy cleanup removes personal identifiers from the reviewed file versions, but does not rewrite public Git history. Main remains unprotected and the repository Public.

# EAH — Current Session Brief

**Last verified:** 21 December 2026  
**Release status:** NO-GO. Keep Production locked; no Preview deployment yet.

## Read these first

1. [Owner terminal guide](./OWNER_WORKING_GUIDE.md).
2. [Launch readiness status](./operations/LAUNCH_READINESS_STATUS_2026-12-21.md).
3. [Project rules](../AGENTS.md).
4. [Vercel hosting policy](./operations/HOSTING_POLICY.md).

## Verified state

- Owner last confirmed local `main` fast-forwarded cleanly to `a53a95d7`. Remote `main` has since received further documentation-only updates; run `git fetch origin --prune`, inspect `git status -sb`, then `git pull --ff-only origin main` before the next local task.
- Draft PR #72 remains open/unmerged. Latest checked PR head `fb7a97e`: Quality Gate, CodeQL and Invariants passed. Quality Gate: 147 files / 861 tests; production npm audit 0 vulnerabilities.
- RLS/pgTAP and database-security jobs were SKIPPED / NOT RUN. No database security pass is claimed.
- Dedicated QA project metadata is ACTIVE_HEALTHY, but read-only SQL authentication returned PostgreSQL `28P01`. No SQL, backup, migration or database mutation was performed.
- Production QA-data inventory remains unchanged: 50 synthetic activities, 10 offers, 50 contact methods, 3 related subscriptions; preserve 10 audit-log rows.
- Current docs now use project-focused, professional wording; individual names and an old phone number were removed from the current copies of the reviewed documents. A historic one-off demo cleanup SQL draft was made exception-only and recorded as not proven applied.
- GitHub reports `main` unprotected and repository visibility Public; both are owner decisions. Current documentation has been neutralized, but older Git history is unchanged. A named signature still exists in the public UI and needs a brand decision.
- Vercel team is already on Hobby/free. Project has no Preview deployments, reports `live=false`, SSO protection is enabled, and an old Production deployment from 14 November 2026 remains with aliases.
- `web/vercel.json` disables automatic Git deployments for every branch. Keep it locked.
- Hobby is for personal/non-commercial use. EAH's planned ads and paid packages require written Vercel approval for any exact pre-launch Hobby staging exception or a commercially eligible plan before deploying.
- Preview lacks the QA Service Role key; never copy the Production key. Other Preview-provider values are not yet verified as QA-safe.

## Required continuation sequence

1. Establish secure QA SQL read access.
2. Verify a private QA backup and restore drill.
3. Reconcile a reproducible clean-install schema baseline and migration order.
4. Apply reviewed migrations to QA only, then run real RLS/pgTAP and catalog checks.
5. Review and approve Production remediation and exact QA-data cleanup separately.
6. Resolve Vercel commercial eligibility and dedicated Preview variables; keep Production deployment locked.
7. Run private Preview tests, visual/functional QA, then add the first real activity only after all previous gates pass.

## Operating rules

- Terminal-first, explain commands in plain language.
- No fake/disposable Auth users or synthetic saved application data.
- No Production SQL, cleanup, deployments, billing, secrets or DNS changes without a specific approval and recovery plan.
- Use GitHub Actions for full builds; local build tooling previously hit SIGILL.
- `SKIPPED` is not `PASS`.
