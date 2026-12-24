# EAH — Release, Environments and User Updates

**Owner-approved operating model:** 24 December 2026  
**Applies to:** GitHub, Vercel, Supabase, release tags, in-app release notes and installed PWA updates.

## 1. One rule to understand the whole project

**We develop in QA, accept a stable Preview, then release only an explicitly approved version to Production.**

- `develop` is the QA integration branch. It is not a Vercel deployment source by default.
- `main` is the stable Vercel Preview-only source. It is never the Vercel Production Branch.
- `production-release` is the intended Vercel Production Branch/source. It changes only through a separate owner-approved PR from `main`.
- A Vercel Preview is an isolated deployed copy of code; it becomes a real QA environment only when every environment variable points to the dedicated QA services.
- A Git merge, Vercel deployment and Supabase migration are separate actions. None silently authorizes the other two.

## 2. Environment map

| Layer | QA integration | Stable Preview | Production |
|---|---|---|---|
| Git | `develop` | `main` | `production-release` |
| Vercel | No deployment by default | Preview from `main` | Manual Production deployment from approved `production-release` SHA |
| Supabase | `eah-qa`, ref `qtuiklyvlboazwcgyvoz` | Same isolated QA project only | `EAH`, ref `npmpiivmdksdirrumbmt` |
| Secrets | QA-only credentials | QA-owned values scoped to Preview/`main` | Production-only |
| Users/data | No copied Production users/data; no persisted fake accounts | No persisted fake accounts or Production data | Preserve all existing records; no test mutations |
| Release notes | Draft notes visible only to QA reviewers | Published candidate reviewed before release | Published notes visible after approved release |

**Current infrastructure gap:** QA is ACTIVE_HEALTHY but has no EAH application tables or application migrations. Its encrypted backup passed integrity verification, but restore and canonical clean-install schema baseline are not verified. Do not enable data-backed Preview or run RLS/pgTAP until QA is bootstrapped and verified.

Production has 104 recorded migrations and existing application tables. Ten timestamped source migrations are not recorded in Production. Do not infer they are safe to batch-apply. Preserve all existing data and verify each reviewed change on QA first.

## 3. Git branch rules

### Long-lived branches

| Branch | Meaning | Allowed changes |
|---|---|---|
| `develop` | QA integration source | Reviewed feature/fix/security PRs after source CI |
| `main` | Stable Preview source only | Reviewed `develop → main` promotion after QA acceptance |
| `production-release` | Intended Production source/Branch | Owner-approved `main → production-release` release PRs and reviewed hotfixes |

### Short-lived branches

- `feature/<short-description>`, `bugfix/<short-description>`, `security/<short-description>`: branch from `develop`; PR back to `develop`.
- `hotfix/<short-description>`: branch from `production-release`; reviewed PR into `production-release`, then reconcile the accepted fix to `main` and `develop`.
- `dependabot/*`: bot-managed; do not rename or manually edit.

No direct pushes to `develop`, `main` or `production-release`. Protect all three against force-push and deletion. Require PR review and current CI status checks. Require explicit owner approval for `production-release`.

### Pull Request path

1. Branch from the correct long-lived base.
2. Open a PR into `develop` (or `production-release` only for a hotfix).
3. Require Quality Gate, CodeQL, Invariants, full-history secret scan and relevant UI checks.
4. For database/migration/security changes, QA restore, catalog/grant checks and RLS/pgTAP must be real PASS results, not SKIPPED.
5. Merge accepted work into `develop`; after QA acceptance, open a reviewed `develop → main` PR.
6. Review the stable Preview from `main` once hosting is authorized.
7. Only when the owner requests a Production release, open a separate `main → production-release` PR with the exact code version, migration manifest, version bump and Arabic release summary.
8. Merge the Production PR only after required branch protection, owner approval and separate database change approvals. The merge updates the Production source; it does not deploy. A separate explicit owner request is required for manual Production deployment.

A failed, blocked or skipped check never counts as approval. Production and QA migrations are run separately and only after their own backup, target and approval checks.

## 4. Vercel deployment routing

The intended Vercel **Production Branch is `production-release`**. After every release gate closes, only `main` may create automatic Preview deployments. `develop`, `production-release`, feature branches and all other branches must remain excluded from automatic deployment.

The intended repository config is:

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

Vercel documents that a branch matching multiple rules deploys if at least one matching rule is true. The wildcard therefore blocks all branches except the explicit `main` Preview exception; `production-release` remains excluded from Git-triggered deployment.

**Current state remains locked:** `web/vercel.json` sets `git.deploymentEnabled=false`. Do not change it until:
- a commercially eligible Vercel plan or written approval exists;
- QA has a verified restore, schema baseline and RLS/pgTAP;
- Preview secrets are verified to belong to QA;
- Dashboard Production Branch is confirmed as `production-release`;
- SSO, Root Directory `web/`, build settings and branch-specific Preview URL are verified;
- GitHub branch protections are active on all three long-lived branches.

Production deployment is a separate manual action from the approved `production-release` SHA. Never use Production credentials in Preview. Do not use Vercel Hobby for EAH commercial hosting without written approval for the exact usage or an owner-approved eligible plan.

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
