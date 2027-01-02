# EAH — Branch retention and safe cleanup audit

**Snapshot:** 2 January 2027 (Cairo)  
**Repository:** `NExB7R/EAH`  
**Decision:** No remote branch refs were deleted during this audit.

## Inventory result

- Read-only inventory contained 176 refs before the documentation handoff branch was created. Current total: **177**.
- There were 29 open PRs before duplicate review paths were closed. PRs #170, #190 and #229 were closed as superseded; PR #235 was opened. Current open PR count: **27**.
- `develop`, `main` and `production-release` all report `protected=false`; repository Rulesets is empty.
- No-PR branches are not automatically safe to delete. Many contain commits not reachable from `develop`, including Claude recovery and security/QA work.
- `brand/1230-223345` and lamp/brand refs remain until PR #233 is visually accepted and merged. `netlify-prod-lock` remains as historical hosting evidence.

## Candidate refs already reachable from develop

The previous comparison found these refs with zero unique commits ahead of `develop` and no open PR head at the time of inspection:

- `chore/sync-main-into-develop` (PR #234 merged)
- `docs/closeout-state-20270102`
- `docs/current-launch-status-after-order-upload-fix-2026-12-24`
- `docs/fix-develop-source-checkpoint-2026-12-24`
- `docs/qa-acl-and-launch-state-consolidation`
- `docs/qa-default-acl-runbook-and-release-state` (same reachable checkpoint as preceding QA docs ref in prior inventory)
- `docs/reconcile-launch-state-after-pr136-2026-12-24`
- `docs/state-final-20261231`
- `fix/order-modal-upload-concurrency`
- `security/admin-audit-lifecycle-reviewed-20270101`

These are **candidates, not completed deletions**. Recheck current tip, ancestry and open PRs immediately before deletion. Deleting a branch ref does not delete commits already reachable from `develop`, but removes the easy recovery pointer.

## Explicitly retained

- `netlify-prod-lock`: keep until hosting transition is complete and the owner confirms it is no longer needed for audit/recovery.
- `brand/1230-223345`, `feature/brand-lamp-smoke-identity-2027`, `feature/brand-lamp-motion-preview-2027`: keep until PR #233 is accepted and merged.
- `integration/hero-plus-visual-refresh-20270102`: keep until PR #233 merges or is abandoned.
- `docs/launch-readiness-and-visual-handoff-20270102`: keep until PR #235 is reviewed and merged.
- All open-PR heads, all refs with unique commits, and unreconciled security/QA branches: retain.

## Guarded owner-run deletion script

The connected GitHub actions used in this session do not expose remote branch deletion. This script is prepared for a maintainer with an authenticated GitHub CLI. It only processes the candidates above and rechecks each remote ref, open PR list and ancestry. It skips the currently checked-out local branch.

```bash
cd ~/EAH || exit 1
set -euo pipefail

test -z "$(git status --porcelain)" || {
  echo "STOP: working tree is not clean"
  git status --short
  exit 1
}
command -v gh >/dev/null 2>&1 || {
  echo "STOP: install/authenticate GitHub CLI before using the PR guard"
  exit 1
}
gh auth status >/dev/null 2>&1 || {
  echo "STOP: gh is not authenticated"
  exit 1
}

git fetch origin
test "$(git rev-parse origin/develop)" = "b2aea3cdd6397eb0c95ed867427fd83a9e55ade2" || {
  echo "STOP: develop moved since this audit; refresh comparisons first"
  exit 1
}
current="$(git branch --show-current)"
branches=(
  "chore/sync-main-into-develop"
  "docs/closeout-state-20270102"
  "docs/current-launch-status-after-order-upload-fix-2026-12-24"
  "docs/fix-develop-source-checkpoint-2026-12-24"
  "docs/qa-acl-and-launch-state-consolidation"
  "docs/qa-default-acl-runbook-and-release-state"
  "docs/reconcile-launch-state-after-pr136-2026-12-24"
  "docs/state-final-20261231"
  "fix/order-modal-upload-concurrency"
  "security/admin-audit-lifecycle-reviewed-20270101"
)

printf 'Candidate refs: %s\n' "${#branches[@]}"
printf 'Type DELETE to proceed: '
read -r approval
test "$approval" = "DELETE" || { echo "Cancelled."; exit 1; }

for branch in "${branches[@]}"; do
  if [[ "$branch" == "$current" ]]; then
    echo "SKIP current local branch: $branch"
    continue
  fi
  if ! git fetch origin "refs/heads/$branch:refs/remotes/origin/$branch" 2>/dev/null; then
    echo "SKIP missing/unfetchable remote branch: $branch"
    continue
  fi
  open_prs="$(gh pr list --repo NExB7R/EAH --state open --json headRefName --jq "[.[] | select(.headRefName == \"$branch\")] | length")"
  if [[ "$open_prs" != "0" ]]; then
    echo "SKIP branch with open PR ($open_prs): $branch"
    continue
  fi
  if ! git merge-base --is-ancestor "refs/remotes/origin/$branch" origin/develop; then
    echo "SKIP commits not reachable from develop: $branch"
    continue
  fi
  echo "DELETE remote ref: $branch"
  git push origin --delete "$branch"
done

git fetch origin --prune
echo "Cleanup pass complete; manually review the remaining refs."
```

Never expand the deletion array by wildcard. Do not delete `netlify-prod-lock`, Claude recovery refs, open-PR heads, unique-commit branches or protected release branches.
