# EAH — QA connectivity recheck

**Date:** 21 December 2026  
**Scope:** read-only diagnosis of the dedicated `eah-qa` project and local PostgreSQL connectivity.  
**Release decision:** NO-GO remains in force. No DDL, DML, migrations, backups, restores, secret edits, hosting changes or deployments were performed.

## 1. Confirmed project identity and health

- Supabase project: `eah-qa`.
- Project ref: `qtuiklyvlboazwcgyvoz`.
- Region: `eu-central-1`.
- Status: `ACTIVE_HEALTHY`.
- PostgreSQL: `17.12.0.002`.

The production project remains separate: `npmpiivmdksdirrumbmt`. No production connection string or key was used for QA.

## 2. Local PostgreSQL network diagnosis

The owner supplied the following terminal results for the shared Session Pooler host `aws-0-eu-central-1.pooler.supabase.com`:

| Check | Result |
|---|---|
| DNS | Resolves to three IPv4 addresses |
| TCP 5432 (Session Pooler) | NOT REACHABLE |
| TCP 6543 (Transaction Pooler) | NOT REACHABLE |
| Supabase HTTPS REST endpoint, port 443 | Responded with HTTP 401 |
| Supabase Network Restrictions | Dashboard says the database is accessible from all IP addresses; no allowlist restriction is active |

Both PostgreSQL ports timed out before PostgreSQL authentication. Therefore these timeouts do **not** prove that the new database password is invalid. Do not reset the password again as a response to these TCP timeouts, and do not enable broader network access: the project is already unrestricted by IP.

The observed facts identify a TCP reachability problem between the owner's current network/device and the shared pooler. They do not identify whether the exact cause is an ISP/router firewall, local firewall, VPN/security software or another network path restriction. No additional hotspot/mobile test is required for this report.

## 3. Supabase integration read-only access now works

The connected Supabase integration successfully executed explicit `BEGIN READ ONLY ... ROLLBACK` catalog queries against the exact QA project.

Verified results:

| Item | Result |
|---|---:|
| Database / role | `postgres` / `postgres` |
| Transaction read-only | `on` |
| Server version | PostgreSQL 17.12 |
| Public base tables | 0 |
| Public views | 0 |
| Public routines | 0 |
| Public sequences | 0 |
| Public RLS policies | 0 |
| `supabase_migrations.schema_migrations` | Not present |
| Auth users | 0 |
| Auth identities | 0 |
| Storage buckets | 0 |
| Storage objects | 0 |
| Supabase migration records | 0 (`list_migrations` returned an empty list) |

The QA project therefore has Supabase-managed system schemas, but no EAH application schema, migrations, Auth users or Storage content. Supabase's QA issue/advisor query returned no findings on this empty project. That is not an application security pass and does not replace RLS/pgTAP.

The earlier 19 December statement that the SQL connector could not authenticate is superseded for the connected Supabase integration. The owner's local `psql`/native PostgreSQL path remains unreachable on ports 5432 and 6543.

## 4. Production read-only recheck

Production was queried separately using read-only SQL only. The current row counts remain consistent with the previously recorded inventory:

| Table | Rows |
|---|---:|
| `businesses` | 50 |
| `offers` | 10 |
| `business_contact_methods` | 50 |
| `business_subscriptions` | 3 |
| `audit_logs` | 10 |

No Production rows were changed. Preserve all 10 audit-log rows. Do not infer that a count is a cleanup authorization.

The latest Supabase issue scan still reports warnings requiring deliberate review: 5 anon-executable SECURITY DEFINER functions, 43 authenticated-executable SECURITY DEFINER functions, 114 multiple-permissive-policy overlaps, 8 RLS-enabled tables without policies, 3 unindexed foreign keys and 65 unused-index notices. No blanket revocations or index deletions are justified by these counts.

Production migration history remains 104 recorded migrations, latest `20261211110948`. The later source migrations remain unproven as applied to Production.

## 5. Backup and next execution path

- The existing npm command `qa:backup:prelaunch` invokes `web/scripts/backup-prelaunch.mjs`, whose project-ref guard explicitly permits only the primary EAH project. It is **not** a QA backup command and must not be used against `eah-qa`.
- The owner reset the QA database password during this session. `.github/workflows/quality.yml` expects a `SUPABASE_DB_URL` secret in the protected `eah-qa-ddl` environment. Its presence/value were not inspected. If it exists, it may still embed the old password and must be updated securely before any separately approved workflow use. Never print or paste the secret. Do not run the current RLS workflow merely to test the secret: that job applies DDL.
- Supabase Free projects do not receive automatic daily database backups; Supabase recommends manual `supabase db dump` exports. Database dumps do not include Storage object bytes.
- Supabase documents that GitHub-hosted runners are IPv4-only and recommends the shared Session Pooler for database access from those runners. This is a possible path around the owner's local TCP restriction, but a backup must not be uploaded as cleartext into this Public GitHub repository. A private or encrypted backup destination and separately scoped QA credentials must be arranged before using that route.
- The QA project is currently empty of application objects, but the project recovery gate still requires a verified backup/restore procedure before any DDL or migration. The empty-state catalog snapshot is evidence of current state, not a restorable database backup.

## 6. Read-only Default ACL and extension parity follow-up — 23 December 2026

A fresh read-only Supabase integration query compared `pg_default_acl` and extension inventory in QA and Production:

| Item | QA `eah-qa` | Production |
|---|---|---|
| PostgreSQL | 17.12 | 17.6.1 |
| `postgres` default for new `public` tables to anon/authenticated | All eight table privileges | MAINTAIN, TRUNCATE, TRIGGER only |
| `supabase_admin` default for new public tables | Internal all-privilege default | Same internal all-privilege default |
| Public relations/functions owned by `supabase_admin` | None found | None found |
| `pgtap` | Not installed | 1.3.3 in `extensions` |
| `fuzzystrmatch` | Not installed | 1.2 in `extensions` |
| `supabase_vault` | 0.3.2 | 0.3.1 |

QA's `postgres` default is broader than Production for future application tables. QA has no EAH application relations/routines in `public` or `private` and no application migration records, so this is a bootstrap/future-object defect, not a current EAH table disclosure.

The Supabase-managed `supabase_admin` defaults cannot be changed by `postgres`; those privileges matter only for objects that role owns. The read-only ownership checks found no public relations or functions owned by it in either project. Keep extensions and managed objects outside `public`; do not attempt an internal-role default-privilege revoke.

No extension was installed/removed/upgraded. No default ACL, grant, schema, row, migration, backup, restore, secret, provider setting or deployment was changed. Source test commit `d1de9f8` preserves plan 111 and replaces the unsupported internal-default assertion with the public-owner check. Quality Gate [51386110962](https://github.com/NExB7R/EAH/actions/runs/51386110962), CodeQL [51386111017](https://github.com/NExB7R/EAH/actions/runs/51386111017), Invariants [51386110959](https://github.com/NExB7R/EAH/actions/runs/51386110959), Context Map [51386111048](https://github.com/NExB7R/EAH/actions/runs/51386111048), and Full Git History Secret Scan [51386111382](https://github.com/NExB7R/EAH/actions/runs/51386111382) succeeded. Database companion remained NOT RUN and RLS/pgTAP SKIPPED.

Supabase Free projects do not receive automatic daily database backups. The existing `qa:backup:prelaunch` command is Production-only and is not a QA backup utility. No QA backup or restore drill exists. See the official [Supabase backups guide](https://supabase.com/docs/guides/platform/backups) and [CLI database dump reference](https://supabase.com/docs/reference/cli/supabase-db-dump).

## 7. Safety disposition

No SQL writes, extension installation, RLS changes, migration applications, test fixtures, accounts, activities, uploads, backups, restores, secret changes, plan/billing changes, network restrictions, Vercel settings or deployments occurred.

Continue using the connected Supabase integration for read-only QA catalog inspection where useful. Keep all QA DDL, DML, migrations and pgTAP blocked until the backup/restore gate and canonical clean-install schema baseline are complete and the exact manual QA DDL approval conditions are satisfied.

## Official references

- [Supabase database connection methods](https://supabase.com/docs/guides/database/connecting-to-postgres)
- [Supabase network restrictions](https://supabase.com/docs/guides/platform/network-restrictions)
- [Supabase database backups](https://supabase.com/docs/guides/platform/backups)
- [Supabase backups from GitHub Actions](https://supabase.com/docs/guides/deployment/ci/backups)
