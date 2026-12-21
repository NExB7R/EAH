# Production QA/demo data cleanup inventory — 20 December 2026

**Status: INVENTORY ONLY — NO DELETE OR UPDATE WAS EXECUTED**

This document records a read-only inventory of the current Production database to prepare the final removal of synthetic EAH activities. The application has not launched; no real activity is present in the connected Production database at the time of the check.

## Exact parent-row inventory

The reserved slug selectors were checked:

- `qa-test-%`
- `demo-%`
- `eah-qa-test-%`

Production results:

| Measure | Count |
|---|---:|
| Total businesses in Production | 50 |
| Published businesses | 50 |
| Published non-QA businesses | 0 |
| Unpublished businesses | 0 |
| Ownerless businesses | 50 |
| Businesses with an owner profile | 0 |
| `qa-test-` businesses | 50 |
| `demo-` businesses | 0 |
| `eah-qa-test-` legacy businesses | 0 |

Therefore, the current Production business catalogue is entirely synthetic. Do not interpret the 50 published rows as real launch inventory.

## Direct child and foreign-key inventory

The read-only FK catalog scan found 39 foreign-key relationships where the parent is `businesses` or `offers`. Counts scoped to the 50 reserved QA/demo parents:

| Child relationship | Rows |
|---|---:|
| `business_contact_methods.business_id` | 50 |
| `offers.business_id` | 10 |
| `business_subscriptions.business_id` | 3 |
| `offer_reactions.offer_id` | 0 |
| Every other discovered FK relationship | 0 |

The 3 associated subscriptions are all `active`: 2 non-trial and 1 trial. All 3 have no `plan_id`, no `approved_by`, no `activated_by`, no custom price, and no custom duration; they share the same creation timestamp, 2 December 2026 20:59:59 UTC. Their deletion is still a consequential subscription-state change and must be included in the final cleanup approval.

Other non-FK/polymorphic references were checked by `entity_type` / `entity_id`:

| Table | Related rows |
|---|---:|
| `audit_logs` | 10 |
| `moderation_queue` | 0 |
| `pending_changes` | 0 |
| `reports` | 0 |
| `trust_badges` | 0 |
| `trust_events` | 0 |

**Preserve the 10 audit-log rows.** They are historical evidence and are not removed by the business FK cascade. No owner profiles/accounts are associated with the 50 businesses, so no account deletion is part of the cleanup.

## Image inventory

- 50 synthetic businesses have a `cover_image_url`.
- All 50 URLs point to `images.unsplash.com`.
- 0 have `logo_url`.
- 0 rows exist in `business_media` for these businesses.
- No Cloudinary logo/cover assets are referenced by the canonical media table.

The Unsplash links are external references, not stored Cloudinary objects. Do not run Cloudinary deletion for these rows.

## FK delete behavior

The catalog shows the child relationships mostly use `ON DELETE CASCADE`. A business-parent deletion would therefore remove the 50 contact methods, 10 offers, 3 active subscription rows, and any other child rows if the inventory changes before cleanup. The inspected `ads`, `ad_campaigns`, and `reward_catalog` relationships use `ON DELETE SET NULL`; their current related counts are zero.

There are no non-internal DELETE triggers on `public.businesses` in the inspected catalog. This is not a substitute for a fresh pre-delete trigger/FK review on the day of execution.

## Safe execution sequence — not yet authorized for execution

1. Complete the isolated QA migration/RLS run, after QA connectivity, backup/restore, and canonical schema baseline are proven.
2. Take a fresh Production backup and verify recoverability before any Production cleanup.
3. Re-run the entire read-only inventory immediately before deletion. Abort if the count, slug distribution, ownership, child rows, subscription state, or image-host counts differ from this report.
4. Confirm the exact reserved slug set and a separately reviewed list of the 50 parent IDs. Never widen the predicate to all published businesses.
5. Obtain explicit owner approval for the exact Production deletion transaction, including the 10-offer and 3-active-subscription cascade. Keep audit logs.
6. Delete only the reserved synthetic parent activities in one reviewed transaction, then verify all selected parent/child counts are zero. Do not delete profiles, Auth identities, or audit logs.
7. Run public discovery/search/sitemap and admin catalogue checks to confirm no synthetic entries remain and the catalogue is empty until the first real activity is deliberately created.

No part of this sequence has been executed. The owner has previously required that synthetic test records be removed before launch; this inventory exists to make that future cleanup exact and auditable. The actual Production DELETE remains gated on QA verification, fresh backup/restore, an unchanged inventory, and exact operation approval.

## Current launch consequence

The first real activity cannot be treated as added or tested yet. Production currently has zero real businesses. Keep launch status **NO-GO** until QA verification is completed, synthetic records are safely removed, a real activity is created through the authorized admin flow, and admin/merchant/public visibility is verified without creating fake accounts.
