# EAH — Project Continuity and Successor Plan

**Reviewed:** 21 December 2026  
**Purpose:** make EAH transferable to another responsible maintainer without relying on one person's memory or on access to this chat.

> **Current operating state:** always start with `node scripts/session-start.mjs`, then read `AGENTS.md` and `docs/SESSION_STATE.md`. This document is the long-term ownership, recovery and succession checklist; it is not the live release or hosting status.

This is an engineering continuity checklist, not a legal will, account-transfer instrument or place to store credentials. It deliberately contains no passwords, API keys, recovery codes, private keys, personal phone numbers or connection strings.

## 1. Continuity principles

- The source repository and its documentation must explain how the system works and how to change it safely.
- The owner controls business, financial, legal, provider and public-release decisions. A successor receives documented authority through the account/provider's approved recovery and ownership process.
- No single developer should be the only person who knows how to recover GitHub, domain/DNS, Supabase, hosting, backups or encryption keys.
- Access should be least-privilege, protected by strong MFA, reviewed periodically and removable when a maintainer leaves.
- A successful build is not a recovery test. Recovery is proven only by restoring into an isolated target and verifying the application and data.

## 2. Source-code custody

- [ ] Confirm the repository is owned by an organization or account that can be recovered if the original maintainer becomes unavailable.
- [ ] Name at least one trusted successor maintainer and a second recovery contact outside the primary developer account.
- [ ] Ensure trusted maintainers have their own GitHub accounts, MFA and offline recovery methods. Never share one login.
- [ ] Keep code, migrations, workflow definitions, architecture decisions and release evidence in version control.
- [ ] Configure GitHub branch protection or repository rulesets for `develop`, `main` and `production-release`: require PRs, exact required CI checks, no force-push/deletion, and explicit owner approval for `production-release`. The read-only inventory reported `main` and `develop` unprotected and Rulesets empty on 24 December; `production-release` was created afterward and its protection is also unverified.
- [ ] Preserve Git history. Do not force-push or rewrite history as a routine correction.

## 3. Account and provider custody

Maintain an owner-controlled inventory outside this repository. Record account owner, legal entity/person, recovery method, billing owner, MFA custody, successor access process and support channel for each:

| System | What the successor must be able to recover |
|---|---|
| GitHub | Repository ownership, organization/team access, Actions settings and environment approvals |
| Domain registrar/DNS | Domain ownership, renewal, nameservers, DNS records, registrar lock and recovery email |
| Supabase | Project owner/team access, billing, database access, Auth configuration, Storage and backups |
| Vercel | Team/project ownership, plan eligibility, Git integration, branch routing, environment scopes and usage |
| External providers | Cloud storage, AI, email, push, rate-limit, analytics and CAPTCHA account ownership |
| Financial/operational services | Subscription billing, payment provider, tax/legal obligations, customer support channels |

Do not put the inventory's account IDs, recovery answers, or credential values in Git. Link only to the approved password manager or other private vault by its internal record name.

## 4. Secrets and encryption-key custody

- [ ] Keep production secrets in the hosting/provider secret manager and an owner-controlled password manager.
- [ ] Document the name, purpose, owner, environment scope, rotation process and dependent services for each secret; never document its value.
- [ ] Keep Production Service Role keys out of Preview/Development and out of local QA.
- [ ] Ensure a trusted recovery custodian can access the private age identity required to decrypt the remote backup. Keep a separate offline copy under an approved recovery arrangement.
- [ ] The age public recipient may be stored in the workflow environment; the age private identity must never be committed or uploaded as an artifact.
- [ ] Revoke departing maintainers and rotate affected secrets after a suspected exposure or ownership change.

## 5. Database and file recovery

The currently documented remote backup workflow is not full platform recovery:
- it exports application roles/schema/data;
- it encrypts the export before uploading an Actions artifact;
- Supabase CLI `db dump` excludes the managed `auth` and `storage` schemas, so Auth users/factors and Storage object bytes/bucket configuration are not covered;
- the workflow is manual and the docs do not establish a completed, verified restore drill.

Required future work:
- [ ] Agree backup frequency, retention, encryption-key custodians, RPO and RTO with the owner.
- [ ] Establish a separate backup plan for Auth configuration/users and Storage bucket/object data; verify provider-specific export coverage.
- [ ] Reconcile the split migration history in DATABASE_MIGRATION_LEDGER.md before designing a from-zero or restore procedure.
- [ ] Run a restore drill into an isolated non-production project, not the primary EAH database.
- [ ] Verify login and role resolution, published activities, private contact data, buyer/seller orders, attachments, notifications, audit trail and order counters.
- [ ] Record the restore run ID, backup checksum, migration state, test results, duration and unresolved gaps.
- [ ] Keep at least one backup copy and its decryption identity in separate failure domains. Do not rely on a seven-day GitHub artifact as the only backup.

## 6. Business-rule and privileged-role continuity

- The three current stored roles are super_admin, merchant and customer; a visitor is not a stored role.
- Admin authority, merchant role and exact business ownership are independent facts and must stay independently enforced.
- Current launch checks expect exactly one super_admin. Do not add a second one as an informal recovery shortcut. The owner must approve a documented break-glass/succession procedure and the relevant data/authorization tests before any role-model change.
- A successor must understand the optional owner link for admin-created activities, the one-activity merchant limitation, private contact reveal rules and the separation between account standing, verification, subscription and publication.
- If owner identity or control must transfer, use a reviewed provider/account process and record who approved it. Do not transfer passwords through source control or ad hoc chat.

## 7. Hosting, public release and spending

- Public marketing launch is pending, but Production is already used with real users. Protect existing Production data. Branch model: `develop` = QA integration; `main` = stable Preview only; `production-release` = Vercel Production Branch.
- A successful Vercel Preview is not Production-release authorization.
- Vercel Hobby commercial-use eligibility remains a gate; the pause expiration is not a deployment instruction.
- No paid plan, credit purchase, auto-recharge, domain/DNS change, public deployment, new storage provider or paid QA project without explicit owner approval.
- Keep hosting decision evidence and quota/incident history in HOSTING_POLICY.md and RESOURCE_BUDGET.md.

## 8. Operational knowledge a successor needs

Before taking ownership, a successor should be able to:
- [ ] run the application locally from web/ with the documented Node/package manager;
- [ ] find every public, buyer, merchant, admin and API route using CONTEXT_MAP.md;
- [ ] follow a mutation from UI to Server Action/API, authorization helper, data layer and DB/RLS policy;
- [ ] identify which reads are public, session-aware or Service Role;
- [ ] explain all CI gates and which tests are skipped due to missing QA infrastructure;
- [ ] understand the migration lineage and restore limitations;
- [ ] inspect provider usage and decide whether an operation consumes credits/Deployments/Function CPU;
- [ ] perform a rollback of code without pretending it rolls back database schema/data;
- [ ] locate the current issue register and submit a complete hand-off.

## 9. Regular continuity review

Review at least quarterly and after any ownership/provider/secret change:
- [ ] GitHub and provider ownership/recovery contacts are current.
- [ ] MFA and offline recovery methods work for the trusted custodians.
- [ ] Backup artifact is not the sole copy; encryption identity is available to the approved successor.
- [ ] Last restore drill is recent and documented.
- [ ] Domain/registrar renewal and billing are current.
- [ ] No stale employee/contractor access remains.
- [ ] Runbooks match the code and provider dashboard; old session notes are clearly historical.
- [ ] The next maintainer can complete one routine change and one recovery exercise without relying on the original owner.

## 10. Successor hand-off record

For each actual transfer, record in a private owner-controlled hand-off (not a public issue):
- effective date and approving owner/representative;
- outgoing and incoming maintainer identities;
- repository SHA and outstanding release blockers;
- accounts/providers transferred through official ownership controls;
- backup/restore evidence and decryption-key custody confirmation;
- outstanding incidents, data obligations and spending commitments;
- access revoked/retained and the date it was checked.

The project is not handed over merely because the code repository is accessible. Ownership, data recovery, provider control, secrets custody and operational understanding must all be transferred and verified.
