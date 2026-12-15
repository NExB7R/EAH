# Media Asset Lifecycle Audit — 2026-12-15

## Scope and evidence

This review covers the current `main` source at `362b6cb1f535f7e57ae6880cd43916e44eaff24e`, with the business-media implementation last changed in `34b0a47f6560815a3aa0695143a4134cee22553c`.

Reviewed paths include:

- `web/app/api/admin/upload-business-image/route.ts`
- `web/app/api/merchant/upload-business-image/route.ts`
- `web/app/api/upload/avatar/route.ts`
- `web/app/api/upload/comment-image/route.ts`
- `web/app/api/orders/upload/route.ts`
- `web/app/api/orders/[orderId]/attachments/[index]/route.ts`
- `web/app/comments/actions.ts`
- `web/app/businesses/[slug]/order-actions.ts`
- `web/lib/cloudinary.ts`
- `web/lib/order-attachment-security.ts`
- `web/lib/comment-image-ownership.ts`
- `web/supabase/tests/business-media-sync.test.sql`

The linked EAH database was inspected read-only for table definitions, indexes, constraints, RLS policies, grants, trigger definitions, and aggregate reference counts. No SQL writes, migrations, fixture creation, object deletion, or deployment were performed.

## Findings

### 1. Business logo and cover — first-row race remains open

Both the admin and merchant upload handlers use compare-and-set updates when a published `business_media` row already exists. They also re-read the exact uploaded URL after an ambiguous write and retain the object if that confirmation cannot be completed. These are important safeguards.

When no published row exists, however, both handlers use a separate `INSERT`. Two requests can both observe an empty result and race to create the first row. The current database has no uniqueness constraint for a published primary image. The sync trigger chooses one row by `sort_order, created_at, id`, so duplicate published primary rows can leave the displayed legacy mirror dependent on ordering.

**Recommended database invariant:**

```sql
CREATE UNIQUE INDEX business_media_one_published_primary_per_business
  ON public.business_media (business_id, media_type)
  WHERE is_published IS TRUE
    AND media_type IN ('logo', 'cover');
```

This protects one published logo and one published cover per activity without restricting multiple menu/gallery images or unpublished drafts.

Before adding the index, a migration must fail closed if duplicate published primary rows exist. It must not silently delete or choose a winner. The two upload handlers should translate the expected `23505` conflict into a clear `409` response after their exact-URL confirmation logic. If confirmation is unknown, return `503` and retain the uploaded object. If the exact reference is absent, cleanup may be attempted and the losing request should return `409`.

Required isolated-database tests:

- one published logo and one published cover per activity are accepted;
- a second published logo or cover for the same activity fails with `23505`;
- multiple menu and gallery rows remain allowed;
- unpublished primary rows do not block a published primary row;
- the trigger continues to mirror logo/cover changes correctly;
- two concurrent first-row inserts leave exactly one published primary row;
- the losing handler never deletes an object whose persisted reference cannot be ruled out.

### 2. Legacy business image pointers must be preserved

The current database contains legacy `businesses.cover_image_url` references even though `business_media` has no rows. Public business detail and admin editing still read the legacy cover field as a fallback. The trigger mirrors canonical `business_media` logo/cover rows back to those legacy columns.

Do not infer that an empty `business_media` table means there are no live business images. Do not bulk-clear legacy columns, backfill media rows, or delete provider objects as part of the uniqueness fix. Any legacy backfill needs a separate inventory, explicit URL validation, a reversible migration, and QA coverage.

### 3. RLS and trigger boundary

The inspected `business_media` table has RLS enabled. Its read policies permit owner/admin reads and public reads only for published media belonging to a public non-QA activity. There are no insert/update/delete policies for ordinary authenticated clients. The application currently performs writes through the server service client after route-level admin or merchant ownership checks.

The `business_media` synchronization trigger calls private `SECURITY DEFINER` functions with an empty `search_path` and schema-qualified table/function references. Direct `EXECUTE` was not granted to `anon`, `authenticated`, or `service_role` in the inspected state. Preserve these boundaries in any migration; do not expose the private helpers or move them into the public API schema.

### 4. Profile avatars

The avatar route uses compare-and-set on the exact previously read URL. Its delete path detaches the exact current pointer before attempting provider deletion, and it does not delete when a concurrent replacement wins. The tests cover these branches.

A successful avatar replacement does not delete the previous object. This is intentional until global reference accounting exists; avatar URLs can be consumed by related UI projections and must not be removed based only on the upload request's old value.

### 5. Comment images

Comment uploads are stored under the current user's `eah/comments/{userId}` namespace. Comment creation validates that every attached URL belongs to the same user and configured Cloudinary account; it also enforces the comment image-count schema.

Comment deletion is a soft delete and retains `image_urls`. The upload route has no durable upload-intent record, so an image uploaded but never attached can become an orphan. A cleanup job must not remove images from deleted comments until retention and moderation requirements are explicitly defined.

### 6. Private order attachments

Order images and voice files use Cloudinary authenticated delivery. The upload path validates content/size and uses provider-measured voice duration. The HMAC proof binds the user, URL, size, MIME type, kind, and optional duration, and expires after two hours before attachment to an order.

Order creation verifies the proof before persisting attachment metadata in `order_requests.attachments`. The read route uses the session-bound order query (RLS), validates the signed asset URL and metadata, and responds with private/no-store headers. Provider cleanup currently occurs only on specific upload/proof failures. Abandoned uploads and failed/expired submission flows are not covered by a durable retry queue.

Do not move order assets into the public image namespace or use the public `deleteImage` helper for them. Their authenticated delivery and order-level authorization are separate security requirements.

### 7. Provider cleanup and orphan risk

The current provider deletion calls are deliberately narrow. Avatar deletion detaches its profile pointer first. Business logo/cover/menu/gallery deletion detaches database references but does not destroy Cloudinary objects. Replaced business media and replaced avatars can remain in Cloudinary. Comment and order uploads can also be abandoned before a durable reference is created. Several cleanup attempts are best-effort and have no durable retry/dead-letter record.

Do not add bulk Cloudinary deletion or an age-only cleanup script. A safe future lifecycle needs:

1. a provider-neutral asset identity (not only a delivery URL);
2. canonical references for profiles, business media/legacy pointers, comments, and private orders;
3. an upload-intent/asset state machine to track provider-success/database-failure cases;
4. transactional reference changes and an idempotent deletion outbox;
5. a grace period, retry/backoff, dead-letter visibility, and a dry-run report;
6. a provider adapter so the temporary Cloudinary dependency can be replaced without changing business records.

The reference model must account for the fact that `businesses.logo_url` and `cover_image_url` are currently mirrors for canonical media rows when present, but can still be legacy source pointers when no media row exists.

## Verification status

The 2026-12-14 GitHub run for `34b0a47` reports successful Quality Gate, CodeQL, Context Map, Invariants, and Public UI Smoke checks. The Quality Gate's RLS job completed successfully only because the dedicated-database guard reported that database tests were skipped; Supabase CLI setup, pgTAP setup, migration application, RLS tests, and the comprehensive RLS audit were all skipped. A green workflow result must not be interpreted as a passing database test.

No separate QA Supabase project was available in the connected project list. Therefore the unique-index migration, true concurrent-insert test, and RLS/pgTAP regression suite remain unverified and must not be applied to the primary EAH database.

## Next safe implementation sequence

1. Obtain an explicitly approved isolated QA database; do not create a billable Supabase project/branch without approval.
2. Reconcile the repository's split migration history and the explicit CI migration allowlist before adding a new migration.
3. Add the fail-closed partial unique index and pgTAP assertions; test the migration and concurrent first insert against QA.
4. Update the admin and merchant handlers/tests to map the expected unique violation to `409`, retaining the existing ambiguous-write safeguards.
5. Run the complete application Quality Gate, database tests, RLS audit, and the business upload UI smoke test.
6. Separately design the provider-neutral asset registry/outbox. Do not combine this larger lifecycle migration with the primary-image uniqueness fix.

## Changes made by this audit

Documentation only. No application source, migration, database row, Cloudinary object, hosting configuration, or deployment was changed.
