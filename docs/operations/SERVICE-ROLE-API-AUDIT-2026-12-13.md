# Service-role and server-boundary review — 2026-12-13

## Scope and method

Repository: `NExB7R/EAH`, branch `main`.

Code baseline: `f1c70c3a4c8751715c9535a9090eb95eb7b9163f`.
Reviewed application fix: `63b5ca50908bfcc8aaa6aeddb4586b0d726dd526`.

A repository search identified 82 web code files containing `createServiceClient`. The review then traced the central service-client wrapper, all 32 current API route handlers, the higher-risk admin/merchant/customer server actions, and the principal data helpers used for public projections, account data, badges, health, insights, notifications, comments, and business details. This is a static code review; it does not replace tests against PostgreSQL.

## Controls confirmed in application code

- `web/lib/supabase/service.ts` imports `server-only`, requires the server-side service-role environment variable, and disables session persistence/refresh. The privileged key is not designed for browser use.
- `requireAdmin()` gets the authenticated user from the server session, rejects anonymous users, and accepts only `user_roles.role = super_admin`. `createAdminServiceClient()` will not return a service client unless that check passes.
- `requireMerchantBusiness()` checks the server session, rejects anonymous users, verifies the stored merchant role, and resolves the activity by the authenticated user's owner ID. Merchant write paths use that resolved activity rather than trusting a client-supplied business owner.
- All five scheduled cron handlers currently present (`admin-health`, `cleanup-errors`, `review-reminder`, `trial-notifications`, `trust-decay`) call `verifyCron()` before creating a privileged client. The helper fails closed when the secret is missing or too short.
- Admin API paths either call `requireAdmin()` directly or delegate to a data function that performs the same check. Admin image upload additionally applies rate limits and validates target IDs/categories.
- Merchant advertising and order-settings paths validate both the merchant role and the exact business ownership before service-role reads/writes.
- Account reads use the authenticated session client and the current user's ID. Service-role enrichment is derived from rows already authorized by the session and limited to public business labels/projections.
- Public business discovery and AI lookup tools return bounded, published, non-QA projections. Public business detail omits the internal owner ID; phone/WhatsApp numbers are not included in the public contact payload. `buildContactOptions` returns method/label/IDs, not raw destinations. Actual number disclosure goes through the authenticated, rate-limited `/api/track-contact` path.
- Public interaction ingestion is deliberately available without a user session, but is bounded, schema-validated, rate-limited, and restricted to published non-QA activities. It cannot create activity against an unpublished or QA activity.
- Two-factor status/disable paths bind reads and writes to the authenticated user's own ID; setup/verification remain fail-closed while the feature is unavailable.

No reviewed API route exposed an unguarded administrative service-role write. The public service-role readers identified in the inventory use bounded public projections; the review did not find a browser import path for the service client.

## Application fixes committed during this review

Commits on `main`:

- `da14bf76` — isolated pure selection logic for order housekeeping.
- `7522d9d6` — added unit tests for the order housekeeping selection rules.
- `63b5ca50` — corrected order housekeeping update accounting and feedback-reminder retry behavior.

In `web/lib/data/orders-auto.ts`:

1. Automatic delivery now uses the IDs actually returned by the guarded UPDATE, rather than the initially selected due IDs, when counting transitions and producing `auto_delivered` audit reactions. A concurrent status change therefore cannot be counted as a successful transition by this invocation.
2. Feedback reminders now mark only successfully persisted notifications as sent (and mark rows with no recipient as processed). Failed notification attempts remain eligible for retry. The processed-state UPDATE is conditional on `feedback_reminder_sent_at IS NULL` and returns the rows actually marked.
3. Added focused unit tests in `orders-auto-core.test.ts` for guarded update IDs, deduplication, successful notification selection, and failed-notification retry.

This improves retry behavior but does **not** guarantee exactly-once notification delivery: if the notification is persisted and the subsequent reminder-state update fails, a retry may send a duplicate. Exactly-once/claim semantics require a database-side atomic claim or durable deduplication constraint and pgTAP verification.

## Findings and unresolved boundaries

### P1 — direct business-table read policy (database-side, unresolved)

The latest documented live read-only result in `docs/SECURITY.md` (2026-12-11) reported that an authenticated non-owner could directly select published `qa-test-*` rows from `public.businesses` under the then-active policy. The proposed correction is staged in Git as:

- `20261211120000_restrict_direct_business_reads_to_public_anon.sql`
- `20261211121000_scope_branch_and_location_reads_to_public_businesses.sql`

These migrations were not applied in this review, and the live database was not re-probed. Treat the finding as unresolved until it is retested and the migrations pass on an independent QA database. The application-level public discovery filters are defense in depth; they do not repair direct SQL/PostgREST policy exposure.

### P2 — global order housekeeping is request-triggered

`autoDeliverDueOrders()` and `sendFeedbackReminders()` perform cross-business maintenance with service-role authority. They are currently invoked from customer account-order and merchant-order page rendering, as well as the admin orders page. The data predicates limit the affected rows to due orders and eligible statuses, but a normal signed-in visitor can still cause a global maintenance batch to run. This is not evidence of arbitrary order access or an observed exploit; it is an inappropriate invocation boundary for global system work. Move the global task to a verified scheduler before treating this boundary as closed. The current scheduler does not have a dedicated order-housekeeping cron route. The page-trigger was not removed in this pass because the active Netlify QA environment has no confirmed scheduled-function replacement; removing it without an operational replacement could silently stop automatic delivery/reminders.

### P2 — reminder send/claim operations are not atomic

The feedback reminder path, the separate review-reminder cron, and trial milestone notifications use read/check → send → mark patterns. The cron endpoints are protected by `CRON_SECRET`, but overlapping invocations can still race and duplicate a notification. The application patch prevents failed sends from being marked as sent, but it cannot close the send/mark race. Implement a database-side claim/idempotency mechanism and test concurrent calls on isolated QA before changing the production path.

### Database RPC hardening remains staged

The existing security review records additional SECURITY DEFINER boundary changes that are present as SQL in Git but are not confirmed applied to the connected database. They include the QA/public-parent checks for `start_chat` and `request_promo_post`, stricter review reply transition rules, and caller-scope/EXECUTE-grant hardening for standing/trigger RPCs. These remain database verification blockers, not application fixes. Do not treat the presence of a migration file as evidence that the live function has changed.

## CI verification for `63b5ca5`

The following GitHub Actions checks completed successfully:

- Quality Gate: success
- CodeQL: success
- Invariants: success
- Context Map: success
- Public UI Smoke (no database): success

Important qualification: in the Quality Gate's `rls-tests` job, every database step was skipped: Supabase CLI setup, PostgreSQL client setup, pgTAP enablement, reviewed-migration application to the test database, RLS/admin policy regression tests, and comprehensive RLS audit. The job's overall success therefore does not mean database tests ran.

## Explicitly not performed

- No production Supabase migration or SQL write.
- No seed/fixture creation, cleanup, account creation, or production data mutation.
- No live penetration test or attempt to exploit the documented direct-read policy.
- No Vercel/Netlify production deployment or hosting configuration change.
- No claim that RLS, SECURITY DEFINER grants, or role isolation passed against a real QA database.

## Next verification gate

Before closing the database findings: provide an independent non-production Supabase project; apply the reviewed migrations there; run pgTAP/RLS regression tests as anon, authenticated customer, merchant owner, merchant non-owner, restricted user, super-admin, and service role; exercise concurrent reminder claims; and verify the exact live grants/policies/functions. Only after those checks pass should the corresponding findings be marked fixed.
