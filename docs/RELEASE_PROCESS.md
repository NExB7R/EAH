# EAH — Release, Environments and User Updates

**Owner-approved operating model:** 24 December 2026  
**Applies to:** GitHub, Vercel, Supabase, release tags, in-app release notes and installed PWA updates.

## 1. One rule to understand the whole project

**We develop in QA, test and approve there, then move only the approved code and schema changes to Production.**

- QA is for trying code, migrations, new UI, fixes and browser journeys before users are affected.
- Production is the stable system that serves real users when EAH launches. It is never a test database.
- A Vercel Preview is only an isolated deployed copy of code; it becomes a real QA environment only when all of its environment variables point to the dedicated QA services.
- A Git merge, Vercel deployment and Supabase migration are three distinct actions. None silently authorizes the other two.

## 2. Environment map

| Layer | Development / QA | Production |
|---|---|---|
| Git | `develop` and reviewed feature branches | `main` |
| Vercel | Preview from `develop` | Manual Production deployment from approved `main` SHA |
| Supabase | `eah-qa`, ref `qtuiklyvlboazwcgyvoz` | `EAH`, ref `npmpiivmdksdirrumbmt` |
| Secrets | Dedicated QA credentials only | Production credentials only |
| Users/data | No copied Production users or data; no persisted fake accounts | Preserve all existing records; no test mutations |
| Release notes | Draft notes visible only to QA reviewers | Published notes visible to signed-in users after release |

**Current infrastructure gap:** QA is ACTIVE_HEALTHY but currently has no public application tables and no applied migrations. Its encrypted backup passed integrity verification, but restore and a canonical clean-install schema baseline are not verified. Do not deploy data-backed Preview or run RLS/pgTAP until QA is bootstrapped and verified.

Production currently has 104 recorded migrations and existing application tables. The latest read-only inventory showed one profile, 50 business rows and 10 offer rows; the prior read-only classification identified the 50 business rows as synthetic/demo-prefixed. Do not infer that the system has launched or use Production as a substitute QA target. Preserve all current data until a separately approved recovery/cleanup plan exists.

## 3. Git branch rules

### Long-lived branches

| Branch | Meaning | Allowed changes |
|---|---|---|
| `main` | Stable Production source | Only approved releases and emergency fixes |
| `develop` | QA integration source | Features/fixes that have passed code review and CI |

### Short-lived branches

- `feature/<short-description>`: one feature; branch from `develop`; PR back to `develop`.
- `bugfix/<short-description>`: normal defect fix; branch from `develop`; PR back to `develop`.
- `hotfix/<short-description>`: urgent Production fix; branch from `main`; PR into `main`, then merge/cherry-pick the approved fix back into `develop`.
- `security/<short-description>`: only for a separately tracked security fix with its own review and evidence.
- `dependabot/*`: bot-managed; do not rename or manually edit.

No direct pushes to `main`. Do not work on two branches in the same local checkout concurrently. Keep each branch focused and delete it after its PR is merged once GitHub access allows.

### Pull Request path

1. Branch from the correct long-lived base.
2. Open a PR into `develop` (or `main` only for a hotfix).
3. Wait for Quality Gate, CodeQL, Invariants, secret scan and relevant UI checks.
4. For database/migration/security changes, QA restore, catalog/grant checks and RLS/pgTAP must be real PASS results, not SKIPPED.
5. Merge into `develop`; review the Vercel Preview once QA hosting is authorized.
6. After acceptance, create a release PR from `develop` into `main`. Include the Arabic user-facing summary and the exact migration set.
7. Merge only after owner approval. Production is deployed manually from the exact approved `main` SHA.

A failed/blocked/skipped check never counts as approval. Production and QA migrations are run separately and only after their own backup, target and approval checks.

## 4. Vercel deployment routing

The intended Vercel **Production Branch is `main`**. When eligible and QA is ready, only `develop` should create automatic Preview deployments; pushes to `main` must not trigger automatic Production deployment.

The intended repository config is:

```json
{
  "git": {
    "deploymentEnabled": {
      "*": false,
      "develop": true
    }
  }
}
```

Vercel documents that a branch matching multiple rules deploys if at least one matching rule is true. Therefore the wildcard blocks all branches and the explicit `develop: true` exception permits only QA Preview.

**Current state remains locked:** `web/vercel.json` sets `git.deploymentEnabled=false`. Do not change it until:
- a commercially eligible Vercel plan or written approval exists;
- QA has a verified restore, schema baseline and RLS/pgTAP;
- Preview secrets are verified to belong to QA;
- Dashboard Production Branch is confirmed as `main`;
- SSO, Root Directory `web/`, build settings and branch-specific Preview URL are verified.

Production deployment is a separate manual action from the approved `main` SHA. Never use Production credentials in Preview. Do not use Vercel Hobby for EAH commercial hosting without written approval for the exact usage or an owner-approved Pro plan.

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

The first release-note catalogue is source-controlled in `web/lib/releases/release-notes.ts`, not stored in the legacy database table. This ties every note to the exact Git commit that contains the user-facing feature.

- **Signed-in user page:** `/account/updates`. It is inside the authenticated account area; guests are redirected to sign-in and returned to the requested route.
- The dashboard includes a visible Updates card with the count of notes visible in the current environment.
- Each note includes a semantic version, Arabic title, short Arabic summary, category, publication date and a concise list of user-visible changes.
- Notes with status `preview` appear only on non-Production builds (QA/local). Production code displays only entries explicitly changed to `published`.
- Every release PR must add or update the matching Arabic note. During QA it stays `preview`; in the approved release PR to `main`, change its status to `published`, set the actual release version/date, and ensure the package version matches.
- Never publish internal infrastructure details, secret names, vulnerabilities, database security controls or QA-only behavior.
- Keep the old release entry unchanged after publication. New releases append a new item.

The legacy `public.release_notes` table in Production is not used by this feature: QA lacks that table and authenticated lacks effective SELECT privilege. Do not write to it or alter its schema until a separately approved migration has been reconciled and tested on QA.

## 7. PWA update behavior

The update prompt is mounted globally by `SwRegister`. Serwist now uses `skipWaiting: false` so a new worker waits for user approval rather than replacing the active worker immediately.

1. The browser registers `/sw.js` with `updateViaCache: 'none'` and inspects the registration for a waiting worker.
2. A waiting update is shown only when an existing worker already controls the page; first installation does not show an update prompt.
3. The installed PWA and normal browser show a branded, accessible message: `في تحديث جديد من EAH`.
4. The user can choose `حدّث الآن` or `لاحقًا`.
5. On approval, the page tells the waiting worker to activate. Existing controlled tabs reload once on `controllerchange`; a first-time installation does not force a reload.
6. Update checks run on registration and when the app returns to the foreground; there is no aggressive polling.
7. Queue flushing, offline fallback, private-page network-only policy and public-image cache restrictions remain intact.

Manual acceptance remains required on desktop and installed Android/iOS PWA: keep an old tab open, publish a new QA Preview, verify the prompt, choose "لاحقًا", continue using the current tab, then choose "حدّث الآن" from a fresh session and verify the app reloads once with the new build. No Production update prompt may be shown merely because QA has a newer commit.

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
