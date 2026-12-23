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

The Supabase CLI excludes managed schemas and extension-owned schemas. The data dump explicitly excludes storage.buckets_vectors, storage.vector_indexes and storage.buckets_analytics. Storage object bytes, managed Auth/Storage schemas and their internal state, Edge Functions, project settings and Vault secrets are not included. The earlier read-only QA check found no Auth users or Storage buckets/objects, but that does not change the export's scope.

A successful encrypted export, decryption and valid checksums do not equal a successful restore. The manifest intentionally remains NOT_VERIFIED. The owner has deferred installing PostgreSQL Server, Docker or Podman locally because the workstation has limited resources. Any future restore drill must use a remote, isolated and disposable PostgreSQL 17 target, with explicit approval for the exact target and any cost; never Production and never an in-place overwrite of eah-qa. Verify restored schemas, relations, functions, RLS policies, triggers, indexes, grants, default privileges and migration records before changing the manifest status.

**Hard gate:** do not dispatch the QA DDL/RLS workflow, create application schema objects, correct default ACLs, or create any fixtures until the owner has a verified encrypted export, a documented successful restore drill, a provenance-backed clean-install baseline, and an automated baseline verifier ahead of the first DDL step.

## 6. Fail-closed baseline verification before QA DDL

The manual RLS/pgTAP job runs `web/scripts/verify-qa-schema-baseline.mjs` after verifying the exact QA connection and installing the PostgreSQL client, but **before any DDL**. After this read-only preflight succeeds, the job applies the pinned `schema.sql` baseline, applies the ordered `migration_files`, and only then enables pgTAP.

The verifier requires all of the following:

- A tracked `web/supabase/qa-baseline/manifest.json` with `status: VERIFIED` and a matching GitHub Environment variable named `EAH_QA_SCHEMA_BASELINE_MANIFEST_SHA256`.
- Exact QA project ref `qtuiklyvlboazwcgyvoz` and PostgreSQL major version 17 on both the manifest and the connected QA database.
- A tracked `schema.sql` whose SHA-256 matches the manifest.
- A non-empty ordered migration inventory with per-file SHA-256 values and a matching inventory digest.
- A complete, path-sorted classification of every tracked SQL file under `docs/migrations/` and `web/supabase/migrations/`, with a SHA-256 hash for each file and a reason for every excluded file. The ordered bootstrap list must exactly match the classified `apply` entries.
- An exact source commit, with no changes under `docs/migrations/` or `web/supabase/migrations/` since that commit.
- Tracked evidence that the QA backup was restored successfully to a remote disposable PostgreSQL 17 target, plus a completed QA default-ACL review.

**Current state:** the committed manifest is deliberately `NOT_READY`; the canonical `schema.sql`, restore proof, default-ACL evidence and external manifest hash pin do not exist yet. This is intentional. Even if all manual workflow confirmations are selected, the verifier must stop before the first DDL statement. Do not set the GitHub Environment variable or dispatch the workflow until the actual baseline and its evidence have been independently reviewed.

The offline regression suite is included in `npm run qa:test`. These tests validate guard logic only; they do not connect to Supabase, restore a database, execute DDL or establish an RLS/pgTAP pass.

The DDL job does not maintain a second hardcoded migration list. `--apply-schema` re-runs the verifier and applies only the fixed canonical `web/supabase/qa-baseline/schema.sql` file whose hash is pinned in the manifest. Then `--apply-migrations` re-runs the verifier and applies exactly `migration_files` from the pinned manifest, in manifest order, stopping on the first `psql` failure. pgTAP is installed only after both schema and migration steps succeed.

## References

- [GitHub CLI: gh secret set](https://cli.github.com/manual/gh_secret_set)
- [GitHub CLI: gh workflow run](https://cli.github.com/manual/gh_workflow_run)
- [GitHub Actions: Managing environments](https://docs.github.com/en/actions/how-tos/deploy/configure-and-manage-deployments/manage-environments)
- [GitHub Actions: Deployment protection rules and environment secrets](https://docs.github.com/en/actions/reference/workflows-and-actions/deployments-and-environments)
