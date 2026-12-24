# Read-only Production ACL recheck — 24 December 2026

**Disposition: HIGH-PRIORITY DATABASE LEAST-PRIVILEGE FINDING — NO PRODUCTION CHANGE AUTHORIZED.**

## Scope and non-mutation

- Target: EAH Production project `npmpiivmdksdirrumbmt`, PostgreSQL 17.6, `ACTIVE_HEALTHY`.
- Evidence: catalog privilege functions, `pg_class.relacl`, RLS metadata, policies, trigger/function metadata and aggregate row counts only.
- No individual row payloads, user identifiers, phone numbers, audit contents or business/customer data values were fetched.
- No SQL/DDL/DML, grants, RLS policy changes, migration, Auth/Storage writes, deployment, secrets, billing, DNS or Vercel settings were changed.

## Effective privileges across 85 public tables

| Privilege | anon | authenticated |
|---|---:|---:|
| SELECT | 14 | 44 |
| INSERT | 0 | 32 |
| UPDATE | 0 | 28 |
| DELETE | 0 | 22 |
| MAINTAIN | 75 | 77 |
| TRUNCATE | 8 | 8 |
| TRIGGER | 8 | 8 |

SELECT/INSERT/UPDATE/DELETE remain subject to RLS. MAINTAIN/TRUNCATE/TRIGGER are separate table-level privileges. PostgreSQL 17 MAINTAIN covers operations including VACUUM, ANALYZE, REINDEX, REFRESH MATERIALIZED VIEW, CLUSTER and LOCK TABLE. The postgres-owned `public` default table ACL also grants MAINTAIN/TRIGGER/TRUNCATE to anon and authenticated for future tables.

## Eight existing tables with explicit browser-role TRUNCATE/TRIGGER/MAINTAIN

All eight have RLS enabled and explicit ACL entries generally `anon=Dtm` and `authenticated=Dtm`:

| Table | Aggregate rows | RLS policies |
|---|---:|---:|
| `public.ad_slot_pricing` | 0 | 0 |
| `public.area_requests` | 0 | 4 |
| `public.audit_events` | 0 | 2 |
| `public.customer_order_stats` | **1** | 1 |
| `public.order_reactions` | 0 | 3 |
| `public.phone_search_log` | 0 | 2 |
| `public.standing_events` | 0 | 0 |
| `public.user_2fa` | 0 | 0 |

`area_requests` has additional authenticated SELECT/INSERT privileges. The one `customer_order_stats` row was counted only; no payload or identifier was fetched. Preserve it.

## Trigger and function relationship

- Six public `RETURNS trigger` functions have EXECUTE granted to both browser roles: `check_branch_name_unique()`, `check_business_location()`, `ensure_single_primary_branch()`, `prevent_merchant_toggle_orders_enabled()`, `set_new_until()`, `touch_updated_at()`.
- All six are `SECURITY INVOKER`.
- The only non-internal trigger installed on the eight affected tables is `user_2fa_touch` on `user_2fa`, calling `touch_2fa_updated_at()`.
- Production public functions: 157 total, 143 SECURITY DEFINER; 15 have effective anon EXECUTE and 53 authenticated EXECUTE. Five and 43 respectively are the SECURITY DEFINER subset reported by Supabase checks.
- The global implicit PostgreSQL `PUBLIC EXECUTE` default remains active for new postgres-created functions because no global postgres-owned function default-ACL row exists. Supabase-managed `storage` schema defaults include browser roles; do not modify them with application ACL SQL.

## Risk interpretation

These are confirmed database-level least-privilege over-grants. PostgreSQL's TRIGGER privilege allows creating triggers on a table, and CREATE TRIGGER additionally requires EXECUTE on the trigger function. However, this review did **not** demonstrate a PostgREST HTTP endpoint or application RPC that permits arbitrary DDL, TRUNCATE or maintenance commands, and no trigger was created or invoked. Treat this as a serious database ACL defect requiring controlled repair, not as proof of a currently exploitable HTTP vulnerability.

## Required disposition

1. Keep Production frozen; no Production DDL/ACL change is authorized by this report.
2. Reconcile QA schema lineage, complete disposable PG17 restore and effective ACLs first.
3. Review every affected table/function caller, RLS policy and service_role dependency. Keep Supabase-managed Storage defaults out of application-wide revokes.
4. Add catalog/pgTAP assertions that browser roles cannot TRUNCATE or CREATE TRIGGER on application tables and cannot perform unintended maintenance operations.
5. Obtain exact separate owner approval for any Production target, migration/ACL batch, recovery plan and post-change verification.

Track under [issue #162](https://github.com/NExB7R/EAH); the P0 direct-business-read issue remains separately tracked under [issue #128](https://github.com/NExB7R/EAH/issues/128).

**No mutation occurred.** All database checks were catalog or aggregate SELECT statements.