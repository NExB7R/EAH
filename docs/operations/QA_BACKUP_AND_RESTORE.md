# EAH — QA database backup and restore runbook

**الحالة — 23 ديسمبر 2026:** تم إعداد Environment `eah-qa-backup` وتشغيل التصدير بنجاح في [GitHub Actions run 51440302867](https://github.com/NExB7R/EAH/actions/runs/51440302867). تم تنزيل الأرشيف وفك تشفيره محليًا والتحقق من SHA-256 للأرشيف وبصمات وأحجام ملفات `roles.sql` و`schema.sql` و`data.sql` ومحتوى Manifest. **Restore drill ما زال NOT VERIFIED**؛ ولا يجيز هذا التشغيل أي تعديل على QA أو RLS/pgTAP.

## 1. Create the local encryption identity

The private age key stays on the owner's machine. Only its public recipient is stored in the GitHub Environment.

~~~bash
set -eu
command -v age
command -v gh
command -v jq
install -d -m 700 ~/.config/age
umask 077
test ! -e ~/.config/age/eah-qa-backup.key
age-keygen -o ~/.config/age/eah-qa-backup.key
chmod 600 ~/.config/age/eah-qa-backup.key
age-keygen -y ~/.config/age/eah-qa-backup.key
~~~

- Keep the file ~/.config/age/eah-qa-backup.key private and back it up in the owner's secure password/key store.
- The last command outputs only the public age1 recipient. Do not upload or paste the private key into GitHub, chat, the repository, or a workflow log.
- If the test ! -e line fails, stop: a key already exists at that path. Do not overwrite it.
- If any of age, gh or jq is missing, install the missing utility from the Linux package manager, then repeat the checks.

## 2. Configure the GitHub Environment

In repository Settings → Environments, create **eah-qa-backup**.

Configure it before adding secrets:

1. Limit deployment branches/tags to main.
2. Add a required reviewer. Keep self-review prevention disabled if the same owner will initiate and approve the run; otherwise nominate a second trusted reviewer.
3. Add exactly these two Environment secrets:
   - EAH_QA_DATABASE_URL: the dedicated QA PostgreSQL connection URI copied from the Supabase eah-qa project, using its Session Pooler on port 5432. It must identify project ref qtuiklyvlboazwcgyvoz, use the postgres.<project-ref> pooler username and include sslmode=require (or verify-full).
   - EAH_QA_BACKUP_AGE_RECIPIENT: the public age1 recipient from step 1. It is a public encryption key, but the workflow reads it from the dedicated Environment secret to keep configuration isolated.

Do not use Production's SUPABASE_DB_URL, password, host, or any Production environment secret. Never paste the database URI into a command argument, chat, issue, or commit.

The repository is currently public. GitHub documents Environment secrets and required reviewers for public repositories on GitHub Free; availability differs for private repositories/plans. See GitHub's [Environment configuration](https://docs.github.com/en/actions/how-tos/deploy/configure-and-manage-deployments/manage-environments) and [deployment protection rules](https://docs.github.com/en/actions/reference/workflows-and-actions/deployments-and-environments).

### Set the secrets through GitHub CLI without echoing their values

Authenticate with gh auth login first if required. The following uses standard input for the URL; GitHub CLI encrypts secret values locally before sending them.

~~~bash
read -r -s -p "QA Session Pooler URL: " EAH_QA_DATABASE_URL
printf '\n'
printf '%s' "$EAH_QA_DATABASE_URL" | gh secret set EAH_QA_DATABASE_URL --env eah-qa-backup -R NExB7R/EAH
unset EAH_QA_DATABASE_URL

age-keygen -y ~/.config/age/eah-qa-backup.key | gh secret set EAH_QA_BACKUP_AGE_RECIPIENT --env eah-qa-backup -R NExB7R/EAH

gh secret list --env eah-qa-backup -R NExB7R/EAH
command -v jq
~~~

The final command should show the two secret names only, not their values. If the environment has not been created first, stop and create it in Settings. Do not create repository-wide secrets as a shortcut.

## 3. Run the QA-only export manually

Only after verifying the Environment name, branch restriction, reviewer and both secret names:

~~~bash
gh workflow run qa-encrypted-backup.yml --ref main -f confirmation=BACKUP-EAH-QA-ONLY -R NExB7R/EAH
~~~

This dispatch starts a read-only export against the dedicated QA project. It is not a schema migration. The exporter independently checks the exact QA Project Ref, TLS, port 5432 and PostgreSQL major version 17 before running the dumps.

Watch the run in GitHub Actions. Once it completes, get its run ID and download the named artifact:

~~~bash
install -d -m 700 ~/EAH-private/qa-backups
read -r -p "GitHub Actions run ID: " EAH_QA_BACKUP_RUN_ID
[[ "$EAH_QA_BACKUP_RUN_ID" =~ ^[0-9]+$ ]] || { echo "Invalid run ID"; exit 1; }
gh run download "$EAH_QA_BACKUP_RUN_ID" -n "eah-qa-encrypted-backup-$EAH_QA_BACKUP_RUN_ID" -D ~/EAH-private/qa-backups -R NExB7R/EAH
unset EAH_QA_BACKUP_RUN_ID
find ~/EAH-private/qa-backups -maxdepth 3 -type f
~~~

Install jq with the package manager if command -v jq reports it is missing. The workflow uploads only:
- eah-qa-database-backup.tar.gz.age
- eah-qa-database-backup.tar.gz.age.sha256

The archive is encrypted with age before upload. Artifact retention is 7 days. Download it and move it to owner-controlled private storage before it expires.

### Verified owner execution — 23 December 2026

- Workflow run: [51440302867](https://github.com/NExB7R/EAH/actions/runs/51440302867) — **SUCCESS**; all export, PostgreSQL 17 validation, encryption, artifact-upload and plaintext-cleanup steps completed.
- Artifact: `eah-qa-encrypted-backup-51440302867`, Artifact ID `17707423188`, 4,154 bytes; GitHub artifact expires on 30 December 2026 at 21:20 UTC.
- The exporter validated the exact QA Project Ref and PostgreSQL major version 17. It created the three SQL files and a manifest, then uploaded only the age-encrypted archive and its checksum. Plaintext SQL and the temporary tar were removed from the runner.
- The owner downloaded and decrypted the archive locally. The encrypted-file checksum passed; the tar listing matched the four expected entries; the manifest identified QA ref `qtuiklyvlboazwcgyvoz`, PostgreSQL 17 and `restore_drill: NOT_VERIFIED`; all three per-file SHA-256 hashes and byte counts matched.
- This proves archive integrity and successful decryption, **not** successful database restoration. Keep decrypted material private. The seven-day GitHub artifact is a transfer copy, not the permanent backup copy.

## 4. Verify and decrypt the downloaded artifact locally

From the directory containing the two downloaded files:

~~~bash
sha256sum --check eah-qa-database-backup.tar.gz.age.sha256
umask 077
age --decrypt --identity ~/.config/age/eah-qa-backup.key \
  --output eah-qa-database-backup.tar.gz \
  eah-qa-database-backup.tar.gz.age
mkdir -m 700 extracted
tar -xzf eah-qa-database-backup.tar.gz -C extracted
cd extracted
jq -r '.files[] | "\(.sha256)  \(.name)"' manifest.json | sha256sum --check
jq '{project_ref, postgres_major_version, restore_drill, auth_schema_included, storage_schema_included, storage_object_bytes_included}' manifest.json
~~~

Expected manifest values: QA project ref qtuiklyvlboazwcgyvoz, PostgreSQL major 17, restore_drill NOT_VERIFIED, and Auth/Storage schemas and Storage object bytes marked excluded. Keep the decrypted directory private; it contains database export material. Do not commit, upload unencrypted, or attach it to chat.

## 5. Restore drill and what this backup does not prove

The export is a pre-DDL recovery copy of user-managed database roles, schemas, schema objects and data. It is not a full Supabase project backup.

The Supabase CLI excludes managed schemas and extension-owned schemas. The data dump explicitly excludes storage.buckets_vectors, storage.vector_indexes and storage.buckets_analytics. Storage object bytes, managed Auth/Storage schemas and their internal state, Edge Functions, project settings and Vault secrets are not included.

**Superseding read-only inventory — 30 December 2026:** the earlier note that QA had no Auth users or Storage buckets is stale. The current all-schema inventory reports one row in auth.users, one auth identity, one auth session, four refresh-token rows, one mfa_amr_claims row, and five Storage buckets; storage.objects had zero rows in the inventory. No row payload, identifier, email, password/hash, token value, object path or file content was fetched. The schema-only restore workflow below deliberately copies none of these Auth/Storage schemas or rows.

A successful encrypted export, decryption and valid checksums do not equal a successful restore. The manifest intentionally remains NOT_VERIFIED. The owner has deferred installing PostgreSQL Server, Docker or Podman locally because the workstation has limited resources. Any future restore drill must use a remote, isolated and disposable PostgreSQL 17 target, with explicit approval for the exact target and any cost; never Production and never an in-place overwrite of eah-qa. Verify restored schemas, relations, functions, RLS policies, triggers, indexes, grants, default privileges and migration records before changing the manifest status.

**Hard gate:** do not dispatch the QA DDL/RLS workflow, create application schema objects, correct default ACLs, or create any fixtures until the owner has a verified encrypted export, a documented successful restore drill, a provenance-backed clean-install baseline, and an automated baseline verifier ahead of the first DDL step.

## 7. Schema-only ephemeral restore drill (30 December 2026)

A one-off workflow has been added on review branch `ops/qa-ephemeral-restore-drill-20261230` at `.github/workflows/qa-ephemeral-restore-drill.yml`. It is **not merged and has not run**. The drill is intentionally schema-only; it is not a full database/data restore.

### Scope and safety

- Source: exact dedicated QA project ref `qtuiklyvlboazwcgyvoz`, connected read-only through the existing `eah-qa-backup` GitHub Environment secret `EAH_QA_DATABASE_URL`.
- Export: uses the existing guarded exporter with `includeRoles: false` and `includeData: false`. Only `schema.sql` is created and checksummed in a mode-0700 runner temp directory. There is no roles dump, data dump, artifact upload, or exported secret value.
- Target: a fresh `eah_restore` database cloned from the pinned `supabase/postgres:17.12.0.013@sha256:1609fec2bcbc10119c7d67684ac7f8e673c32eab4abdf04e3603bb6cfe844138` image (PostgreSQL 17.12), in a Docker container on a GitHub-hosted runner. The port is published on loopback only; there is no persistent volume. The application schema is restored only after the script verifies the target URL is exactly `127.0.0.1:5432/eah_restore` and the server major version is 17.
- Before applying the dump, the drill revokes inherited default table, function and sequence privileges for all API roles (`anon`, `authenticated`, `service_role`) under the `postgres` owner in the disposable target's `public` schema. It preserves the image's `public` schema and its platform-managed `supabase_admin` default ACLs; only the template's `public.schema_migrations` marker table is removed. The source dump's `CREATE SCHEMA IF NOT EXISTS` and ACL statements apply to the existing schema. The restored catalog compares only `postgres` defaults because Supabase CLI deliberately removes `ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin` statements from schema dumps. The pinned image's platform-managed `supabase_admin` defaults are left unchanged and are not represented as source/restored parity evidence. Nothing runs against source QA or Production.
- Supabase CLI intentionally excludes the managed `extensions` schema and extension-owned schemas from `db dump`. The drill therefore captures the source extension inventory, creates missing non-platform application extensions in the disposable target at the exact source version, `extensions` schema and owner (`postgres` or `supabase_admin`) using a scoped `SET ROLE`, and refuses version/schema/owner drift or any other source schema placement. The current QA metadata shows `pgtap` 1.3.3 and `fuzzystrmatch` 1.2 owned by `supabase_admin`; `pgcrypto` 1.3, `uuid-ossp` 1.1 and `pg_stat_statements` 1.11 owned by `postgres`. Platform-managed `supabase_vault` and system `plpgsql` are excluded from this app-extension comparison; Vault state remains out of scope. The exact `pgtap` and `fuzzystrmatch` versions present in QA are explicitly provisioned in the target when absent. A separate preflight fails closed if any public/private routine, view, RLS policy or trigger references the excluded `vault` schema; the current QA read-only inventory found zero such dependencies.
- The pinned Supabase image supplies its own platform baseline (including the `auth.users` relation, `auth.uid()`, the `storage` schema and core API roles). The drill verifies that baseline exists and that `auth.users` is empty before restoring application SQL. This baseline comes from the image, not from QA. No QA Auth records, sessions, tokens, Storage buckets or objects are exported.
- Excluded by design: all application row data, Auth schema and records, Storage schema/buckets/objects, role definitions/password hashes, Vault secrets, Edge Functions, project settings and API keys. No Auth identifiers or placeholder accounts are copied.
- Cleanup: an `if: always()` step removes the Docker container and runner-temp export directory. The script accepts only the dedicated child directory under the runner temp root before it takes ownership and removes it. GitHub destroys the hosted runner after the job. No restore artifact is retained.

### What is compared

The source and restored database catalog snapshots must match for: relations and RLS flags, columns/defaults, enum/domain/range types, enum labels, constraints, indexes, views, RLS policies, routines and function bodies, aggregate definitions, triggers, sequence definitions and ownership edges, owners of schemas/relations/types/routines/extensions/publications/event triggers, application extension names/versions/schemas (excluding platform-managed Vault and system `plpgsql`), table/sequence, column-level and custom type ACLs, function/schema ACLs, `postgres` default ACLs only (platform-managed `supabase_admin` defaults are preserved and excluded from dump parity), publications and event triggers. A read-only source preflight rejects any public/private inheritance, partitioning, domain/range/standalone composite/base types, custom collations/operators/opclasses, extended statistics or foreign tables because those structures are not modeled by this drill. The current QA inventory reports zero for all of these categories. The utility also refuses to proceed if QA defines a non-platform database role, because this drill intentionally excludes role definitions/passwords.

The workflow records any disabled-RLS relations found in the source as a separate security review item; it does not change their setting. Current QA inventory reports `private.phone_search_hmac_keys` with RLS disabled and zero rows. Whether the `private` schema is PostgREST-exposed remains NOT VERIFIED. Do not apply the advisor's suggested ALTER TABLE automatically; see `docs/ERROR_REGISTER.md`.

### Limits — do not overstate this result

A successful run proves the current QA **schema** can be recreated in the pinned Supabase PostgreSQL 17 image with an exact catalog match. It does not prove that row data, Auth, Storage objects, role passwords, Vault secrets or the full Supabase project can be recovered. It does not establish the migration lineage (the QA migration ledger remains empty), does not run pgTAP/RLS behavioral tests, and does not validate application journeys or load capacity. A successful schema restore is one prerequisite, not GO for production or public launch.

### Manual dispatch after merge

The workflow is manual-only and must exist on default branch `main`. After review and merge of the workflow PR, open GitHub Actions → **EAH isolated QA ephemeral PostgreSQL 17 schema restore drill** → Run workflow, choose `main`, and enter exactly:

```text
RESTORE-EAH-QA-ONLY
```

Equivalent GitHub CLI command:

```bash
gh workflow run qa-ephemeral-restore-drill.yml --ref main -f confirmation=RESTORE-EAH-QA-ONLY -R NExB7R/EAH
```

Check the run's final result and cleanup step. Until an actual run is SUCCESS, record restore as NOT RUN / NOT VERIFIED. This workflow does not dispatch the separate QA DDL/RLS migration workflow.


## References

- [GitHub CLI: gh secret set](https://cli.github.com/manual/gh_secret_set)
- [GitHub CLI: gh workflow run](https://cli.github.com/manual/gh_workflow_run)
- [GitHub Actions: Managing environments](https://docs.github.com/en/actions/how-tos/deploy/configure-and-manage-deployments/manage-environments)
- [GitHub Actions: Deployment protection rules and environment secrets](https://docs.github.com/en/actions/reference/workflows-and-actions/deployments-and-environments)
