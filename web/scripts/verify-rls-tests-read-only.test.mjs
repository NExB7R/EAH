import assert from 'node:assert/strict'
import test from 'node:test'

import {
  getReadOnlyTestInventory,
  scanDuplicatePolicyCatalogPredicates,
  scanSqlForMutations,
} from './verify-rls-tests-read-only.mjs'

test('builds the static SQL scan inventory from the read-only coverage matrix', () => {
  const matrix = `## Selected read-only pgTAP files (28)

1. \`phone-search-privacy.test.sql\`
2. \`system-health-runs-privacy.test.sql\`
3. \`public-table-acl-hardening.test.sql\`
4. \`admin-policy-alignment.test.sql\`
5. \`legacy-ads-rls.test.sql\`
6. \`registered-interaction-auth.test.sql\`
7. \`comment-parent-integrity.test.sql\`
8. \`business-branch-primary.test.sql\`
9. \`business-owner-single-activity.test.sql\`
10. \`function-search-path.test.sql\`
11. \`can-interact-scope.test.sql\`
12. \`atomic-subscription-approval.test.sql\`
13. \`security-definer-rpc-boundaries.test.sql\`
14. \`security-definer-legacy-rpc-lockdown.test.sql\`
15. \`server-only-table-read-grants.test.sql\`
16. \`foreign-key-indexes.test.sql\`
17. \`standing-and-trigger-rpc-permissions.test.sql\`
18. \`public-child-privacy-boundaries.test.sql\`
19. \`public-discovery-rpc-boundaries.test.sql\`
20. \`security-boundary-catalog.test.sql\`
21. \`audit-phone-search-rls-initplan.test.sql\`
22. \`business-owner-trial-trigger-removal.test.sql\`
23. \`business-type-rejection-status.test.sql\`
24. \`home-footer-ad-pricing.test.sql\`
25. \`merchant-order-settings-rls.test.sql\`
26. \`order-request-customer-identity.test.sql\`
27. \`user-badges-rpc-lockdown.test.sql\`
28. \`reputation-policy.test.sql\`

## Excluded legacy tests (7)
`
  assert.deepEqual(getReadOnlyTestInventory(matrix), [
    'phone-search-privacy.test.sql',
    'system-health-runs-privacy.test.sql',
    'public-table-acl-hardening.test.sql',
    'admin-policy-alignment.test.sql',
    'legacy-ads-rls.test.sql',
    'registered-interaction-auth.test.sql',
    'comment-parent-integrity.test.sql',
    'business-branch-primary.test.sql',
    'business-owner-single-activity.test.sql',
    'function-search-path.test.sql',
    'can-interact-scope.test.sql',
    'atomic-subscription-approval.test.sql',
    'security-definer-rpc-boundaries.test.sql',
    'security-definer-legacy-rpc-lockdown.test.sql',
    'server-only-table-read-grants.test.sql',
    'foreign-key-indexes.test.sql',
    'standing-and-trigger-rpc-permissions.test.sql',
    'public-child-privacy-boundaries.test.sql',
    'public-discovery-rpc-boundaries.test.sql',
    'security-boundary-catalog.test.sql',
    'audit-phone-search-rls-initplan.test.sql',
    'business-owner-trial-trigger-removal.test.sql',
    'business-type-rejection-status.test.sql',
    'home-footer-ad-pricing.test.sql',
    'merchant-order-settings-rls.test.sql',
    'order-request-customer-identity.test.sql',
    'user-badges-rpc-lockdown.test.sql',
    'reputation-policy.test.sql',
    'rls-audit.sql',
  ])
  assert.throws(() => getReadOnlyTestInventory('## Excluded legacy tests'), /section is missing/)
  assert.throws(
    () => getReadOnlyTestInventory('## Selected read-only pgTAP files\\n1. \`only-one.test.sql\`'),
    /exactly 28/,
  )
})

test('rejects repeated identical catalog policy predicates that add no independent coverage', () => {
  const sql = `SELECT ok(
    qual ILIKE '%is_public_non_qa_business%'
      AND qual ILIKE '%is_public_non_qa_business%'
  );`
  assert.deepEqual(
    scanDuplicatePolicyCatalogPredicates(sql).map((item) => item.statement),
    ['duplicate qual ILIKE predicate: %is_public_non_qa_business%'],
  )
})

test('accepts independent catalog policy predicates', () => {
  const sql = `SELECT ok(
    qual ILIKE '%approved%'
      AND qual ILIKE '%is_public_non_qa_business%'
      AND with_check ILIKE '%auth.uid%'
      AND with_check ILIKE '%is_anonymous%'
  );`
  assert.deepEqual(scanDuplicatePolicyCatalogPredicates(sql), [])
})

test('rejects mutation statements at the beginning of a file', () => {
  assert.equal(scanSqlForMutations('INSERT INTO public.example(id) VALUES (1);').length, 1)
})

test('rejects a second statement on the same line', () => {
  assert.equal(scanSqlForMutations('SELECT 1; DELETE FROM public.example;').length, 1)
})

test('rejects data-modifying CTEs', () => {
  assert.equal(
    scanSqlForMutations(
      'WITH removed AS (DELETE FROM public.example RETURNING id) SELECT * FROM removed;',
    ).length,
    1,
  )
})

test('rejects schema and permission changes anywhere in the SQL text', () => {
  const sql =
    'SELECT 1; CREATE TABLE public.example(id integer); GRANT SELECT ON public.example TO anon;'
  assert.deepEqual(
    scanSqlForMutations(sql).map((item) => item.statement),
    ['CREATE', 'GRANT'],
  )
})

test('rejects procedural blocks and dynamic execution', () => {
  assert.equal(scanSqlForMutations('DO $$ BEGIN NULL; END $$;').length, 1)
  assert.equal(scanSqlForMutations("EXECUTE 'DELETE FROM public.example';").length, 1)
})

test('rejects SELECT INTO, transaction commits, and row/table locks', () => {
  assert.equal(scanSqlForMutations('SELECT * INTO public.snapshot FROM public.example;').length, 1)
  assert.deepEqual(
    scanSqlForMutations('COMMIT; SELECT * FROM public.example FOR UPDATE;').map(
      (item) => item.statement,
    ),
    ['COMMIT', 'UPDATE'],
  )
  assert.equal(scanSqlForMutations('SELECT * FROM public.example FOR KEY SHARE;').length, 1)
  assert.equal(scanSqlForMutations('LOCK TABLE public.example IN ACCESS EXCLUSIVE MODE;').length, 1)
})

test('rejects sequence and other known side-effect functions', () => {
  assert.equal(scanSqlForMutations("SELECT nextval('public.example_id_seq');").length, 1)
  assert.equal(scanSqlForMutations("SELECT pg_notify('topic', 'payload');").length, 1)
})

test('rejects psql meta-commands', () => {
  const violations = scanSqlForMutations('\\copy public.example TO program')
  assert.ok(violations.some((item) => item.statement === 'psql meta-command'))
})

test('does not treat dollar-like identifier fragments as quote delimiters', () => {
  const sql =
    'SELECT foo$tag$bar FROM public.example; DELETE FROM public.example; SELECT $tag$done$tag$;'
  assert.ok(scanSqlForMutations(sql).some((item) => item.statement === 'DELETE'))
})

test('ignores SQL-looking words in comments, literals, and quoted identifiers', () => {
  const sql = `-- INSERT INTO hidden VALUES (1)
SELECT has_table_privilege('service_role', 'public.example', 'INSERT');
/* nested comment: /* DROP TABLE hidden; */ still a comment */
SELECT "UPDATE" FROM public.catalog;
SELECT $body$ DELETE FROM hidden; $body$;`
  assert.deepEqual(scanSqlForMutations(sql), [])
})

test('preserves newlines and rejects malformed lexical constructs', () => {
  assert.deepEqual(
    scanSqlForMutations('SELECT 1;\n\nDELETE FROM public.example;').map((item) => item.line),
    [3],
  )
  assert.equal(scanSqlForMutations("SELECT 'unterminated").length, 1)
  assert.equal(scanSqlForMutations('SELECT 1; /* unterminated').length, 1)
  assert.equal(scanSqlForMutations('SELECT $tag$unterminated').length, 1)
})
