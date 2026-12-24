# EAH — Storage and Media Architecture

**Reviewed:** 24 December 2026 (source follow-up; provider/object inventory remains as last verified)  
**Status:** source audit plus verified Cloudinary delete-URL, proof-failure cleanup, avatar and business-media compare-and-set, and ambiguous-write confirmation; Cloudinary remains temporary; replacement provider not selected; no storage migration authorized.

> This document records observed source behavior and open design work. It does not approve a vendor, bucket, migration, secret change, object deletion or production operation.

## 1. Media classes and canonical references

| Media class | Canonical application reference | Current upload path | Visibility / delivery |
|---|---|---|---|
| Business logo, cover, menu, gallery | `business_media.storage_path`; `businesses.logo_url` and `businesses.cover_image_url` are compatibility mirrors for logo/cover | `POST /api/merchant/upload-business-image`; `POST` and `DELETE /api/admin/upload-business-image` | Public when business/media is published; mirror fields are synchronized by the `business_media` trigger |
| Profile avatar | `profiles.avatar_url` | `POST` and `DELETE /api/upload/avatar` | Public profile/reviewer image; optimized by `getAvatarImageUrl` |
| Comment images | `business_comments.image_urls` (array, max three) | `POST /api/upload/comment-image`, followed by `createComment` | Public images attached to comments; deletion is currently soft deletion |
| Order image/voice attachments | `order_requests.attachments` JSON with URL, kind, MIME, size and voice duration | `POST /api/orders/upload` | Private authenticated Cloudinary assets; read through the order attachment route after session/RLS checks |
| Audio-to-text input | No persistent EAH media reference in the reviewed route | `POST /api/ai/transcribe` | Transient request processed by Groq; PR #146 proposes a 3.75 MiB audio-file / 4 MiB whole-request ceiling below Vercel's default body cap. This is pending merge and protected Preview verification. |

Main provider implementation: `web/lib/cloudinary.ts` (server-only). These classes have different privacy, retention and deletion requirements. Never treat every stored URL as a public, independently deletable object.

## 2. Upload and authorization paths

### Business media
- Merchant upload resolves the signed-in merchant and exact owned business through `requireMerchantBusiness()`; it does not trust a client-supplied owner ID.
- Admin upload calls `requireAdmin()`, validates business ID/category, then uses the privileged database client after authorization.
- Admin can import a remote HTTPS image. `uploadRemoteImage()` resolves DNS, rejects special-use/non-public addresses, pins the request to validated addresses, revalidates redirects, enforces a byte cap and checks the file signature. Preserve these SSRF defenses if the importer is refactored.
- `business_media.storage_path` is the canonical media-row pointer. The trigger in `docs/migrations/2026-10-29-business-media-image-sync.sql` mirrors the first published logo/cover into legacy business columns. Check this contract before modifying either path.

### Profile avatars
- The route requires a non-anonymous session and scopes reads/writes to the current user's profile ID.
- Avatar upload is limited to 3 MiB. The shared `uploadImage()` helper validates file bytes rather than trusting the browser MIME type.
- Public reviewer/comment projections can show the current profile avatar, so the profile pointer has multiple presentation consumers.

### Comment images
- Upload requires a non-anonymous session and fail-closed rate limiting. The route checks a 5.2 MiB request body; `uploadImage()` defaults to a 5 MiB image limit and validates magic bytes.
- `createComment()` validates up to three image URLs, checks user standing and the published/non-fixture business, and now additionally requires every URL to resolve to the exact configured Cloudinary account and the authenticated user's `eah/comments/{userId}/` namespace before storing it in `business_comments.image_urls`.
- Upload and comment creation are separate requests. Abandoned uploads or failed comment creation can leave an object without a comment reference.
- `deleteComment()` soft-deletes the comment and retains its `image_urls`. A soft-deleted row is not proof that its objects are safe to delete.

### Order attachments
- Upload requires a signed-in non-anonymous user and fail-closed rate limiting. It accepts images/voice up to 5 MiB and requests authenticated Cloudinary delivery.
- The URL parser restricts order media to the configured Cloudinary cloud and `eah/orders` namespace. The server issues a separate HMAC proof bound to user ID, URL, size, MIME, kind and (for voice) provider-measured duration; proof TTL is two hours.
- The GET route checks the session, order UUID, attachment index (0–4), metadata and signed authenticated URL. Its session-bound Supabase lookup relies on order RLS to authorize the order.
- The route streams the object, supports byte ranges and sets private/no-store headers. Do not expose the underlying private object as a public URL.
- Preserve owner/session binding, HMAC proof, MIME/size/duration checks, `redirect: error`, range handling and private cache headers in any replacement.

## 3. Validation, rendering and cache coupling

- `uploadImage()` reads bytes and accepts recognized raster signatures (JPEG, PNG, WebP, AVIF and HEIC). Route-level MIME checks are additional guards, not a replacement for magic-byte validation.
- `uploadOrderVoice()` checks supported audio containers and uses provider-measured duration. It attempts cleanup when the provider result has invalid duration or private URL construction fails.
- `web/lib/avatar-url.ts` inserts Cloudinary transformation syntax while preserving asset versions. A replacement must reproduce the required crop/size behavior or deliberately update every consumer.
- `web/components/wm-image.tsx` handles image rendering/watermark behavior and currently identifies Cloudinary/Supabase hosts as trusted sources.
- `web/next.config.ts` declares remote hosts and currently uses `images.unoptimized: true`. `web/middleware.ts` CSP allows current Cloudinary and Supabase origins. A provider change must coordinate image policy, CSP, URL transforms and callers.
- `web/lib/offline/service-worker-policy.ts` allows caching public Cloudinary `image/upload` URLs and public Supabase Storage objects, but rejects Cloudinary authenticated media and private signed Supabase Storage paths. Preserve the public/private distinction; order attachments and user-private responses must not enter public caches.

## 4. Confirmed source-level lifecycle gaps

Baseline: `main` at `97e0734141a2164364440eb5bdab02ebe5c08cab`. These are static source findings; no live object inventory or provider billing report was inspected.

1. **Avatar replacement leaves the previous object behind.** The route updates `profiles.avatar_url` after uploading a new image but does not retire the previous object.
2. **Avatar DELETE now detaches the exact database reference before provider deletion.** It conditionally clears `profiles.avatar_url` only when it still matches the URL read for the request; a concurrent avatar replacement therefore returns 409 and is not deleted. After a successful detach, provider deletion is best-effort; a provider failure is logged and can leave an orphan, but cannot leave the profile pointing at an already-deleted object. Avatar POST replacement still leaves the previous object behind.
3. **Business media replacement leaves the previous object behind.** Admin/merchant paths update `business_media.storage_path`. Both select the same published canonical row as the trigger (`sort_order`, `created_at`, `id`) and validate the complete exact-count result (up to 1000 rows) before media mutation. Existing-row replacement is now compare-and-set against the exact previously read pointer; after an ambiguous update/insert response, exact URL read-back distinguishes confirmed persistence from confirmed absence. A confirmed reference is success; an unavailable read returns 503 and retains the new object; best-effort cleanup occurs only after a successful read proves that exact URL is unreferenced. The prior object is still not retired after success. The merchant route preserves the newly persisted object if secondary duplicate cleanup later fails and returns `duplicateCleanupPending: true`. Concurrent first-time inserts when no media row exists are not serialized by this route-level compare-and-set.
4. **Business media deletion removes references, not provider objects.** The admin logo/cover DELETE path now counts all matching rows and verifies the fetched batch is complete before changing `cover_image_url` or deleting any media row. It refuses the operation with 409 if the exact count is missing or more than the 1000-row safety cap was fetched, avoiding false success or partial deletion. It still does not delete the corresponding provider object; this remains intentional until global reference accounting exists.
5. **Comment uploads can be orphaned.** Upload and comment creation are separate; abandoned uploads and soft-deleted comments have no verified media GC lifecycle.
6. **Order proof failure now attempts authenticated cleanup.** If HMAC proof creation fails after an order image/voice upload, `POST /api/orders/upload` calls `deleteAuthenticatedOrderAsset()` with the just-issued authenticated URL and expected media kind. The helper verifies the exact configured Cloudinary account, authenticated delivery signature, resource type and `eah/orders` namespace before calling the signed destroy helper. If provider deletion fails, the route logs a generic cleanup failure and returns the existing error; there is still no durable retry queue or dead-letter record.
7. **No provider-neutral durable object identity or verified garbage collector was found in these paths.** The actual number of orphaned, shared or live-referenced objects is unknown.

### Safe interpretation
- These findings justify a designed lifecycle, not an immediate cleanup run.
- Business logo/cover URLs can be mirrored into multiple fields. Deleting based on one pointer without checking canonical references can break a second consumer.
- Legacy URLs may exist in old rows, rendered pages, caches or external shares. Never bulk-delete by folder, age or guessed path.
- No remote object list/delete, database write, migration, backup export or restore test was run for this review.

## 5. Provider migration constraints

`docs/PALESTINE_POLICY.md` classifies Cloudinary as a temporary dependency whose replacement is P0. Garage and SeaweedFS are research candidates only; no storage software, host, data center or account is approved. Read `docs/PALESTINE_MIGRATION_PLAN.md` for supplier review and owner-approval gates.

Do not add a Cloudinary-specific browser-upload workaround for the Vercel 4.5 MiB request-body limit. The eventual durable-media design must be provider-neutral and must not deepen the temporary vendor coupling. PR #146 proposes a separate, non-persistent Whisper cap (3.75 MiB audio / 4 MiB full request); it does not solve durable media uploads. The remaining order-attachment (5 MiB) and comment-image (5 MiB) payload mismatch remains open as `HOST-VERCEL-UPLOAD-BODY-LIMIT-01` in `docs/ERROR_REGISTER.md`.

A future adapter should represent an object separately from its delivery URL. Persist, at minimum: stable object key/ID and namespace; provider identity; public/private visibility; owning user/business/order/comment relationship; verified content type, byte length and checksum; creation/deletion state; retention window; and audit provenance.

Signed direct upload may be evaluated only after a compliant provider is approved. Bind signatures to the authenticated caller, target namespace, exact resource scope, allowed formats, maximum bytes and expiry. Verify provider completion/ownership before persisting a reference. Do not use unsigned public presets or expose provider secret keys.

## 6. Required lifecycle design before cleanup

1. **Create intent:** authenticate and authorize before issuing a short-lived upload intent with generated object key.
2. **Upload and verify:** verify provider response, key, checksum, measured size and content type server-side.
3. **Attach durably:** persist the canonical reference and owner relationship. A failed attach must leave a tracked pending/orphan candidate, not silently assume cleanup succeeded.
4. **Replace/detach:** use conditional/versioned reference updates. Only after the new reference is durable may the old object become a deletion candidate.
5. **Reference accounting:** prove no live canonical row, legacy mirror, active order attachment, comment, profile or published media points to the object. Prefer a durable asset table and transactional outbox/reference accounting over ad-hoc URL scans.
6. **Grace period and retries:** queue deletion after a grace period with idempotent worker, bounded retries, dead-letter visibility and audit record. A failed deletion should leave a retryable orphan, not roll back a valid pointer.
7. **Private retention:** order assets need separate order/owner retention and authorization. Never apply public-media GC rules to private attachments.
8. **Observability:** track orphan count, pending-delete age, failed deletes, bytes by visibility class and reference drift without exposing private URLs or customer data.

Do not add an automatic destructive cleanup job until reference completeness, idempotency, concurrency and restore behavior are proven in independent QA.

## 7. Acceptance gates for a future storage migration

| Area | Required evidence before cutover |
|---|---|
| Supplier | Legal entity, ownership, Palestine policy/BDS classification, license, subprocessors, data region, security, terms and cost reviewed; owner approves exact provider/account |
| Compatibility | Public/private behavior, stable keys/URLs, image transforms, avatar crop, MIME, current file limits or an explicitly approved product change, and legacy URL reads tested |
| Auth/ownership | الأدمن, البايع owner-only, المشتري, unrelated authenticated user and visitor paths tested; server never trusts client owner/business identity |
| File safety | Magic bytes, MIME confusion, malformed payloads, limits, DNS rebinding/redirects, replay, signature expiry and cross-namespace attempts tested |
| Private orders | Proof binding, order ownership, range/streaming, no-store headers, unauthorized order IDs and private-cache exclusion tested |
| Lifecycle | Replace/delete/rollback, failed DB write, failed object delete, duplicate request, abandoned upload, soft-deleted comment and shared/legacy pointer cases tested |
| Recovery | Object bytes, bucket policy, metadata, Auth users/factors/config, migration lineage, database snapshot and provider settings restored into isolated QA; checksums and user journeys pass |
| Hosting | Request body cap, duration/memory, streaming, PWA/CSP/image policy, CDN behavior and measured quota/cost verified on chosen host |
| Rollback | Old URLs remain readable through a defined compatibility window; controlled dual-read/migration and provider cutback tested without losing references |

## 8. Regression test inventory

- URL parser: implemented in `web/lib/cloudinary-delete-url.ts`; tests cover configured HTTPS cloud, image/upload resource, allowed EAH public namespaces, supported versions/transforms and rejection of alternate clouds, non-image resources, `http`, credentials, non-default ports, query/hash, malformed paths and encoded traversal. Verified on commit `de4be8084b009a4260528805bee7ef2f9e50118a`.
- Avatar DELETE: conditional compare-and-clear must happen before provider deletion; DB error or a concurrent replacement must prevent the delete request; provider deletion failure must leave the profile detached and log a cleanup warning. Avatar POST replacement still needs a reference-safe retirement design.
- Admin/merchant image replace: select only published media using the trigger's `sort_order`, `created_at`, `id` ordering. The admin route must update the same canonical row used for legacy logo/cover mirrors. Merchant duplicate-row cleanup failure after the primary write preserves the referenced object and returns `duplicateCleanupPending`; primary-write failure cleans only the unpersisted upload.
- Admin logo/cover delete: request exact row count and fetch up to 1000 IDs; if the exact count is missing or does not match the fetched rows, stop before changing legacy mirrors or deleting any row. Verify 23+ rows are all removed and a truncated 1001-row result fails closed. Provider objects remain untouched until global reference checks/asset registry exist.
- Business media delete: canonical `business_media` and logo/cover mirrors remain synchronized; no object is removed while any canonical reference remains.
- Comment upload/create/soft-delete: abandoned upload, maximum three images, failed comment insert, retention and image replacement behavior.
- Order upload: the HMAC proof-failure path calls authenticated cleanup for the exact uploaded URL/kind; unit tests verify image/video resource routing and reject public, forged, foreign-cloud or wrong-kind URLs without any provider call. Cleanup is best-effort only; durable retry is still required. Proof remains bound to exact user/object; expired/replayed proof and unauthorized reads fail closed.
- Cache policy: public media follows public cache rules; authenticated order objects remain network-only/no-store.
- Role journeys: الأدمن, البايع (owner only), المشتري, unrelated user and visitor across upload, replace, read and delete.

Until a separate non-production Supabase project is owner-approved and available, DB/RLS/E2E parts remain `BLOCKED — INFRA`; never use the connected EAH project as QA.

## 9. Source map

| Concern | Source |
|---|---|
| Upload signatures, validation, remote import and deletion | `web/lib/cloudinary.ts` (current provider implementation) |
| Avatar transforms and lifecycle | `web/lib/avatar-url.ts`, `web/components/profile/avatar-uploader.tsx`, `web/app/api/upload/avatar/route.ts`, `web/app/api/upload/avatar/route.test.ts` |
| Comment upload and persistence | `web/app/api/upload/comment-image/route.ts`, `web/app/comments/actions.ts`, `web/app/comments/actions.test.ts`, `web/lib/comment-image-ownership.ts`, `web/lib/comment-image-ownership.test.ts`, `web/lib/validations/comment.ts` |
| Business media and mirrors | `web/app/api/admin/upload-business-image/route.ts`, `web/app/api/admin/upload-business-image/route.test.ts`, `web/app/api/admin/upload-business-image/route.delete.test.ts`, `web/app/api/merchant/upload-business-image/route.ts`, `web/app/api/merchant/upload-business-image/route.test.ts`, `docs/migrations/2026-10-29-business-media-image-sync.sql` |
| Private orders | `web/app/api/orders/upload/route.ts`, `web/app/api/orders/[orderId]/attachments/[index]/route.ts`, `web/lib/order-attachment-security.ts`, `web/lib/cloudinary-authenticated-url.ts`, `deleteAuthenticatedOrderAsset()` in `web/lib/cloudinary.ts` |
| Image delivery and cache | `web/components/wm-image.tsx`, `web/next.config.ts`, `web/middleware.ts`, `web/lib/offline/service-worker-policy.ts` |
| Vendor decision | `docs/PALESTINE_POLICY.md`, `docs/PALESTINE_MIGRATION_PLAN.md`, `docs/operations/HOSTING_POLICY.md` |

## 10. Review limits

- The initial architecture inventory was a static GitHub source/documentation review. Public image delete parsing was verified on `de4be8084b009a4260528805bee7ef2f9e50118a`; authenticated order proof-failure cleanup was verified on `e3c75ae7d2c4019992cf99387d15079fd726ed8d`; avatar DELETE ordering was verified on `86f788bc7d583a46056290a11a28ff20dbe06798`.
- Quality Gate run `49240522607` passed, including TypeScript, ESLint, changed-file Prettier, Stylelint, webpack build, QA fixture safety, **139 Vitest files / 773 tests**, production npm audit, Knip and jscpd. CodeQL `49240522567`, Invariants `49240522532`, Context Map `49240522648` and Public UI Smoke `49240522496` also passed.
- The order-cleanup and avatar-route unit suites use mocked provider/database clients. They verify the signed request that would be issued and that DB failure/concurrent replacement prevents deletion. No real Cloudinary API request, object listing or deletion was performed.
- No database, credentials, storage settings, bucket, DNS or billing was changed or exercised. No Vercel deployment or public Production release was performed.
- RLS/pgTAP remains SKIPPED/BLOCKED because no dedicated non-production Supabase QA is available. Real provider deletion, browser upload/streaming, object lifecycle and restore remain unverified.
- Update this guide when provider, canonical media model, upload/read route or retention behavior actually changes.
## Subsequent merchant upload verification — 2026-12-14

- The merchant route correction and same-realm test fixture are verified on `ccafc771cf1e41f951249f6b317c6e6edd7b7bab`.
- Quality Gate `49242104392` PASS: TypeScript, ESLint, changed-file Prettier, Stylelint, webpack build, fixture safety, **140 Vitest files / 776 tests**, production npm audit, Knip and jscpd.
- CodeQL `49242104263`, Invariants `49242104369`, Context Map `49242104327`, and Public UI Smoke `49242104293`: PASS.
- The first tests on `e7656645f7297124d1eea176543e42efe521bb2b` failed before route logic because the test mixed Node `Request.formData()` with jsdom's `File` constructor. The test request now mocks `formData()` in the same realm; production `instanceof File` validation was not relaxed.
- The route test uses mocked service-role DB and provider functions; no actual database row or Cloudinary object was changed.
- RLS/pgTAP remains `SKIPPED/BLOCKED` without a dedicated non-production Supabase project.

## Admin canonical image selection verification — 2026-12-14

- `web/app/api/admin/upload-business-image/route.ts` now filters `is_published = true` and orders by `sort_order`, `created_at`, `id`, matching `private.refresh_business_media_image_column()` in `docs/migrations/2026-10-29-business-media-image-sync.sql`.
- Regression test: `web/app/api/admin/upload-business-image/route.test.ts` verifies the published filter, trigger ordering, selected canonical row and update target.
- Verification on `1e224441f7048d7920308d851b8f9ae731ec7e1a`: Quality Gate `49243224972` PASS (**141 Vitest files / 777 tests**); CodeQL `49243225059`, Invariants `49243225114`, Context Map `49243224952`, and Public UI Smoke `49243225221` PASS.
- All RLS/pgTAP database steps were explicitly `SKIPPED` after the QA guard confirmed no dedicated non-production project. They are not counted as passing database checks.
- No live database, provider object, credentials, storage settings, billing, DNS or hosting deployment was changed.

## Admin media-delete batch safety verification — 2026-12-14

- `DELETE /api/admin/upload-business-image` now requests an exact count and retrieves up to `MAX_BUSINESS_MEDIA_DELETE_BATCH = 1000` rows. It proceeds only when the exact count equals the fetched row count; a missing/truncated result returns 409 before changing the cover mirror or deleting any row.
- Regression tests in `web/app/api/admin/upload-business-image/route.delete.test.ts` verify deletion of all 23 returned rows, refusal of a truncated 1001-row result with no DB mutation, and cover-pointer changes only after a complete fetch.
- Verification on `6d50200c534110942e7fbac55ff70c26165156e8`: Quality Gate `49244362405` PASS (**142 Vitest files / 780 tests**); CodeQL `49244362392`, Invariants `49244362398`, Context Map `49244362458`, and Public UI Smoke `49244362442` PASS (23/23 tests).
- All RLS/pgTAP SQL steps were `SKIPPED` after the QA guard confirmed there is no dedicated non-production Supabase project.
- No database, storage provider, object, credential, setting, billing, DNS or deployment was changed.


## Avatar upload compare-and-set verification — 2026-12-14

- POST /api/upload/avatar now reads the current profiles.avatar_url before upload and updates only when the pointer still equals the value read (or is still NULL when no avatar existed). This prevents two concurrent uploads from silently overwriting a newer avatar reference.
- If the conditional write fails or matches no row, the route reads back the exact new URL. It deletes the newly uploaded object only when that read confirms the URL is not referenced. If confirmation itself fails, it returns 503 and deliberately retains the uploaded object because it may be referenced.
- The route treats an ambiguous write as success only when the verification read finds the exact new URL. The previous avatar object is not deleted after a successful replacement.
- Regression coverage: 7 POST cases in web/app/api/upload/avatar/route.test.ts (conditional update, confirmed failed write cleanup, concurrent conflict, ambiguous success, failed confirmation retention, NULL compare-and-set, and pre-upload read failure). Existing 5 DELETE cases remain.
- Verification on dcf7267591cac47e28d0d630a765e5cc93cef4e5: Quality Gate 49246124545 PASS (142 Vitest files / 787 tests); CodeQL 49246124554, Invariants 49246124613, Context Map 49246124537, and Public UI Smoke 49246124522 PASS.
- RLS/pgTAP was explicitly skipped because no dedicated non-production Supabase database is configured. No live database row or Cloudinary object was changed; no deployment or provider configuration change occurred.
- Remaining: retirement of the previous avatar, and durable retryable cleanup for unreferenced objects, require global asset-reference accounting plus an asset registry/outbox. Do not infer that an old URL is unused from this route alone.

## Comment-image ownership boundary verification — 2026-12-14

- `POST /api/upload/comment-image` stores new public comment media under `eah/comments/{user.id}`. `createComment()` now verifies each supplied URL against the exact configured Cloudinary account and the current authenticated user's comment namespace before inserting the comment.
- The ownership helper reuses the strict public Cloudinary URL parser and requires a non-empty object path below `eah/comments/{user.id}/`. Foreign Cloudinary accounts, arbitrary HTTPS hosts, other users' images, business/avatar namespaces, authenticated order assets and malformed URLs are rejected.
- The action still permits up to three images and the existing comment upload endpoint remains unchanged. Replies without images continue to use an empty image array.
- Regression tests: 9 helper cases in `web/lib/comment-image-ownership.test.ts` and 7 action cases in `web/app/comments/actions.test.ts` (one valid upload and six cross-owner/cross-namespace rejection cases).
- Verification on `182b5ceec2f25973021675a3262cfbfbe8a3ee60`: Quality Gate `49255727964` PASS (**144 Vitest files / 803 tests**); production npm audit found 0 vulnerabilities; CodeQL `49255727896`, Invariants `49255727986`, Context Map `49255727892`, and Public UI Smoke `49255727975` PASS (23/23).
- RLS/pgTAP was explicitly skipped because no dedicated non-production Supabase database is configured. No existing comment rows were read or rewritten, and no live database or provider object was modified.
- Remaining: uploaded comment images can still be abandoned before comment creation, and soft-deleted comments retain their URL references. Do not delete those objects without global reference accounting and a durable cleanup queue.

## Canonical business-media lookup integrity — 2026-12-14

- Both `POST /api/merchant/upload-business-image` and `POST /api/admin/upload-business-image` now request `count: 'exact'`, fetch at most 1000 published canonical logo/cover media rows in trigger order (`sort_order`, `created_at`, `id`), and verify that the exact count equals the returned row count before any `business_media` mutation.
- If the exact count is unavailable or the returned rows are not an array, the route returns 503. If the result is truncated, the count differs, or the exact number exceeds the 1000-row safety cap, it returns 409. Both cases perform no media-row update/insert/delete; the just-uploaded unreferenced image is sent through the existing best-effort cleanup path.
- A complete batch of up to and including 1000 rows is processed. Six new route regressions cover truncation, unknown count, and a full 1000-row valid batch for both admin and merchant paths.
- This is a bounded lookup-integrity check, not a transaction: a separate concurrent writer can still add or change rows after the lookup and before the route's mutations. Database-level serialization/uniqueness remains a follow-up; this code does not claim race-free duplicate prevention.
- Verification on corrected SHA `49851db8d4bde668fff84e716fe921783ee65752`: Quality Gate `49257426608` PASS (**144 Vitest files / 809 tests**); production `npm audit` found 0 vulnerabilities; CodeQL `49257426534`, Invariants `49257426462`, Context Map `49257426439`, and Public UI Smoke `49257426445` PASS (23/23).
- The first code attempt `d1d3950` had a TypeScript error in the new admin test fixture (a test-only returned property was omitted); corrected in `49851db`. The corrected commit passed all blocking checks.
- RLS/pgTAP was explicitly SKIPPED because no dedicated non-production Supabase database is configured. Unit tests mock database/provider clients; no live database row or provider object was changed, and no deployment occurred.
- Old provider-object retirement, durable duplicate-cleanup retries and a transactional media lifecycle remain open. Do not treat this bounded batch check as an asset registry or garbage collector.

## Business-media ambiguous-write verification — 2026-12-14

- Admin and merchant logo/cover upload now use compare-and-set on existing canonical rows, matching the previously read business, media category, storage URL and published state.
- A failed/missing write response is reconciled by reading the exact new URL reference. Confirmed reference: treat as persisted. Read failure: return 503 and retain the potentially referenced object. Confirmed absence: best-effort cleanup is safe for this exact uploaded URL.
- Four regression cases per route cover ambiguous update success, unknown read-back, safe cleanup after confirmed absence, and ambiguous initial insert success. Unit dependencies are mocked.
- Verified SHA `34b0a47f6560815a3aa0695143a4134cee22553c`: Quality Gate `49287047400` PASS (144 files / 817 tests), CodeQL `49287047408`, Invariants `49287047246`, Context Map `49287047348`, and Public UI Smoke `49287047261` PASS (23/23). Production npm audit: 0 vulnerabilities.
- Repository-wide informational Prettier baseline reports style differences in 427 files; the changed-files blocking check passes. RLS/pgTAP remains skipped without a dedicated non-production Supabase database.
- This is not full concurrency serialization: simultaneous first-time inserts into an empty media set can still race. A DB transaction/RPC or an appropriate unique/locking mechanism must be designed and validated in isolated QA before adding a migration.
- No live DB, Cloudinary object, provider configuration, credential, hosting setting, or deployment was changed. No previous object should be deleted until global references and a durable retryable cleanup/outbox exist.

