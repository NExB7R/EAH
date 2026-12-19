// Disabled by owner policy (2026-12-19).
// The previous implementation could delete Auth users, Storage objects and
// database records. Do not run cleanup or fixture-list operations from this
// entrypoint until the owner approves a read-only inventory and scoped plan.
console.error('[qa-fixtures] Disabled by owner policy: fixture listing/cleanup automation is not authorized.')
process.exitCode = 1
