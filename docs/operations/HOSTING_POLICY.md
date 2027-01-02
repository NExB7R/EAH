# EAH — Hosting and Release Policy

**Snapshot:** 24 December 2026  
**Provider:** Vercel only  
**Git routing:** `develop` = QA integration; `main` = Preview-only source; `production-release` = Production source  
**Deployment state:** all automatic Git deployments remain disabled  
**Release state:** Production requires a separate owner-authorized manual deployment

## 1. Vercel state verified

- Team `eah-74a0` is on Hobby.
- Project `eah` is linked to `NExB7R/EAH`; Root Directory `web/` must be confirmed in the Dashboard.
- Project reports `live=false`. SSO protection is enabled for existing deployment URLs.
- The last attempted Preview build failed closed because Preview lacked its own QA-only `SUPABASE_SERVICE_ROLE_KEY`.
- Source `web/vercel.json` sets `git.deploymentEnabled=false`; no Git push can trigger a deployment under the current source guard.
- A historical READY Production deployment exists from November 2026. It is not evidence of a current verified release.
- A successful Preview has not been produced from the current source.
- GitHub `develop`, `main` and `production-release` are not yet protected. Required PR review/status checks and no-force-push/deletion rules remain owner setup items.

## 2. Intended branch-to-environment routing

| Git branch | Vercel environment | Supabase target | Deployment policy |
|---|---|---|---|
| `develop` | None by default | Isolated QA integration only | GitHub CI and reviewed PRs; no automatic deployment |
| `main` | Preview | `qtuiklyvlboazwcgyvoz` only | The sole automatic Vercel deployment after all gates close |
| `production-release` | Production | `npmpiivmdksdirrumbmt` | Manual deployment only from exact owner-approved SHA; no Git-triggered deployment |
| `feature/*`, `bugfix/*`, `security/*` | None | No shared DB by default | CI and PR review only |
| `hotfix/*` | None by default | No shared DB during development | Owner-approved PR into `production-release`, then reconcile to `main` and `develop` |
| `dependabot/*` | None | No shared DB | Review/CI only |

**Vercel Production Branch must be `production-release`.** Every other branch is a Preview branch by Vercel's default model. The intended source rule after all gates is `"git": { "deploymentEnabled": { "*": false, "main": true, "production-release": false } }`. Vercel documents that when a branch matches multiple rules, any matching `true` enables deployment; the wildcard therefore blocks all except the explicit `main` Preview exception.

Do not apply this setting yet. The current `false` lock remains until the gates below pass.

## 3. Supabase environment separation

- Production project `EAH`, ref `npmpiivmdksdirrumbmt`, PostgreSQL 17.6; the read-only migration inventory showed 104 applied migrations.
- QA project `eah-qa`, ref `qtuiklyvlboazwcgyvoz`, PostgreSQL 17.12; it is ACTIVE_HEALTHY but has zero EAH application tables and zero application migrations.
- The QA encrypted backup passed integrity/checksum verification, but a remote restore drill and canonical clean-install baseline are NOT VERIFIED.
- The Production project contains existing records and must be preserved. A read-only inventory showed existing user/business/offer data, including 50 published QA/demo-prefixed business rows. Do not treat Production as a disposable test database or delete its rows.
- Never copy Production data, Auth users, Storage objects, URLs or service-role credentials into QA.
- Do not add QA service-role credentials or run tests until schema bootstrap, backup/restore, grants/default ACLs and RLS/pgTAP all pass on QA.

## 4. Commercial plan and deployment protection

Vercel Hobby is not approved for EAH's intended advertising/paid-package business model without written Vercel confirmation for this exact use. A private Preview label does not itself make commercial use eligible. Resolve Pro/eligible-plan status first; no plan upgrade, card, billing or credit action is authorized by this policy.

Keep SSO/Preview protection and `noindex,nofollow`. Verify the Vercel Dashboard Production Branch, Root Directory `web/`, Git integration, environment scopes, build settings and Cron inventory before the first authorized Preview.

## 5. Manual Production release

Production is not an automatic consequence of QA success. After a reviewed `main → production-release` PR and explicit release request:

1. Confirm the exact `production-release` SHA and passing required CI.
2. Confirm the exact Production migration set, backup/recovery and separately approved DB operation.
3. Verify QA role journeys and security tests.
4. Create a manual Vercel Production deployment from the approved `production-release` SHA.
5. Verify deployment and smoke checks before assigning/promoting any public domain.
6. Create the `vMAJOR.MINOR.PATCH` tag and publish the approved Arabic release note only after successful Production verification.

No deployment, promotion, alias, custom domain or DNS change occurs by default.

## 6. Retired hosting provider

The former hosting provider has been removed from active source, package dependencies, build configuration and runtime detection. Historical incident documents are archival evidence only. The old account/site was not disabled or deleted by the source cleanup; that remains a separate account-owner action.

## 7. Data and rollback safeguards

- No SQL, DDL, DML, migration, RLS change, Auth mutation, Storage write/delete or cleanup without verified target, recovery plan and exact owner approval.
- Never delete existing accounts, audit history or unclassified Storage objects as part of QA setup.
- Code rollback and database rollback are separate operations.
- Record `PASS`, `SKIPPED`, `CANCELED`, `BLOCKED` and `NOT VERIFIED` distinctly.
