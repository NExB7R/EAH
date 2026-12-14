# EAH remote encrypted pre-launch backup — 2026-12-06

## Owner decision

The owner approved preparing a backup path that runs on a GitHub-hosted runner rather than requiring Docker or Supabase CLI on the owner's workstation. This approval is for preparation only. It does not authorize running the export, changing database schema/data, applying migrations, installing the fixture registry, or seeding/cleaning QA fixtures.

## Why this route

- Local Session Pooler DNS resolution succeeded, but TCP to port 5432 timed out.
- Docker is not installed locally; the temporary Supabase CLI v2 binary terminated with `Illegal instruction`.
- Supabase's official backup guidance supports GitHub-hosted runners and specifically recommends the Session Pooler URI because GitHub-hosted runners use IPv4 while direct Supabase connections default to IPv6.
- The repository is public. GitHub Actions artifacts are downloadable by repository readers, so **only an age-encrypted archive may be uploaded**. Plaintext SQL files and the plaintext tar archive must never be uploaded or committed.

## Workflow

File: `.github/workflows/prelaunch-encrypted-backup.yml`

- Manual `workflow_dispatch` only; no push, PR, cron, schedule, or automatic trigger.
- Runs on `main` only, with read-only repository permissions.
- Requires the exact manual input `BACKUP-EAH-PRELAUNCH`.
- Uses the maintained Supabase CLI v2 line on a GitHub-hosted Ubuntu runner, where Docker is available.
- Validates the exact EAH project ref `npmpiivmdksdirrumbmt`, Session Pooler hostname, port 5432, and username `postgres.npmpiivmdksdirrumbmt`.
- Runs the repository's guarded `npm run qa:backup:prelaunch` script. That script creates roles/schema/data dumps and a manifest and validates the project ref and private file permissions.
- Encrypts the archive with age public-key encryption **before** uploading.
- Uploads only the `.age` ciphertext and its SHA-256 checksum as a seven-day Actions artifact.
- Removes plaintext backup files and temporary archives from the ephemeral runner in an `if: always()` cleanup step.
- Does not execute migrations, SQL writes, Registry DDL, Auth/Storage changes, seed, cleanup, or any deployment.

## Required one-time setup by the owner

Create a local age key pair. Keep the private identity only in a secure offline location; never put it in GitHub or share it in chat.

Example on Ubuntu:

```bash
sudo apt-get update
sudo apt-get install -y age
mkdir -p ~/.config/age
chmod 700 ~/.config/age
age-keygen -o ~/.config/age/eah-prelaunch-backup.txt
chmod 600 ~/.config/age/eah-prelaunch-backup.txt
age-keygen -y ~/.config/age/eah-prelaunch-backup.txt
```

The final command prints the public recipient (starts with `age1`). The public recipient is safe to share with the workflow; the private identity file is not.

In GitHub repository Settings:

1. Open **Environments** and create `eah-prelaunch-backup`.
2. Restrict deployment branches to the selected `main` branch.
3. Add these **environment secrets** to that environment:
   - `SUPABASE_DB_URL`: the EAH Session Pooler URI from Supabase Connect (Session pooler, URI, port 5432). Copy it directly from the owner's local secret store; do not paste it into chat or commit it.
   - `EAH_BACKUP_AGE_RECIPIENT`: the public age recipient printed by `age-keygen -y`. This is a public key, not the private identity.
4. Do not add the private age identity to GitHub, GitHub Secrets, repository files, or workflow artifacts.

GitHub Free supports environment secrets for public repositories. Environment secrets are only available to workflow jobs that reference that environment. Keep the environment branch restriction on `main`.

## Running and receiving the artifact

Only after the two environment secrets are configured:

1. Open **Actions → EAH pre-launch encrypted database backup**.
2. Select **Run workflow**, choose `main`, and enter `BACKUP-EAH-PRELAUNCH`.
3. Confirm the run succeeded and download the `eah-prelaunch-encrypted-backup-<run-id>` artifact within seven days.
4. Verify the downloaded ciphertext checksum with `sha256sum -c eah-prelaunch-backup.tar.gz.age.sha256`.
5. Decrypt only on the owner's trusted machine using the private age identity:
   `age -d -i ~/.config/age/eah-prelaunch-backup.txt -o eah-prelaunch-backup.tar.gz eah-prelaunch-backup.tar.gz.age`.
6. Extract into a private directory (directory mode `0700`, files mode `0600`) and retain the verified `manifest.json`. Keep the private key and the decrypted backup separately protected.

**Artifact confidentiality warning:** this repository is public. Anyone with read access can download Actions artifacts. The workflow therefore uploads ciphertext only. Without the owner's private age identity, the downloaded artifact should not reveal the SQL contents. The seven-day artifact is a transfer mechanism, not permanent backup storage; download it promptly and keep the verified decrypted backup in a separate private location. Delete the Actions artifact after safe receipt where supported.

## Backup coverage and limitations

The repository backup script exports application roles, schema, and data. The Supabase CLI dump is not a complete platform recovery: managed Auth and Storage objects/configuration require separate recovery planning. The export is not point-in-time recovery (PITR).

Supabase documents that `supabase db dump` excludes managed schemas, including `auth` and `storage`; therefore the SQL files do not recover Auth users/factors or Storage object bytes/buckets/configuration. See the [Supabase CLI db dump reference](https://supabase.com/docs/reference/cli/supabase-db-dump).

## CLI major-version compatibility

- The workflow pins the **Supabase CLI** to `v2.stable` using `supabase/setup-cli`; do not confuse this with the setup action tag `@v3.2.0`, which is the action version, not the CLI version.
- `web/scripts/backup-prelaunch.mjs` currently invokes `supabase db dump --db-url ...`. Supabase CLI v3 changes database commands to target the local stack by default and deprecates `--db-url` in favor of `--remote=<ref|branch|url>`; the deprecated flag remains supported in v3 but is removed in v4. The v3 migration is a breaking change; the current v2 pin is intentional.
- Do not update `version: v2.stable` to v3/latest as a routine dependency bump. Before upgrading, port the script to explicit v3 target syntax, keep the Session Pooler/Project Ref fail-closed checks, verify exact CLI help/version behavior, test on a dedicated non-production database, and update this runbook and backup tests.
- References: [Supabase CLI v3 breaking-change notice](https://supabase.com/changelog/supabase-cli-v3) and [CLI v3 migration guide](https://supabase.com/docs/guides/local-development/cli/migrating-to-v3).

A successful workflow run is a prerequisite for the guarded pre-launch fixture process, not authorization to mutate the database. Before any later DDL/DML, verify the decrypted manifest and SHA-256 files, review the exact Project Ref, then follow `docs/TEST_ENVIRONMENT.md` and obtain separate approval for the exact migration/registry or fixture operation.

## Current state

- Workflow committed to `main`; it has not been run.
- No environment secrets have been created by the agent.
- No database backup artifact exists yet.
- No database write, migration, RLS change, Registry DDL, Seed/Cleanup, or deployment was performed.
