# EAH — Read-only launch recheck

**Date:** 2 January 2027 (Africa/Cairo)  
**Disposition:** `NO-GO` — evidence collection only  
**Scope:** GitHub source/workflow metadata, Vercel project/deployment metadata and Supabase read-only catalog checks. No persistent database write or host/account setting was changed.

## 1. Source and release topology

| Ref | Verified SHA | Current relationship |
|---|---|---|
| `develop` | `b2aea3cdd6397eb0c95ed867427fd83a9e55ade2` | Canonical integration branch after PR #234 |
| `main` | `ed47039ed19b940731df2715673eb4a89469d111` | 75 commits behind `develop`; no divergence |
| `production-release` | `f92a5b50b627660ef4036adff4fec152583530bc` | 7 commits behind `main`; PR #230 remains Draft |

PR #234 merged the `main → develop` synchronization with a Merge Commit, retaining mainline ancestry. The exact final PR head `119baef2a3aa237d4d3ae7a8a8260be08614b777` passed Quality Gate, Public UI Smoke, CodeQL, Invariants and Full Git History Secret Scan. Database companion checks were skipped/not run.

The merge preserved 33 platform-specific `libc` metadata entries in the npm lockfile and corrected the `adminStartTrial` fallback wording. No SQL, Supabase migration, secret, Production data or hosting configuration was changed.

## 2. Unified visual recovery

- Claude work was traced to final head `17107cb563154a61636b2654ad9c471388bc162b` and its READY Vercel deployment.
- Final brand architecture: shared dual-layer logo using `eah-crown.webp` (lamp) and `eah-word.webp` (smoke/wordmark). The smoke layer reveals through opacity/transform on hover, focus and touch. The intermediate engraved-hook treatment and discarded standalone SVG `HeroLamp` prototype are not the final shared component.
- The story-led homepage hero, copy/messages, search, marquee, categories and section order were retained. Final Claude motion/identity was restored without replacing the homepage with the earlier stacked hero layout.
- Mobile admin styling prioritizes welcome, priority work, admin shortcuts, KPIs/orders and remaining activity, with two columns on extra-narrow widths. Semantic `aside` and regression tests cover the intended order.
- PR #233 is open/Draft on `integration/hero-plus-visual-refresh-20270102`, head `d4b29b8df97380afbe21ba4f1944e2e40d766c7a`, 80 ahead / 0 behind `develop`, 47 changed paths. Exact-head checks: Quality Gate, Public UI Smoke, CodeQL, Invariants and Full Git History Secret Scan **SUCCESS**. RLS/pgTAP and DB security checks are **SKIPPED / NOT RUN**.
- Review deployment `dpl_2ps9KL3KMeDpLxjQAGF7KkgLZ4He` reached `READY` from the exact PR head. URL: https://eah-mjrq8hfbe-eah-74a0.vercel.app . This is a temporary SSO-protected review artifact; it is not Production. Small-device/real-device visual acceptance, RTL, keyboard/screen-reader and authenticated role UAT remain outstanding.

## 3. Duplicate PR reconciliation

The following PRs were closed as superseded after verifying their contents against canonical `develop` or the current visual PR:

- [#170](https://github.com/NExB7R/EAH/pull/170): all 19 changed paths are present in #233.
- [#190](https://github.com/NExB7R/EAH/pull/190): all 26 paths are present in #233; 21 are byte-identical, while five are deliberate evolved files (DEVLOG, homepage composition, shared logo component/CSS and logo regression test).
- [#229](https://github.com/NExB7R/EAH/pull/229): canonical `develop` already has no `HomeWishes` import or component/style files.

Closure comments document the reasons. Original branches were retained; no branch refs were deleted. The read-only branch inventory returned 176 branches and 29 open PRs before those three closures. This handoff added one branch ref; current inventory is 177 branches and 27 open PRs, including #235. Branches without open PRs were not treated as safe deletion candidates automatically: many still contain unique commits relative to `develop`. A safe branch deletion list remains a separate task after content/ancestry review.

## 4. Database and least-privilege findings

### Production

- Project ref `npmpiivmdksdirrumbmt`; ACTIVE_HEALTHY.
- 114 recorded Supabase migrations; latest version `20261227022707`.
- 85 public application tables with RLS enabled plus `private.phone_search_hmac_keys`.
- Browser privileges still include `MAINTAIN` on 75 tables for `anon` and 77 for `authenticated`; both roles have `TRUNCATE` and `TRIGGER` on eight actual public tables.
- Source migration `20261231140000_harden_public_table_and_sequence_privileges.sql` is not applied. Source presence does not prove live least privilege.
- `private.phone_search_hmac_keys` has RLS enabled in Production and an existing row. Preserve it.
- Child-resource read-policy inventory still needs alignment with `private.is_public_non_qa_business`. No child-resource data exposure was demonstrated in this read-only session.
- Browser-facing child-table write policies on branches/locations are wider than desirable, but effective grants do not include INSERT/UPDATE/DELETE for `anon` or `authenticated` on those child tables. Treat these policies as latent excess scope to fix before any future write grant, not as a currently proven browser write exploit.

### QA

- Project ref `qtuiklyvlboazwcgyvoz`; ACTIVE_HEALTHY on PostgreSQL 17.
- The project is **not empty**: 85 public application tables plus `private.phone_search_hmac_keys`; Supabase migration history has 0 recorded migrations.
- `qa-baseline/manifest.json` remains `NOT_READY`; canonical `schema.sql` is absent. Source/schema lineage is not reproducible yet.
- The QA private HMAC-key table has RLS disabled; no direct browser/service-role table grant was observed on it. This still requires isolated remediation and catalog tests.

### Restore and test isolation

PR #225 is source-prepared but **NOT RUN**. It exports schema-only from QA and restores to a disposable PostgreSQL 17 runner container, excluding application rows, roles, Auth and Storage. However, the source URL currently accepts the privileged QA `postgres` login. Existing built-in alternatives are not acceptable:
- `supabase_read_only_user` has BYPASSRLS/pg_read_all_data and can read application tables.
- `authenticator` can assume `service_role`.
- `pgbouncer` lacks required grants.

Do not dispatch #225 until a dedicated catalog/schema-only reader is designed, verified unable to read application rows, and approved by the owner. A schema-only drill alone cannot make the baseline VERIFIED. Full recovery still needs separate Auth, Storage object bytes and service-configuration coverage with RTO/RPO evidence.

## 5. Vercel and delivery

- Team/project plan reports Hobby; project API reports `live=false`.
- Deployment SSO is enabled for deployment URLs except custom domains. No approved public custom-domain target was verified.
- Git deployment automation remains locked in source (`web/vercel.json`). No project settings, Production Branch, SSO, DNS, billing or plan configuration was changed.
- `EAH_2FA_ENCRYPTION_KEY` is absent from the project environment inventory; no secret values were read.
- Exact-head manual review build is a one-off review artifact, not proof that stable `main` Preview or Production routing is configured correctly.
- PR #227 remains source-only/Draft; SSO-protected `*.vercel.app` aliases are not an acceptable public monitoring target.

## 6. Launch gates still open

1. Fix and prove current/future public ACLs on a disposable restore; reconcile default ACLs and Supabase-managed defaults without blindly changing managed `supabase_admin` settings.
2. Establish trusted QA schema/migration provenance and a dedicated least-privilege catalog reader; complete isolated restore/pgTAP and separate Database/Auth/Storage recovery evidence.
3. Reconcile source migration IDs against the Production ledger; plan each change independently and never replay missing IDs wholesale.
4. Align child-resource policies and complete targeted SECURITY DEFINER/RPC review on a disposable target.
5. Perform authenticated user / صاحب النشاط / الإدارة role UAT, failure/rollback/concurrency tests and real-device accessibility/visual checks. No-database Public UI Smoke is not a substitute.
6. Resolve Vercel commercial eligibility, Production Branch routing, QA-only third-party secret provenance, SSO/public monitoring target and missing `EAH_2FA_ENCRYPTION_KEY` through owner-approved changes.
7. Enable branch protection/rulesets for `develop`, `main` and `production-release`; all currently report `protected=false`.
8. Complete PWA install/update/offline review and full incident/rollback/restore operational rehearsal.

**Decision: `NO-GO`.** No Production onboarding, public marketing, Production deployment or live database migration is approved by this recheck.

## 7. Change boundary

This document records read-only evidence plus source-level PR/Preview work. It does not authorize Production/QA writes, live SQL migrations, secret edits, Auth/Storage cleanup, branch protection, Vercel configuration, billing, domain/DNS changes or Production deployment.
