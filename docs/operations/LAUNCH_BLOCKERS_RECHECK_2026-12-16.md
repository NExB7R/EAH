# EAH — Launch Blockers Recheck — 2026-12-16

**Repository:** `NExB7R/EAH`  
**Main at review:** `be8318763c75ebfa76bcd8873253c58ce8d61b7b`  
**Latest verified application fix:** `34b0a47f6560815a3aa0695143a4134cee22553c`  
**Supabase project:** `npmpiivmdksdirrumbmt` (primary EAH — read-only inspection only)  
**Vercel project:** `eah` / `prj_Wat1k5gK0vWXRi0n9bMhpQD20j9T`

## Executive decision

**NO-GO for inserting real activity data through the current release path or launching publicly until the direct-read policy gap and deployment blockers below are closed.**

This recheck used read-only repository/account inspection and read-only SQL queries. The two role-visibility probes ran inside transactions followed by `ROLLBACK`. No rows, policies, grants, migrations, environment variables, Cloudinary objects, domains, or deployments were changed.

## P0 — Confirmed direct-read exposure in the primary database

### Live database evidence

The primary database currently contains:

| Aggregate | Rows |
|---|---:|
| Total `businesses` | 50 |
| Published | 50 |
| Drafts | 0 |
| `qa-test-*` slugs | 50 |
| Other slug prefixes | 0 |
| Linked owner profile | 0 |
| Ownerless | 50 |

All 50 rows are legacy QA fixtures, not real activities. Each has a legacy `cover_image_url`; none has a `logo_url`. The `business_media` table itself currently has no rows.

The public-visibility helper `private.is_public_non_qa_business(uuid)` correctly excludes `qa-test-*`, `demo-*`, and `eah-qa-test-*`. However, the live `businesses_public_select` RLS policy is broader:

```sql
FOR SELECT TO anon, authenticated
USING (is_published = true)
```

The live database also grants column-level SELECT privileges even though table-wide SELECT privileges are false:

- `anon`: column-level SELECT is present for public business columns.
- `authenticated`: column-level SELECT is present, including `owner_profile_id`.

Read-only role probes confirmed:

- Under `SET LOCAL ROLE anon`, a direct column-scoped query could read all 50 `qa-test-*` records.
- Under `SET LOCAL ROLE authenticated`, a direct column-scoped query could also read all 50 records.
- `authenticated` has SELECT privilege on `businesses.owner_profile_id`.

No owner IDs or business names were retrieved in these probes. The 50 present fixtures currently have no linked owner. The risk is that after real activities are inserted, any authenticated user could directly read the owner-profile linkage of every published activity through the same broad policy. Public role queries can also read the existing published QA fixtures.

This is a release blocker. Application-side slug filtering is not an adequate substitute for RLS.

### Existing source-level fix

The repository already contains:

- `web/supabase/migrations/20261211120000_restrict_direct_business_reads_to_public_anon.sql`
- `web/supabase/tests/business-direct-read-role-boundary.test.sql`
- `web/supabase/tests/public-qa-fixture-boundary.test.sql`

The migration changes the direct public policy to `TO anon` only and excludes all three synthetic slug prefixes. The dedicated `businesses_owner_select` and `businesses_admin_all` policies remain responsible for authenticated owner/admin access.

The live Supabase migration history inspected on 16 December ends at `20261211110948`; it does not contain `20261211120000`. The source migration is therefore pending in the live database, not proven applied. The GitHub RLS/pgTAP job has previously marked its DB steps as skipped because no dedicated QA database was configured.

**Required sequence:** reconcile the migration lineage; create/obtain an explicitly approved isolated QA database; apply the reviewed migration there; run direct-read tests as anon, authenticated non-owner, owner and admin; verify column grants and the private helper; then prepare a separate reviewed production-forward migration and rollback/repair plan. Do not run the existing migration or any test directly against the primary EAH project.

## P0 — QA activity data must remain quarantined

The 50 current rows use the `qa-test-*` slug prefix, are marked published, and have no owner. The current application/source includes QA slug exclusions and a database helper, but the live direct-read policy does not enforce the same boundary.

Do not delete, bulk-update, claim, or republish these 50 rows as part of launch preparation. Preserve their legacy cover pointers. After the RLS fix is verified, conduct a separate child-reference/retention audit and use an owner-approved cleanup plan if the fixtures are to be retired. Real activities must use real non-QA slugs and be created as new records through the admin workflow; they must not reuse or claim these fixtures.

## P1 — Vercel plan and current deployment

The authenticated Vercel Git context currently identifies the EAH team as **Hobby**. Vercel's Terms restrict Hobby to personal or non-commercial use. EAH is intended to be a business discovery/marketing product with advertising and paid packages; public commercial production on Hobby is not an approved target.

The current Vercel project inventory shows:

- Latest production deployment: `READY`, created 14 November 2026.
- Source commit: `62e152d3a1d834416a4a307a279a9403298fb18f`, older than current `main`.
- Project SSO protection: enabled for all deployments except custom domains.
- The attached project-domain inventory returned only `eah-sq.vercel.app`; no verified owner-controlled custom apex domain was returned.
- Project Node runtime: `24.x`, consistent with GitHub CI.
- The Vercel project response reported `live=false`; this alone does not establish the suspension cause or a reliable current pause state.

Do not deploy, promote, unpause, change billing, alter DNS, or create a Preview as a diagnostic. A compliant commercial plan/provider, current usage/billing review, public-domain strategy and dashboard protection review are required first.

## P1 — Vercel upload-body incompatibility

Vercel's default Function request-body limit is 4.5 MB. EAH currently accepts larger bodies on order attachments, comment images, admin/merchant business images and AI transcription. Those routes may receive HTTP 413 before application validation.

Vercel announced a 20 MiB Public Beta on 20 November 2026. It requires 4 GB Performance memory and Node.js/Python/Bun Functions; Edge runtime remains capped at 4.5 MB, and enabling the beta changes what Middleware receives. This is not a Hobby workaround and should not be enabled without a reviewed middleware compatibility test.

Preferred durable solution remains an owner-approved signed direct-upload/storage adapter. Preserve content verification, ownership, authenticated private order delivery, HMAC proof, idempotency, rate limits and safe cleanup. Do not silently lower the existing file-size contract or deepen a provider dependency that the EAH hosting policy has not approved.

## P1 — Preview credentials and QA cost

The Vercel environment inventory contained 35 records across 20 unique variable names. `SUPABASE_SERVICE_ROLE_KEY` currently targets Production, Preview and Development. Values were not decrypted or compared; Preview/Development are not proven isolated.

The connected Supabase account returned only the primary EAH project and no development branches. The quoted price for a separate Supabase development branch is **USD 0.01344/hour** (approximately USD 9.68 for 30 continuously running days). No branch was created. Do not point Preview/Development to the primary database or reuse its Service Role key.

Before any Vercel Preview execution, obtain an isolated QA project and its own URL, publishable key and Service Role key; remove the primary production key from non-production targets and verify target-specific canonical URLs.

## P1 — Media lifecycle work still open

The media audit in `docs/MEDIA_ASSET_LIFECYCLE_AUDIT_2026-12-15.md` remains current:

- First published logo/cover creation can race; there is no partial unique index on `(business_id, media_type)` for published `logo`/`cover` rows.
- Business-media, avatar, comment and private order assets do not yet have a provider-neutral asset registry and durable cleanup outbox.
- Legacy `cover_image_url` pointers exist on all 50 QA activities and must be preserved until a separately reviewed retirement plan.

Do not add the unique index before the duplicate preflight and isolated concurrency tests. Do not delete Cloudinary objects by URL or age alone.

## Release order

1. Close the direct-read RLS/column-grant exposure on isolated QA, with role-based pgTAP tests.
2. Reconcile migration history and prepare an approved production migration plan; preserve the primary database until that plan is explicitly authorized.
3. Keep the 50 QA activities quarantined; audit dependent data before any retirement/cleanup.
4. Resolve Vercel commercial-plan eligibility or select another owner-approved host.
5. Resolve the 4.5 MB upload limit using a reviewed 20 MiB beta compatibility test or signed direct uploads to an approved storage provider.
6. Isolate Preview credentials and choose/approve the QA environment and its cost.
7. Finish business-media atomic uniqueness and the broader asset lifecycle design/test.
8. Re-run Quality Gate, CodeQL, Invariants, Context Map, browser UI tests, and full RLS/pgTAP. A skipped database job is not a pass.
9. Verify real admin create-without-owner, optional single-owner linking, media upload, publish, discovery/search, public detail page, and role-isolation journeys.
10. Only after all gates and explicit release authorization: verify Vercel dashboard Root Directory, Git deployment locks, SSO/custom domains, env scopes, Cron configuration, usage, and promote one tested commit.

## Audit boundary

No production write, migration, fixture creation/cleanup, credential read/decryption, Cloudinary operation, Vercel build/deployment, paid plan change, resource provisioning, or DNS change was performed.
