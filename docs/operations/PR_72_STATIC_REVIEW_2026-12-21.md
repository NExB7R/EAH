# EAH — Static review of Draft PR #72

**Review date:** 22 December 2026  
**Reviewed PR:** [#72 — Harden business, media, chat and review access boundaries](https://github.com/NExB7R/EAH/pull/72)  
**Reviewed head:** `fb7a97ebe8ecb241a91c27f15d6d54dbeef3b14b`  
**Current main at latest review refresh:** `4aae6a6824cdf84cc83c9a1c770e81f728078b34`  
**Disposition:** Keep Draft and unmerged. Reconcile with latest main, rerun CI, and complete isolated QA database validation before merge.

## 1. Branch relationship

GitHub compare reports:

- PR head is 144 commits ahead of the merge base.
- Current main is 203 commits ahead of the merge base.
- Merge base is `a38d9a729ce87110459d5837b90af3f8a46ed893`.
- PR and current main are **diverged**, not a simple current-main ancestor relationship.

The green PR checks therefore do not prove that the combined result after updating this branch with current main will remain green. Update/reconcile the branch only as a deliberate reviewed step, then rerun the full relevant workflows on the exact new head. No branch update or merge was performed during this review.

## 2. Source changes reviewed

### Retired one-off migration found during lineage review

`docs/migrations/2026-09-25-normalize-profiles.sql` was not a bootstrap migration: it updated existing profile phone values and inserted a role for a fixed test-account UUID. Its applied state was not inferred. The file is now an exception-only stub with a complete `END;` terminator. The regression test explicitly covers this one-off path; its historical original remains in Git history only.



### Business media

The staged migration:

- Checks for duplicate published logo/cover groups and fails closed before creating the partial unique index.
- Adds the unique partial index for one published logo and one published cover per business.
- Revokes browser-role INSERT/UPDATE/DELETE/TRUNCATE/MAINTAIN privileges, including independent column-level INSERT/UPDATE grants.
- Preserves browser SELECT and trusted server writes.

A fresh Production read-only privilege check confirmed the currently observed boundary: `anon` can SELECT but has no INSERT/UPDATE/DELETE; `authenticated` still has INSERT/UPDATE/DELETE and MAINTAIN; neither browser role has TRUNCATE/REFERENCES/TRIGGER. PUBLIC has no effective table privileges. This matches the main write/maintenance gap targeted by the staged migration. The migration has not been applied.

### Chats and messages

The additional column-level revocation migration removes direct INSERT/UPDATE column grants inherited independently of table-level grants, while preserving participant reads and service-role writes. It complements the earlier RPC-only chat-write migration. No live migration was applied and no chat/message rows were created.

### Business reviews

The staged review migration removes browser-role table and column privileges, then grants authenticated only the nine columns needed for merchant insights. Public and administrative review reads are routed through server-only projections.

The source review path was traced:

- Public review queries filter to approved reviews, cap the requested result count, fetch only required reviewer profile fields, and pass those fields through `toPublicReviewer`. That helper applies anonymous/alias/name display modes and avatar hiding, and the final public projection omits the reviewer's account ID.
- The existing database trigger in `docs/migrations/2026-10-29-review-dimensions-integrity.sql` enforces known dimension keys and integer scores from 1–5, requires a 10–500 character comment and a delivered order for the same business/customer, and computes `is_verified_transaction` and `review_quality_score`. Removing duplicate client-supplied values from the action is consistent with this database authority.
- Review submission is handled server-side after registered-user, rate-limit, standing, published/non-QA business, no-self-review, validation and delivered-order checks. The service-role insert is constrained by those checks and the database trigger.
- Merchant replies use a server-side ownership check and a conditional approved/unreplied update.
- Admin approve/reject/delete actions call `requireAdmin()` before service-role access. Approve/reject are conditional on pending/flagged state, preventing replay.
- Admin moderation and user-detail review reads use the guarded admin service client. Public review/business cache tags are invalidated after review mutations.

These were source inspections, not live request tests. The database-side behavior remains unverified until the QA schema exists and RLS/pgTAP are actually run.

### Branch/location policy

The staged migration scopes the legacy owner/admin `FOR ALL` branch policy to `authenticated`, retaining owner and admin checks in both USING and WITH CHECK. Public branch reads remain assigned to the separate non-QA parent visibility policy.

## 3. Production RPC cross-check — read-only

A separate read-only inspection of the live Production SECURITY DEFINER RPCs confirmed an important sequencing dependency for review safety:

- Live `public.reply_to_review(uuid,text)` is executable by `authenticated`. Its current Production body checks that the caller is the business owner, but does not require an approved review, an empty existing reply, or a published non-QA parent.
- Existing source migration `docs/migrations/2026-12-02-public-search-definer-hardening.sql` replaces this RPC with those approval, single-reply, and published/non-QA checks, while retaining the authenticated self-service RPC grant. The migration is included in the curated Quality Gate SQL sequence before the later review-table ACL/projection migration. It has not been applied to Production.
- This RPC is a separate database entry point from the PR's updated Server Action. The PR action uses the server-only service client after session, rate-limit, standing, review-state and ownership checks, then performs a compare-and-set update. The review ACL migration removes direct browser table writes but does not itself repair the older Production function body.
- Live `accept_partner_invitation` and `reject_partner_invitation` also still lack the row-lock/pending-transition guards present in the existing staged migration. The live promo-approval replay and chat creation gaps remain as previously documented.

The 43 authenticated-executable SECURITY DEFINER functions remain a larger item-by-item review set. This targeted inspection is not a claim that every function body has been completely audited. Do not blanket-revoke EXECUTE grants: several are scoped self-service functions, admin wrappers, or bounded public aggregates/search functions.

A related conditional API-exposure gate was also identified in a read-only Production catalog check:

- `authenticated` has USAGE on schema `private` and EXECUTE on `private.has_business_permission(uuid,text,uuid)` and `private.is_admin(uuid)`.
- Both helpers accept an explicit user UUID and do not themselves bind that argument to `auth.uid()`; current trusted callers pass their authenticated user or use them inside guarded server/database paths.
- Supabase documents that `private` is not exposed through the Data API by default; custom schemas must be added explicitly in **API → Exposed schemas**. The Production dashboard's actual exposed-schema list was not available through the connected tools, so direct API exposure is **not confirmed**.
- Before launch, verify that `private` is absent from Production's Exposed schemas. If it is exposed, keep launch blocked until the direct callable helper surface is tightened. No schema privilege or API setting was changed.


## 3A. Recheck against current main — 21 December 2026

The source changes described in Section 2 are present on the PR branch, not yet on current main. A direct read of current `main` confirms an important deployment-order dependency:

- `web/app/reviews/actions.ts` still creates a session Supabase client and performs `business_reviews.insert(...)` for submission and `business_reviews.update(...)` for merchant replies through that client.
- `web/app/admin/moderation/actions.ts` still performs approve/reject updates and delete through `ctx.supabase` obtained from the admin request context.
- The staged `20261220130000_business_reviews_safe_server_projection.sql` revokes all table privileges from `anon` / `authenticated` and re-grants only a narrow authenticated SELECT projection. Applying that SQL before the PR's server-side review/moderation action changes are reconciled into main would break these existing writes.
- The staged business-media revocation is less obviously incompatible: current admin/merchant upload and cleanup routes use `createServiceClient()` for their writes. This still requires testing every media lifecycle path, including race/failure cleanup, after the SQL is applied to a bootstrapped QA clone.
- The chat column-revocation migration should be reconciled with the current RPC-only start/send-message path and the complete set of table/column grants; do not infer safety merely from the Server Action code.
- The branch's `security-boundary-catalog.test.sql` contains repeated identical `ILIKE '%is_public_non_qa_business%'` terms in several policy assertions. These duplicate predicates do not add independent coverage; review and correct them before treating the expanded 88-assertion count as strong evidence.

**Updated disposition:** retain PR #72 as Draft. Reconcile the server-side review source changes and migrations as one reviewed sequence on current main, verify all writes/reads and cache invalidation, remove duplicate SQL assertions, refresh the QA schema from a recoverable baseline, then execute the read-only pgTAP/catalog suite. Do not cherry-pick or run the four migrations independently against an empty/unverified QA project or Production. Current main at the 22 December comparison (`4aae6a6`) is 144 commits ahead / 203 commits behind the PR since merge base `a38d9a729ce87110459d5837b90af3f8a46ed893`.

## 3B. Live Production and main-branch recheck — 22 December 2026

- GitHub still reports PR #72 open, Draft, not merged and non-mergeable. Head remains `fb7a97ebe8ecb241a91c27f15d6d54dbeef3b14b`; main at comparison `4aae6a6824cdf84cc83c9a1c770e81f728078b34` is 144 commits ahead / 203 behind since merge base `a38d9a729ce87110459d5837b90af3f8a46ed893`. Do not force-update, merge, cherry-pick or close it as part of this review.
- The PR's own `security-boundary-catalog.test.sql` still contains eight duplicate `qual ILIKE '%is_public_non_qa_business%'` pairs in its branch blob `1d3f47d`. These do not add independent checks. The current main catalog assertions have been corrected (main change series `b8c9068`, `36ac702`, `e101d65`) with distinct role/approval/identity/parent predicates.
- Main now also includes a source regression guard in `web/scripts/verify-rls-tests-read-only.mjs` that flags identical `qual/with_check ILIKE` predicates in the catalog file, with two unit tests. Quality Gate [50948906378](https://github.com/NExB7R/EAH/actions/runs/50948906378), CodeQL [50948906348](https://github.com/NExB7R/EAH/actions/runs/50948906348), Invariants [50948906493](https://github.com/NExB7R/EAH/actions/runs/50948906493), Context Map [50948906435](https://github.com/NExB7R/EAH/actions/runs/50948906435) and Full Git History Secret Scan [50948906395](https://github.com/NExB7R/EAH/actions/runs/50948906395) succeeded on main source/tooling SHA `d2272f699144e7563e3cab71a32e8fc915514090`. The fix is on main, not in the stale PR branch.
- Production recheck confirms the relevant PR/source migrations are not applied: live migration history ends at `20261211110948`. The 50-row direct business read exposure, authenticated direct chat/message INSERT/UPDATE, and stale RPC boundaries remain live. `business_media` has 0 rows, but authenticated still has INSERT/UPDATE/DELETE table privileges and its expected partial unique index is absent; no browser-role DML grant revocation was applied. These are separate live drift findings, not evidence that PR #72 alone is sufficient to remediate them.
- Keep the PR Draft. Any future reconciliation must include its review Server Action refactor, media ACL/index migration, chat/message column/table grant changes, the main-only catalog assertion corrections, and the fresh production source drift. The result must pass full CI and isolated QA from a recoverable clean baseline before merge consideration. No database/provider/PR operation was executed from this review.

## 3C. Latest main/PR and Production media recheck — 23 December 2026

### Branch status

- PR #72 remains **open, Draft and non-mergeable**. Head: `fb7a97ebe8ecb241a91c27f15d6d54dbeef3b14b`; current reviewed main: `68a11714ae758679e7caf8fd7274d9a34136c899`.
- Comparing current main against the PR head reports **144 PR-only commits and 331 main-only commits** since merge base `a38d9a729ce87110459d5837b90af3f8a46ed893`; 38 PR files changed. This is a large divergence, not a small rebase.
- The PR-head Quality Gate `50705732238`, CodeQL `50705732205` and Invariants `50705732298` are SUCCESS. They validate that recorded PR head only. They do not validate the merge result with current main, a live database, RLS or pgTAP; database checks remain SKIPPED / NOT RUN.
- **Disposition unchanged: keep Draft.** Do not merge, update, force-push or cherry-pick the full PR. It contains additional review, chat/message, branch policy, workflow and admin UI changes; first isolate and reconcile each required security patch against current main.

### Current Production business_media catalog — SELECT-only

- The 23 December catalog recheck confirms **0 rows** and **0 duplicate published primary groups**. RLS is enabled but not forced; the only two policies are owner/public SELECT policies. No INSERT/UPDATE/DELETE/ALL write policy exists, so the current table grants do not by themselves establish a successful browser write path.
- `authenticated` still has table-level INSERT/UPDATE/DELETE/MAINTAIN and independent INSERT/UPDATE grants on **all 8 columns**. `anon` has MAINTAIN but no DML. `service_role` retains CRUD. This is a confirmed excess-privilege/defense-in-depth gap; do not describe it as a proven PostgREST write bypass while the RLS policy inventory remains SELECT-only.
- The required partial unique index `business_media_one_published_primary_per_business` is absent. Both current upload routes perform a read then an INSERT when no published logo/cover exists, using the service-role client after server-side admin/merchant authorization. Simultaneous first uploads can therefore still create duplicate published primary rows; RLS does not serialize trusted service-role writes.
- The PR-only migration `20261219202715_business_media_primary_unique_and_revoke_browser_dml.sql` fails closed if duplicate published primary groups exist, creates the partial unique index, then revokes table-level browser write/maintenance grants and independent column INSERT/UPDATE grants. It is not on current main and has not been applied to QA or Production.
- **Safe next step:** reconcile this migration and its catalog/workflow assertions into the current source lineage only after review, then run it on a recoverable, fully bootstrapped isolated QA database under the protected manual workflow. Do not execute it against Production or the currently empty QA schema.

## 4. Workflow and automated checks

The PR head previously completed:

- Quality Gate: [50705732238](https://github.com/NExB7R/EAH/actions/runs/50705732238) — SUCCESS, 147 test files / 861 tests.
- CodeQL: [50705732205](https://github.com/NExB7R/EAH/actions/runs/50705732205) — SUCCESS.
- Invariants: [50705732298](https://github.com/NExB7R/EAH/actions/runs/50705732298) — SUCCESS.

These checks apply to the recorded PR head, not a future rebased/updated head. RLS/pgTAP and live database validation were SKIPPED / NOT RUN. The 88 catalog assertions are source files only.

The PR workflow makes its manual DDL job available from `main` or the dedicated security branch, with four Boolean acknowledgements and the protected `eah-qa-ddl` environment. Do not dispatch this workflow as a connectivity test: it installs pgTAP and applies a curated SQL migration sequence before running tests. Environment required-reviewer configuration and current DB URL secret validity were not inspected.

## 5. Current QA and credential prerequisites

The dedicated `eah-qa` project is ACTIVE_HEALTHY on PostgreSQL 17.12, but it is an empty application database:

- 0 public application tables, views, routines, sequences or RLS policies.
- No migration ledger or applied application migrations.
- 0 Auth users/identities and 0 Storage buckets/objects.

The connected Supabase integration can run explicit read-only queries. The owner's local network cannot reach shared pooler TCP ports 5432 or 6543; DNS and HTTPS work, and Supabase Network Restrictions allow all IP addresses. This is a TCP reachability issue, not evidence of a bad password. The QA database password was reset during this session; if GitHub's `eah-qa-ddl` environment has a `SUPABASE_DB_URL` secret, it may need a secure password update before any future explicitly approved workflow. Secret presence/value are not visible here and must never be printed.

No verified private QA backup/restore exists, and no canonical clean-install schema baseline exists. The current 46/47-file workflow patch list is not a clean install bootstrap. Do not apply any migration or run pgTAP yet.

## 6. Decision and next engineering action

**Do not merge PR #72 now.** As of 23 December it remains Draft/non-mergeable and has 144 PR-only versus 331 main-only commits since the merge base. Its source direction is materially aligned with several identified gaps, but the branch is stale/diverged and live DB validation has not occurred.

The next engineering sequence is:

1. Reconcile the PR with current main and inspect the resulting diff for conflicts/behavioral changes.
2. Rerun Quality Gate, CodeQL and Invariants on the exact new head.
3. Arrange a private/encrypted QA backup path and prove restore without uploading plaintext database artifacts to the public repository.
4. Establish a canonical clean-install schema baseline; reconcile 142 migration-path files (112 historical plus 30 timestamped), 35 SQL tests and 20 retired SQL stubs (19 ancillary plus one historical one-off). Use the [full SQL inventory](./SQL_BASELINE_INVENTORY_2026-12-21.md); do not treat the 196 total SQL paths as one runnable migration chain.
5. Obtain explicit approval for the exact QA-only DDL run, run the protected manual QA job only after all gates are verified, and record real RLS/pgTAP results.
6. Review Production remediation separately. No Production migration is approved by this PR review.

## 7. Safety record

No code was changed by this static review. No PR comments/reviews, branch updates, merges, SQL writes, DDL/DML, migrations, extensions, backups, restores, test accounts, fixtures, activities, offers, chats, reviews, uploads, secret edits, hosting settings, billing changes, DNS changes or deployments were performed. Production checks were SELECT-only.
