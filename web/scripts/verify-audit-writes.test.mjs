import assert from 'node:assert/strict'
import test from 'node:test'
import {
  findDirectAuditWrites,
  findMissingLifecycleCoverage,
  findMissingIntentOrder,
  verifyAuditWriteBoundaries,
} from './verify-audit-writes.mjs'

test('keeps direct audit_logs inserts inside the shared persistence helper', () => {
  assert.deepEqual(findDirectAuditWrites(), [])
})

test('requires lifecycle audit phases for sensitive admin action modules', () => {
  assert.deepEqual(findMissingLifecycleCoverage(), [])
})

test('the centralized audit writer sanitizes metadata and reports persistence failure', () => {
  const result = verifyAuditWriteBoundaries()
  assert.equal(result.ok, true, JSON.stringify(result))
  assert.deepEqual(result.missingContracts, [])
})

test('requires an audit request event before each covered sensitive mutation', () => {
  assert.deepEqual(findMissingIntentOrder(), [])
})
