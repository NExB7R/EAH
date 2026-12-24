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

A successful encrypted export, decryption and valid checksums do not equal a successful restore. The manifest intentionally remains NOT_VERIFIED. The owner has deferred installing PostgreSQL Server, Docker or Podman locally because the workstation has limited resources. The proposed GitHub Actions path below uses a short-lived local PostgreSQL 17 instance on the hosted runner, not a new Supabase Branch. Any alternative remote restore target would still require explicit approval for the exact target and any cost. Never restore over Production or perform an in-place restore over eah-qa. The proposed runner comparison covers schemas, relations, functions and view definitions, column/table ACLs, RLS policies, triggers, indexes, constraints, sequences, default privileges, aggregate row counts and per-table content fingerprints. Each row is converted to JSON inside PostgreSQL, hashed with SHA-256, and combined into a per-table fingerprint; the runner receives only the counts and hashes. The comparison is not a full platform backup and does not establish migration provenance.

### Proposed restore-drill workflow — manual review required

A separate manual-only GitHub Actions workflow is being prepared for review on branch `ops/qa-restore-drill-github-runner`. It is **not merged and has not been dispatched**.

The proposed flow uses the existing `eah-qa-backup` GitHub Environment and its QA-only `EAH_QA_DATABASE_URL` secret. It requires a manual dispatch on `main` with the exact phrase `RESTORE-EAH-QA-ONLY`, then the Environment's required reviewer approval. The workflow does not use the age private key and does not upload a SQL dump artifact.

The runner starts a disposable local Supabase PostgreSQL 17 database from a temporary work directory containing only the PostgreSQL major-version configuration and no application migrations. It exports the current dedicated QA database to a private temporary directory, checks the dump manifest and per-file hashes, restores the export into that local database, and compares PostgreSQL major version and public/private application catalog fingerprints, plus a per-table content fingerprint computed inside PostgreSQL by hashing each row representation and then combining the row hashes. Only counts and hashes leave the database; raw row payloads are not returned or logged. It then runs the same 26 selected read-only pgTAP files listed in the Quality Gate, after the SQL mutation scanner and coverage-matrix guard pass, followed by the standalone read-only RLS catalog audit. A final fingerprint comparison checks that the selected tests did not change the restored application schema or row counts.

**Data-handling boundary:** the QA export contains database data. During a manually approved run, plaintext dump files therefore exist temporarily on the GitHub-hosted runner so they can be restored. The workflow uploads no dump or database artifact and removes the temporary files and local database at cleanup. The owner must review and explicitly authorize this transfer to the ephemeral runner before dispatch. No test accounts, synthetic activities, fixtures, Auth users or Storage objects are created.

This flow does not write to the source QA or Production database, does not create a Supabase Branch, and does not apply application migrations or ACL changes. A successful result would prove that the current QA export can be restored and catalog/count-compared; it would **not** prove exact migration provenance, byte-for-byte equality of every row payload, Auth/Storage restoration, or a reproducible clean-install baseline. The canonical manifest must remain `NOT_READY` until those separate provenance and baseline requirements are completed. A pgTAP failure also leaves QA frozen; it is a test finding, not permission to apply a broad ACL fix.

**Hard gate:** do not dispatch the QA DDL/RLS workflow, create application schema objects, correct default ACLs, or create any fixtures until the owner has a verified encrypted export, a documented successful restore drill, a provenance-backed clean-install baseline, and an automated baseline verifier ahead of the first DDL step.

## References

- [GitHub CLI: gh secret set](https://cli.github.com/manual/gh_secret_set)
- [GitHub CLI: gh workflow run](https://cli.github.com/manual/gh_workflow_run)
- [GitHub Actions: Managing environments](https://docs.github.com/en/actions/how-tos/deploy/configure-and-manage-deployments/manage-environments)
- [GitHub Actions: Deployment protection rules and environment secrets](https://docs.github.com/en/actions/reference/workflows-and-actions/deployments-and-environments)
