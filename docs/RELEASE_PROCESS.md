# EAH — Release, Environments and User Updates

**Owner-approved operating model:** 24 December 2026  
**Applies to:** GitHub, Vercel, Supabase, release tags, in-app release notes and installed PWA updates.

## 1. One rule to understand the whole project

**We develop in QA, publish a stable Preview for review, then release only an explicitly approved version to Production.**

- `develop` is the QA integration branch for normal features, fixes and source-level tests.
- `main` is the stable Vercel Preview source only. It is never the Vercel Production Branch.
- `production-release` is the protected Vercel Production Branch. It changes only through a separate owner-approved PR from `main`.
- A Vercel Preview is only an isolated code deployment; it becomes a real QA environment only when its environment variables target the isolated QA services.
- A Git merge, Vercel deployment and Supabase migration are distinct actions. A Preview promotion does not authorize Production release or database changes.

## 2. Environment map

| Layer | QA integration | Stable Preview | Production |
|---|---|---|---|
| Git | `develop` | `main` | `production-release` |
| Vercel | No deployment by default | Preview environment from `main` | Production environment from `production-release` |
| Supabase | `eah-qa`, ref `qtuiklyvlboazwcgyvoz` | Same isolated QA project only | `EAH`, ref `npmpiivmdksdirrumbmt` |
| Secrets | QA-only | QA-owned values scoped to Preview/`main` only | Production-only |
| Users/data | No copied Production data or persisted fake accounts | QA data only; no production traffic | Preserve all existing real-user records |
| Release notes | Candidate notes for reviewers | Candidate notes visible only to Preview reviewers | Published Arabic notes visible only to signed-in users after release |

**Current infrastructure gap:** QA is ACTIVE_HEALTHY but has no public application tables and no applied migrations. Its encrypted backup passed integrity verification, but restore and canonical clean-install schema baseline are not verified. Do not deploy a data-backed Preview or run RLS/pgTAP until QA is bootstrapped and verified.

Production currently has 104 recorded migrations and existing application tables. The owner confirms it is already used with real users while public marketing launch is pending. Treat every existing row, account, Storage object and audit record as live operational data. Do not infer that the entire database is synthetic or delete rows by prefix. Production is never a QA target.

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

**Current state remains locked:** `web/vercel.json` still sets `git.deploymentEnabled=false`. Do not change the lock or enable Dashboard Git deployments until:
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

### Existing release_notes table — blocked pending reconciliation

A read-only Production catalog review on 24 December found `public.release_notes` with columns `id`, `version`, `title`, `body`, `audience`, `published_at`, `published_by`, and `created_at`. It has RLS policies intended for authenticated reads and super-admin writes, but `authenticated` currently has no table SELECT or INSERT privilege. QA has no `release_notes` table because its schema is empty. The table has zero records.

Do not connect the application to it until its creation is represented in the canonical migration source, QA has the table, authenticated SELECT is granted with the correct RLS policy, super-admin write boundaries pass tests, and the Production schema is separately verified. No SQL changes were made during this review.

## 6. User-facing release notes

Once the table is reconciled and QA-tested, the platform will contain:

- **Signed-in user page:** `/account/updates`. The existing account layout requires a valid session; guests are redirected to sign-in and returned to the requested route.
- **Admin authoring/publishing:** only `super_admin` may create, edit or publish a release note. Publishing records the signed-in admin identity and timestamp.
- Each note includes version, Arabic title, Arabic summary, audience, publication date and details. Only published Production notes appear to users.
- QA/draft notes remain visible only in the QA Preview and must never be read from Production or exposed to visitors.
- Every approved release PR must include a concise Egyptian-Arabic/clear-Arabic summary: what changed, what improved, who benefits and whether the user needs to do anything. Do not disclose internal security controls, vulnerabilities, secrets or infrastructure details.
- Keep versioned history; never overwrite old release notes to change what a user previously saw.

## 7. PWA update behavior

Current source uses Serwist with `skipWaiting: true`, so a new Service Worker can replace the active worker without a deliberate user action. The current registration does not present a visible update-available prompt.

Target behavior:
1. A new version is detected when the registered Service Worker has a waiting update.
2. The installed PWA and normal browser show a branded, accessible message: `في تحديث جديد من EAH`.
3. The user can choose `حدّث الآن` or `لاحقًا`.
4. On approval, the page tells the waiting worker to activate, waits for `controllerchange`, then reloads once.
5. Queue flushing, offline fallback, private-page network-only policy and user data must remain intact.
6. Check for updates on load and when the app returns to the foreground; do not poll aggressively or cause update/reload loops.

The update prompt must be tested on desktop and installed Android/iOS PWA, with an old tab open during a new Preview deployment. No Production update prompt may be shown merely because QA has a newer commit.

## 8. Semantic versioning and Git tags

- `web/package.json` is the version source of truth.
- Production release tags use annotated tags `vMAJOR.MINOR.PATCH`, e.g. `v1.0.0`.
- Increment MAJOR for incompatible changes, MINOR for new backward-compatible features and PATCH for compatible fixes.
- Create a stable tag only after the corresponding Production deployment is verified.
- QA previews and feature branches do not receive stable tags. Optional release-candidate tags use a pre-release suffix such as `v1.0.0-rc.1` and must never be mistaken for Production.
- Existing `archive/*` tags are historical references; never rewrite or delete them.

Current repository check: package version is `1.0.0`; only three `archive/2026-12-09-*` tags exist. There is no verified Production release tag yet.

## 9. Current branch inventory

- `main`: current stable-source candidate.
- `develop`: created 24 December from the latest `main` commit after hosting-removal CI passed; not yet deployed.
- `security/business-media-first-upload-guard-20261219`: preserve; it backs open Draft PR #72 and has significant divergent changes that require review before any rebase/merge.
- `dependabot/*`: bot-managed dependency PR branches.
- `netlify-prod-lock`: obsolete; 1,285 commits behind `main` and contributes zero unique commits relative to the merge base. Do not use it. Delete only after verifying no references or active PR depend on it.
- Existing tags `archive/2026-12-09-discovery-qa`, `archive/2026-12-09-ux-2027`, `archive/2026-12-09-ux-visual-polish` remain historical.

## 10. Operational status on 24 December 2026

- Netlify active integration removed in commit `afa6dac19ae825702ee6922717aa8dbe2089698f`; the retired account/site itself has not been disabled or deleted.
- CI for that source commit passed: Quality Gate, Public UI Smoke, CodeQL, Invariants, Context Map and Full Git History Secret Scan.
- Current Vercel deployments remain locked; no Preview/Production deployment, plan change, secret edit, DNS action or Supabase write was performed.
- Local checkout still needs to pull the latest `main` commits before it is considered synchronized.
