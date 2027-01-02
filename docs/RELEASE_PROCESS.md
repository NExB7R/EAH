# EAH — Release, Environments and User Updates

**Owner-approved operating model:** 1 January 2027 (read-only state reconciliation)  
**Applies to:** GitHub, Vercel, Supabase, release tags, in-app release notes and installed PWA updates.

## 1. One rule to understand the whole project

**We develop in QA, publish a stable Preview for review, then release only an explicitly approved version to Production.**

- `develop` is the QA integration branch for normal features, fixes and source-level tests.
- `main` is the stable Vercel Preview source only. It is never the Vercel Production Branch.
- `production-release` is the intended protected Vercel Production Branch. It is currently unprotected in GitHub and must be configured before release. It changes only through a separate owner-approved PR from `main`.
- A Vercel Preview is only an isolated code deployment; it becomes a real QA environment only when its environment variables target the isolated QA services.
- A Git merge, Vercel deployment and Supabase migration are distinct actions. A Preview promotion does not authorize Production release or database changes.

## 2. Environment map

| Layer | QA integration | Stable Preview | Production |
|---|---|---|---|
| Git | `develop` | `main` | `production-release` |
| Vercel | No deployment by default | Preview environment from `main` | Production environment from `production-release` |
| Supabase | `eah-qa`, ref `qtuiklyvlboazwcgyvoz` | Same isolated QA project only | `EAH`, ref `npmpiivmdksdirrumbmt` |
| Secrets | QA-only | QA-owned values scoped to Preview/`main` only | Production-only |
| Users/data | No copied Production data or persisted fake accounts | QA data only; no production traffic | Preserve all existing operational records; current account/configuration rows do not prove external user adoption |
| Release notes | Candidate notes for reviewers | Candidate notes visible only to Preview reviewers | Published Arabic notes visible only to signed-in users after release |

**Current infrastructure gap:** QA is ACTIVE_HEALTHY on PostgreSQL 17.12 and contains 85 public application tables with RLS enabled, plus the private schema. The live Supabase migration list is empty and supabase_migrations.schema_migrations is absent; the schema's source lineage is therefore unknown. qa-baseline/manifest.json remains NOT_READY, and the isolated restore and reproducible clean-install baseline are not verified. Do not bootstrap, overwrite or migrate the persistent QA project. Use a reviewed, disposable PostgreSQL 17 restore target for catalog/migration tests; do not treat SKIPPED as PASS.

Production currently has 114 recorded migrations (latest recorded version 20261227022707 at the 1 January 2027 read-only review) and existing application tables.

**Default-privilege verification:** live catalog reads show all current public tables owned by `postgres`. `supabase_admin` has platform-managed defaults for future `public` objects; current Supabase documentation describes these as standard platform behavior and clarifies that default grants do not bypass RLS. Still verify the Data API setting **Automatically expose new tables**, explicit Grants for any new object, and the remaining SQL-level privileges (`TRUNCATE`, `REFERENCES`, `TRIGGER`, `MAINTAIN`) on an isolated disposable object. Migration #219 addresses `postgres`-created objects only; do not attempt to mutate `supabase_admin`. Also verify PostgREST's actual exposed schemas: `private` currently grants browser-role USAGE, while no direct HMAC-key table grants were observed.

**QA drill dispatch gate:** PR #225's workflow source now requires `github.ref == refs/heads/main`, matching the `eah-qa-backup` Environment allowlist, and requires a full immutable `source_sha`; it checks out that exact commit and verifies the SHA is reachable from `origin/develop`. The PR still targets `develop`, so the workflow is not available in Actions until separately promoted to default branch `main` through an owner-approved change. The current QA connection still accepts privileged `postgres`; no existing login is safe for schema-only export (`supabase_read_only_user` has `BYPASSRLS` and reads app data; `authenticator` can assume `service_role`; `pgbouncer` lacks grants). A dedicated catalog-only reader with tested inability to read application rows and independent owner approval is required before dispatch. No dispatch is authorized. The Production catalog contains one Auth user/identity and pre-existing account/configuration/audit records; this does **not** establish external customer or business-owner adoption. Preserve every existing row, account, Storage object and audit record; do not infer the database is wholly synthetic or delete by prefix. Production is never a QA target.

## 3. Git branch rules

### Long-lived branches

| Branch | Meaning | Allowed changes |
|---|---|---|
| `develop` | QA integration | Reviewed feature/bugfix/security PRs after code CI |
| `main` | Stable Preview source | Only reviewed `develop → main` Preview-promotion PRs; no direct push |
| `production-release` | Production source and Vercel Production Branch | Only owner-approved `main → production-release` release PRs or reviewed hotfix PRs |

### Short-lived branches

- `feature/<short-description>`: one feature; branch from `develop`; PR back to `develop`.
- `bugfix/<short-description>`: normal defect fix; branch from `develop`; PR back to `develop`.
- `hotfix/<short-description>`: urgent Production fix; branch from `production-release`; PR into `production-release`, then reconcile the approved fix into `main` and `develop`.
- `security/<short-description>`: tracked security fix; normally PR into `develop`, then promote only the reviewed fix. Never merge a heavily diverged security branch blindly.
- `dependabot/*`: bot-managed; target `develop`; review each dependency update.

No direct pushes to `develop`, `main` or `production-release`. Protect all three branches against direct pushes, force-push and deletion. Keep each branch focused and delete short-lived branches after merge once GitHub access allows.

**Live GitHub governance check — 2 January 2027 (after #228/#226 merges and #230 creation):** `main`, `develop` and `production-release` remain `protected=false`, with empty Rulesets. There are **29 open PRs: 25 Draft (including #230) and 4 Dependabot updates** (#171, #78, #66, #65). PR #228 is merged into `develop`; PR #226 is merged as docs-only. PR #230 is an intentionally Draft seven-commit `main → production-release` source proposal: held because `main` lacks the later #228 icon/admin-label correction and the private preview/role/device acceptance is not yet complete. #225 remains the QA schema-only restore/security-drill candidate; its database job is NOT RUN. No branch protection, Vercel or Supabase setting was changed.

### Keep development and public releases separate

- After launch, all experiments, new features, routine maintenance and dependency work start on short-lived branches from `develop` and return through reviewed PRs to `develop`. `develop` is an internal integration/QA branch and must not be mapped to the public domain or deployed automatically.
- `main` is the stable Preview candidate only. Promote from `develop` only after isolated QA, relevant role journeys, responsive/accessibility review and exact-head CI are accepted. Preview credentials and integrations must remain QA-only and SSO-protected.
- `production-release` is the only intended Production source. Promote from `main` through a separate owner-approved release PR; the merge changes Git source only. A manual Production deployment is a separate action and must use the exact approved SHA.
- Urgent Production fixes use a short-lived hotfix branch from `production-release`, then reconcile the accepted fix into `main` and `develop`. Never test experiments, seed data or perform maintenance exercises against Production.

### Pull Request path

1. Branch from `develop`; open a feature/bugfix PR back to `develop`.
2. Require Quality Gate, CodeQL, Invariants, Full Git History Secret Scan and relevant UI smoke checks on the exact PR head. Database/RLS checks must be real PASS on QA when relevant; SKIPPED is not PASS.
3. After QA acceptance, open `develop → main`. Merge it to update the stable Preview only.
4. Review the exact commit on the fixed Preview branch URL. Confirm UI, mobile behavior, role journeys and user-facing Arabic release notes.
5. Only when the owner explicitly requests Production release, open `main → production-release` with the exact code version, migration manifest, version bump and Arabic release summary.
6. Merge the Production PR only after required branch protection, owner approval and database change approvals. Because `production-release` is the Vercel Production Branch, the merge updates the release source only; it does not deploy. A separate explicit owner request is required for a manual Production deployment from the exact approved SHA.
7. Verify the exact Production deployment and post-release smoke checks. Only then create the `vMAJOR.MINOR.PATCH` tag and publish the final user-facing release note.

A failed/blocked/skipped check never counts as approval. Production and QA migrations are run separately and only after their own backup, target and approval checks.

## 4. Vercel deployment routing

The intended Vercel **Production Branch is `production-release`**. The only automatic Preview branch is `main`. Do not deploy `develop`, feature branches, Dependabot branches or security branches.

After all gates close, the target repository config is:

```json
{
  "git": {
    "deploymentEnabled": {
      "*": false,
      "main": true,
      "production-release": false
    }
  }
}
```

Vercel documents that when a branch matches multiple rules, any matching `true` enables deployment. The wildcard blocks every branch except the explicitly enabled main Preview branch; production-release remains false for Git-triggered deployments even though it is the configured Production Branch.

**Current state remains locked:** `web/vercel.json` still sets `git.deploymentEnabled=false`. Read-only Vercel history on 1 January shows the latest READY deployment from brand/1230-223345 (target metadata null), old main deployments dated 15 November 2026 tagged target: production, and no returned deployment for production-release. This conflicts with the intended mapping but does not identify the current Dashboard setting. Do not change the lock or enable Dashboard Git deployments until:
- a commercially eligible Vercel plan or written approval for this exact commercial use exists;
- QA has a verified restore, schema baseline, grants/default ACLs and successful RLS/pgTAP;
- QA-only Supabase Service Role and third-party Preview credential provenance are verified;
- Dashboard Production Branch is changed to `production-release` and read back;
- Root Directory `web/`, SSO/deployment protection and the stable `main` branch URL are verified;
- branch protection is active on `develop`, `main` and `production-release`.

The intended stable Preview URL is `https://eah-git-main-eah-74a0.vercel.app`. Vercel documents branch URLs as following the latest deployment from that branch; however, this alias appeared in historical Production metadata too. Do not share it until the Dashboard Production Branch is `production-release` and a READY Preview from `main` confirms the routing.

Merging an approved release PR into production-release updates the release source only; it does not deploy. After a separate explicit owner request, manually deploy Production from the exact approved SHA. Do not use CLI deploy, promote, rollback, aliases or direct pushes as a shortcut.

## 5. Supabase migration rules

- All new migrations must be versioned and committed to the canonical migration source before they are tested.
- Apply new application migrations to QA first. Test schema, grants, default privileges, RLS, SECURITY DEFINER functions, RPC behavior, storage policies and role journeys.
- Do not apply a migration to Production until QA passes, the exact migration list is reviewed, a Production backup/recovery path is verified and the owner approves the exact operation.
- Never use Production for seed data, fake Auth accounts, fixture cleanup, destructive tests or schema experiments.
- QA must not receive a clone of Production users, business records, contact data, tokens or Storage bytes. Establish the schema from a reconciled migration baseline; create only explicitly approved, non-persistent test cases if required.
- Existing Production migration history is separate from Git history. A code merge never applies SQL by itself.

### Existing Supabase release_notes table — not used by the current feature

A read-only catalog recheck on 1 January 2027 confirms public.release_notes exists in both QA and Production and has zero rows in both. RLS policies are present, but neither anon nor authenticated has direct table SELECT, and authenticated has no direct INSERT. The current Updates feature remains source-controlled in web/lib/releases/release-notes.ts; do not wire the UI to this table or change its grants as part of launch polish. Any future database-backed authoring workflow needs a separate migration, live QA tests and owner approval.

The current Updates feature does not depend on this table. Its source of truth is the version-controlled catalogue in web/lib/releases/release-notes.ts. Do not connect the app to public.release_notes or change its grants/schema as part of the UI feature. Any future database-backed authoring workflow needs a separate migration, QA/RLS tests and owner approval.

## 6. User-facing release notes

- **Signed-in user page:** /account/updates. The account layout requires a valid session; guests are redirected to sign-in and returned to the requested route.
- **Current authoring model:** release notes are added or edited in web/lib/releases/release-notes.ts through a reviewed PR. There is no admin authoring/publishing screen in this implementation.
- **Four user-facing categories:** New (feature), Improvement, Fix and Removal. Each category has a distinct badge color consistent with the EAH palette: purple for new features, teal for improvements, gold for fixes and red for removals.
- Each note includes version, Arabic title, simple Arabic summary, short benefit-focused highlights, category, preview/published status and release date.
- A note marked preview is visible only in non-Production deployments. Production users see only notes explicitly marked published.
- Every approved user-visible PR must include a concise Egyptian-Arabic/clear-Arabic summary: what changed, what improved, who benefits and whether the user needs to do anything. Write for an ordinary user, not a developer. Do not expose internal security controls, vulnerabilities, secrets or infrastructure details.
- Keep versioned history; never overwrite old notes to change what a user previously saw.
- The source-controlled catalogue keeps release-note edits in the same reviewed change as the feature/fix. A later admin-managed authoring screen would be a separate product feature and is not assumed to exist.

## 7. PWA update behavior

- The currently deployed/default branch must not be described as having the new prompt until the feature PR is merged and released.
- PR #81 implements the update-consent flow on its feature branch: Serwist uses skipWaiting=false; a waiting update exposes a branded accessible message; the user chooses Update now or Later; approval sends SKIP_WAITING; the page waits for controllerchange and reloads once.
- The registration checks for updates on registration and when the document returns to the foreground. It preserves offline queue flushing, offline fallback, and network-only behavior for authenticated/private content.
- The prompt is not a forced reload. Dismissing it leaves the current app running until the user approves the update.
- Required acceptance: test desktop browser and installed Android/iOS PWA, an old tab during a new release, both Update now and Later, single reload, offline queue, offline fallback, no private cache and no update loop. QA/visual acceptance remains pending until a protected, working Preview is available.
- Never show a QA/draft update note to Production users. A new Preview commit alone is not permission to publish a Production note.

## 8. Semantic versioning and Git tags

- `web/package.json` is the version source of truth.
- Production release tags use annotated tags `vMAJOR.MINOR.PATCH`, e.g. `v1.0.0`.
- Increment MAJOR for incompatible changes, MINOR for new backward-compatible features and PATCH for compatible fixes.
- Create a stable tag only after the corresponding Production deployment is verified.
- QA previews and feature branches do not receive stable tags. Optional release-candidate tags use a pre-release suffix such as `v1.0.0-rc.1` and must never be mistaken for Production.
- Existing `archive/*` tags are historical references; never rewrite or delete them.

Current repository check: package version is `1.0.0`; only three `archive/2026-12-09-*` tags exist. There is no verified Production release tag yet.

## 9. Current branch inventory

- develop: QA integration branch; normal feature/bugfix/security PR target.
- main: stable Vercel Preview source only. Promoted from develop after QA acceptance; not Production.
- production-release: intended Vercel Production Branch and release source; GitHub branch protection is pending. Created from stable main SHA f92a5b50b627660ef4036adff4fec152583530bc. It is excluded from Git-triggered deployment; Production deployment is manual from an exact owner-approved SHA.
- docs/reconcile-project-operating-guides: open PR #83 into develop, consolidating policy and operations documentation; merge only after current-head CI passes.
- feature/release-updates-and-pwa-prompt: open Draft PR #81 into develop. Its user-facing categories now include New, Improvement, Fix and Removal with separate badge colors; the update-consent prompt and signed-in updates page are not yet part of develop or Production.
- security/business-media-first-upload-guard-20261219: preserve; it backs open Draft PR #72 and has significant divergent changes that require review before any rebase/merge.
- dependabot/*: bot-managed; future update PRs are targeted to develop, while existing PRs targeting main require individual compatibility review.
- netlify-prod-lock: obsolete; do not use. Deletion is separate cleanup after confirming no references or active PR depend on it.
- Existing archive/2026-12-09-* tags remain historical. Stable vMAJOR.MINOR.PATCH tags are created only after a verified Production deployment.

## 10. Operational status on 24 December 2026

- Netlify active integration removed in commit `afa6dac19ae825702ee6922717aa8dbe2089698f`; the retired account/site itself has not been disabled or deleted.
- CI for that source commit passed: Quality Gate, Public UI Smoke, CodeQL, Invariants, Context Map and Full Git History Secret Scan.
- Current Vercel deployments remain locked; no Preview/Production deployment, plan change, secret edit, DNS action or Supabase write was performed.
- Local checkout still needs to pull the latest `main` commits before it is considered synchronized.
