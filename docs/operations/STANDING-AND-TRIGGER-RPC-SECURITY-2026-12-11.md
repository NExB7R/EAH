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
