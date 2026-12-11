# Standing and trigger RPC security hardening
**Date:** 2026-12-11  
**Environment:** Owner-authorized EAH development/testing Supabase project  
**Project ref:** `npmpiivmdksdirrumbmt`

## Changes applied
1. `20261211093457_can_interact_caller_scope`
   - `can_interact(uuid)` requires an authenticated caller.
   - An authenticated caller can query only their own UUID.
   - A server-side client may query a target only with a valid `service_role` JWT claim.
   - Revoke EXECUTE from PUBLIC, anon, authenticated, then grant to authenticated and service_role.

2. `20261211093517_tighten_standing_and_trigger_rpc_permissions`
   - `expire_standings()`: service_role only; fixed search_path.
   - `check_trigger_status(text,text)`: service_role only; fixed search_path.
   - `admin_manage_standing(...)`: strict admin, self-target, protected super-admin, action/state, reason length, and row-lock checks.
   - Four trigger-only functions have fixed search_path and no direct execution grants for PUBLIC/anon/authenticated.
   - Their four PostgreSQL triggers remain installed and attached.

3. `20261211093651_can_interact_use_verified_role_claim`
   - Intermediate compatibility revision retained in migration history.

4. `20261211093925_can_interact_validate_service_jwt_claims`
   - Final version uses the signed JWT claims via `auth.jwt() ->> 'role'` to recognize service_role.
   - Tests now set a realistic `request.jwt.claims` payload for both authenticated and service_role runs.

## Verification
- pgTAP caller-scoping regression: **9/9 pass**.
- pgTAP RPC/trigger permission regression: **29/29 pass**.
- Verified app call sites:
  - `can_interact`: authenticated self-check, offline flush, server health checks.
  - `check_trigger_status`: server health checks using service role after admin authentication.
  - `admin_manage_standing`: authenticated admin RPC invoked only after server action authorization.
- Verified the review notification, trust autopilot, contact privacy, and 2FA timestamp triggers remain attached.
- Advisor deltas: anonymous SECURITY DEFINER warnings 14 → 8; mutable search_path warnings 5 → 0.
- Remaining: 65 authenticated SECURITY DEFINER findings, leaked-password protection disabled, 4 auth RLS init-plan findings, and 149 multiple permissive policy findings. These require individual review.
- Data unchanged: 50 businesses / fingerprint `30385aa095bb5df0317d1ec24e77649f`; 3 subscriptions / fingerprint `407254bb66106b8d6823bb98eeae2ef8`.

## Follow-up
- Audit the remaining 9 public SECURITY DEFINER RPCs individually; preserve public discovery, ad and aggregate endpoints where intended.
- Review the 66 authenticated SECURITY DEFINER functions by actual application call sites before changing grants.
- Review Auth leaked-password protection settings separately from SQL migrations.
- Revisit the 4 RLS init-plan and 149 multiple-permissive-policy findings with table-specific regression tests.

## Legacy user badges RPC lockdown
- Applied migration `20261211094310_lock_unused_user_badges_rpc`.
- Confirmed there is no application RPC callsite. Current badge reads use the authenticated server data layer after `canReadBadgeTarget()`.
- Fixed search_path and revoked direct EXECUTE from PUBLIC, anon, authenticated, and service_role.
- pgTAP: **5/5 pass**. Advisor counts now 8 anon SECURITY DEFINER findings and 65 authenticated SECURITY DEFINER findings.

## Merchant order settings RLS and ACL repair
- Applied migration `20261211094514_scope_merchant_order_settings_rls_and_grants`.
- Removed the broad authenticated SELECT policy `mos_select_authenticated USING (true)`.
- Kept SELECT/UPDATE limited to owner/admin RLS predicates. Authenticated UPDATE is column-limited to offline state and delivery ETA fields; full order-enable writes remain server-only.
- Revoked all anon table/column access and granted server-only CRUD to service_role without TRUNCATE.
- pgTAP **9/9 pass**. RLS remains enabled and table row count remains 0.
- Performance advisor multiple-permissive-policy count: 149 → 148.

## Audit and phone-search RLS initplan optimization
- Applied migration `20261211094655_optimize_audit_and_phone_search_rls_uid_initplans`.
- Converted four audit_events/phone_search_log SELECT policies to scalar initplan auth.uid() calls without changing authorization predicates.
- pgTAP **4/4 pass**. Advisor auth_rls_initplan count: 4 → 0. Multiple permissive policy findings remain 148.


## Public child-resource privacy, private site design, and server-side comment permissions

Applied:
- `20261211095233_scope_public_child_resources_and_hide_site_design_drafts`
  - Adds `private.is_public_non_qa_business(uuid)` (empty search_path) for published/non-QA parent checks.
  - Scopes comments, reviews, menu/category reads, activity inserts, comment likes and thread-follows to public parent businesses.
  - Makes likes/follows readable by their owner only.
  - Removes public read on `site_designs` and retains authenticated admin-only RLS.
- `20261211095336_grant_server_read_for_comment_projection_and_notifications`
  - Grants service_role SELECT only on `business_comments` and `comment_thread_follows` for server-side projection/notifications.
- `20261211095426_revoke_public_execution_of_private_media_helpers`
  - Revokes browser EXECUTE from private media-maintenance functions while preserving their trigger.
- `20261211095509_preserve_self_removal_for_hidden_business_engagements`
  - Preserves user ability to delete their own comments, saved activities, likes and follows after a parent becomes unpublished.

Verification:
- pgTAP: **30/30 pass**.
- Service-side comment/follower tables are read-only for service_role; client-side likes remain owner-scoped.
- Existing rows are unchanged. Businesses 50 / hash `30385aa095bb5df0317d1ec24e77649f`; subscriptions 3 / hash `407254bb66106b8d6823bb98eeae2ef8`; site_designs 1 with draft_data; all affected content/reaction child tables remain at 0 rows.
- Advisor: anonymous SECURITY DEFINER 8; authenticated SECURITY DEFINER 65; mutable search_path 0; auth RLS initplan 0; multiple permissive policies 139. Leaked-password protection remains an account plan setting and is not changed here.



## Public discovery and configuration RPC hardening
- Applied `20261211100312_harden_public_discovery_and_private_configuration_rpcs`, `20261211100405_deduplicate_public_follower_count_inputs`, and `20261211100647_cap_follower_count_inputs_with_ordinality`.
- Public search/follower-count functions exclude unpublished and QA/demo businesses; batch follower counts deduplicate IDs and cap processing at 100.
- Unused `has_feature(uuid,text)` and `get_referral_settings()` RPCs are now service-role only. Public ad delivery remains available but uses a pinned search_path.
- pgTAP **12/12 pass**. Data remains 50 businesses (fingerprint `30385aa095bb5df0317d1ec24e77649f`) and 3 subscriptions (fingerprint `407254bb66106b8d6823bb98eeae2ef8`).
- Advisor: anon SECURITY DEFINER 6; authenticated SECURITY DEFINER 63; mutable search_path 0; RLS initplan 0; multiple permissive policies 139.
