# EAH — Hosting and Release Policy

**Snapshot:** 2 January 2027 (Cairo; read-only reconciliation)  
**Provider:** Vercel only  
**Git routing:** develop = QA integration; main = stable Preview; production-release = Production Branch  
**Current deployment state:** all Git deployments remain locked  
**Release rule:** Production changes only through an owner-approved PR into production-release

## 1. Vercel account and project state

- Team `eah-74a0` remains on Hobby; the linked project API reports `live=false`.
- Project eah is linked to NExB7R/EAH; project API reports live=false.
- SSO protection is enabled for every deployment URL except custom domains. The 2 January project-domain inventory contains only `eah-qa-74a0.vercel.app` (Git branch `develop`) and `eah-sq.vercel.app`; no custom domain is attached.
- web/vercel.json currently sets git.deploymentEnabled=false; no Git push should trigger a deployment under the current source lock.
- A previous Preview attempt failed closed because Preview lacked its own QA-only SUPABASE_SERVICE_ROLE_KEY. Never copy the Production key into Preview.
- Read-only Vercel history on 1 January 2027: the latest READY deployment is from `brand/1230-223345` at `17107cb563154a61636b2654ad9c471388bc162b` (target metadata is null); it is not the accepted stable Preview. The latest returned `main` deployments are dated 14 November 2026 and carry `target: production`. No deployment for `production-release` was returned. This does not prove the current Dashboard Production Branch; it is a routing discrepancy that must be checked in Vercel before enabling any deployment.
- The Vercel project reports SSO protection enabled for all deployment URLs except custom domains. The project-domain API returned only `eah-qa-74a0.vercel.app` (branch `develop`) and `eah-sq.vercel.app`; the project metadata's other aliases are also `*.vercel.app`. No custom domain was returned. Therefore no unauthenticated public monitor target is currently established; do not point PR #227 at a protected Vercel alias or disable SSO to make it work. The monitor needs an owner-approved unprotected custom domain or a separately reviewed, narrowly scoped automation-bypass design.
- Git branch production-release was created from stable main SHA f92a5b50b627660ef4036adff4fec152583530bc. It has not been deployed and its branch protection is not yet verified.

## 2. Branch-to-environment routing

| Git branch | Role | Vercel environment | Supabase target |
|---|---|---|---|
| develop | QA integration; feature and bugfix PR target | No automatic deployment | Dedicated QA project only when its schema/restore is ready |
| main | Stable Preview source; receives QA-accepted promotion PRs | Preview only | QA project only |
| production-release | Intended Production source (branch protection pending) | Production, manual deploy only | Primary EAH Production project |
| feature/*, bugfix/*, security/*, dependabot/* | Review and CI branches | No automatic deployment | No shared database |

The intended Vercel Dashboard Production Branch is production-release. The only automatic Preview branch is main. The target repository routing rule, after all gates close, is:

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

Vercel states that if a branch matches multiple rules, any matching true rule enables deployment. The wildcard blocks all branches except main. production-release stays disabled for Git-triggered deployment even though it is the configured Production Branch.

Do not apply this allow-list or change Dashboard routing yet. The all-deployments lock remains until commercial eligibility, QA readiness and routing are proven. Do not leave the Dashboard Production Branch at main when enabling Preview; that would make main a Production deployment source.

## 3. Stable Preview URL

The intended stable Preview branch URL is:

https://eah-git-main-eah-74a0.vercel.app

Vercel branch URLs follow the latest deployment from that branch. However, this address appeared in historical Production deployment metadata while main was previously the Production Branch. Do not circulate it until:
1. Dashboard Production Branch is production-release;
2. a READY Preview is created from main;
3. the deployment target is verified as Preview;
4. SSO/Deployment Protection and noindex,nofollow are verified.

No custom preview domain or DNS change is needed or authorized for this target.

## 4. Commercial-plan gate

Vercel's current Terms of Service §4 restrict Hobby use to personal or non-commercial use ([official terms](https://vercel.com/legal/terms)). EAH's intended operating model includes onboarding business activities and may later include ads/paid packages; the current project has not confirmed external customer or business-owner adoption. A private Preview label does not by itself remove the commercial-use restriction. Do not use Hobby for commercial EAH activity unless Vercel confirms in writing that this exact use is permitted or the owner approves a commercially eligible plan. Vercel's Git documentation says the Production Branch is configured in Project Settings → Environments → Production → Branch Tracking; that actual setting was not exposed by the read-only project API, so verify it manually before any deployment routing change ([Git deployment documentation](https://vercel.com/docs/git)).

No plan upgrade, card, billing edit, credit purchase or auto-recharge is authorized by this policy.

## 5. QA and secret separation

- QA project eah-qa, ref qtuiklyvlboazwcgyvoz, is ACTIVE_HEALTHY on PostgreSQL 17.12. The latest read-only catalog check found 85 public application tables with RLS enabled, plus the private schema. The Supabase migration list is empty and supabase_migrations.schema_migrations is absent. public.release_notes exists but is empty; RLS policies exist and browser roles have no direct SELECT/INSERT. The canonical qa-baseline/manifest.json remains NOT_READY; its source inventory, schema hash, isolated restore evidence and default-ACL review are not verified. The private HMAC-key table has RLS disabled in QA, no direct browser/service-role table grants and zero rows; migration #214 exists in source only and must be tested on the disposable restore target, not applied to persistent QA as a shortcut.
- The encrypted QA backup passed checksum/integrity verification, but remote restore and a canonical clean-install baseline are NOT VERIFIED.
- Read-only ACL recheck (1 January 2027): all 85 current `public` tables in QA and Production are owned by `postgres`. The `postgres`-created public-table defaults are the scope of migration #219. `supabase_admin` also has platform-managed `public` defaults for future objects; current Supabase documentation describes the standard behavior and notes that these grants do not bypass RLS, but automatic Data API exposure and remaining SQL-level privileges must still be checked. Verify the Dashboard setting **Automatically expose new tables** and test a disposable object before claiming future-object least privilege. The internal `supabase_admin` defaults are not alterable by `postgres`; do not attempt to mutate this managed role.
- `private` schema USAGE is currently granted to `anon` and `authenticated` in both environments; no direct table privileges for `anon`, `authenticated` or `service_role` were found on `private.phone_search_hmac_keys`. A separate 1 January catalog check found Production RLS enabled (`FORCE RLS` off) with one existing row, while QA RLS is disabled (`FORCE RLS` off) and the table is empty. PostgREST schema exposure could not be verified through the available read-only SQL session. Do not equate schema USAGE with API exposure, and preserve the Production row. Supabase's [Securing your API](https://supabase.com/docs/guides/api/securing-your-api) and [Using Custom Schemas](https://supabase.com/docs/guides/api/using-custom-schemas) guides distinguish API schema exposure from PostgreSQL `USAGE` and table grants; verify the exposed-schema setting before making a reachability claim.
- RLS/pgTAP and database security companion checks remain SKIPPED/BLOCKED until QA restore, schema, default grants and tests pass.
- Preview has QA-scoped Supabase URL, publishable key and EAH_QA_ALLOWED_PROJECT_REF; the QA Service Role is absent. This is fail-closed behavior, not permission to copy the Production key.
- Preview third-party secrets for Cloudinary, OpenRouter, Upstash and Turnstile exist in Vercel metadata, but their ownership/value provenance has not been compared. Treat them as UNVERIFIED until the owner confirms they belong to QA-only provider accounts/keys.
- Production Supabase has 114 recorded migrations (latest recorded version 20261227022707 at this review) and real operational data. Its 85 public tables remain live. Never use Production for tests, seeds, fixtures, QA migrations or cleanup.

## 6. Owner-approved Production release

1. Develop and test changes on short-lived branches into develop.
2. After QA acceptance, merge the reviewed develop-to-main PR and verify the stable Preview.
3. When the owner explicitly requests a Production release, prepare the exact main-to-production-release PR with passing CI, release notes, version and exact migration manifest.
4. Require explicit owner approval and protected-branch checks before merging.
5. The merge into production-release updates the release source only and must not deploy automatically. After a separate owner release request, manually deploy the exact approved SHA to Production and verify health, logs and smoke checks.
6. Create the stable semantic Git tag and mark Arabic release notes as published only after successful verification.

Do not use CLI Production deployments, promotions, aliases or manual redeploys as shortcuts. A Git merge does not authorize a Supabase migration; database changes require their own target, backup, QA evidence and separate approval.

## 7. Retired hosting provider

Netlify has been removed from active source, package dependencies, build configuration and runtime detection. Dated build incidents are archival evidence only. The old Netlify account/site was not disabled or deleted by repository changes; that is a separate account-owner operation.

## 8. Data and rollback safeguards

- No SQL, DDL, DML, migration, RLS change, Auth mutation, Storage write/delete or cleanup without a verified target, recovery plan and exact owner approval.
- Never delete existing accounts, audit history or unclassified Storage objects as part of QA setup.
- Code rollback, Production deployment rollback and database rollback are separate operations.
- Record PASS, SKIPPED, CANCELED, BLOCKED and NOT VERIFIED distinctly.
