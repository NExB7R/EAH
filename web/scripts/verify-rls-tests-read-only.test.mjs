import assert from 'node:assert/strict';
import test from 'node:test';

import { scanDuplicatePolicyCatalogPredicates, scanSqlForMutations } from './verify-rls-tests-read-only.mjs';

test('rejects repeated identical catalog policy predicates that add no independent coverage', () => {
  const sql = `SELECT ok(
    qual ILIKE '%is_public_non_qa_business%'
      AND qual ILIKE '%is_public_non_qa_business%'
  );`;
  assert.deepEqual(
    scanDuplicatePolicyCatalogPredicates(sql).map((item) => item.statement),
    ["duplicate qual ILIKE predicate: %is_public_non_qa_business%"],
  );
});

test('accepts independent catalog policy predicates', () => {
  const sql = `SELECT ok(
    qual ILIKE '%approved%'
      AND qual ILIKE '%is_public_non_qa_business%'
      AND with_check ILIKE '%auth.uid%'
      AND with_check ILIKE '%is_anonymous%'
  );`;
  assert.deepEqual(scanDuplicatePolicyCatalogPredicates(sql), []);
});

test('rejects mutation statements at the beginning of a file', () => {
  assert.equal(scanSqlForMutations('INSERT INTO public.example(id) VALUES (1);').length, 1);
});

test('rejects a second statement on the same line', () => {
  assert.equal(scanSqlForMutations('SELECT 1; DELETE FROM public.example;').length, 1);
});

test('rejects data-modifying CTEs', () => {
  assert.equal(
    scanSqlForMutations('WITH removed AS (DELETE FROM public.example RETURNING id) SELECT * FROM removed;').length,
    1,
  );
});

test('rejects schema and permission changes anywhere in the SQL text', () => {
  const sql = 'SELECT 1; CREATE TABLE public.example(id integer); GRANT SELECT ON public.example TO anon;';
  assert.deepEqual(
    scanSqlForMutations(sql).map((item) => item.statement),
    ['CREATE', 'GRANT'],
  );
});

test('rejects procedural blocks and dynamic execution', () => {
  assert.equal(scanSqlForMutations('DO $$ BEGIN NULL; END $$;').length, 1);
  assert.equal(scanSqlForMutations("EXECUTE 'DELETE FROM public.example';").length, 1);
});

test('rejects SELECT INTO, transaction commits, and row/table locks', () => {
  assert.equal(scanSqlForMutations('SELECT * INTO public.snapshot FROM public.example;').length, 1);
  assert.deepEqual(
    scanSqlForMutations('COMMIT; SELECT * FROM public.example FOR UPDATE;').map((item) => item.statement),
    ['COMMIT', 'UPDATE'],
  );
  assert.equal(scanSqlForMutations('SELECT * FROM public.example FOR KEY SHARE;').length, 1);
  assert.equal(scanSqlForMutations('LOCK TABLE public.example IN ACCESS EXCLUSIVE MODE;').length, 1);
});

test('rejects sequence and other known side-effect functions', () => {
  assert.equal(scanSqlForMutations("SELECT nextval('public.example_id_seq');").length, 1);
  assert.equal(scanSqlForMutations('SELECT pg_notify(\'topic\', \'payload\');').length, 1);
});

test('rejects psql meta-commands', () => {
  const violations = scanSqlForMutations('\\copy public.example TO program');
  assert.ok(violations.some((item) => item.statement === 'psql meta-command'));
});

test('does not treat dollar-like identifier fragments as quote delimiters', () => {
  const sql =
    'SELECT foo$tag$bar FROM public.example; DELETE FROM public.example; SELECT $tag$done$tag$;';
  assert.ok(scanSqlForMutations(sql).some((item) => item.statement === 'DELETE'));
});

test('ignores SQL-looking words in comments, literals, and quoted identifiers', () => {
  const sql = `-- INSERT INTO hidden VALUES (1)
SELECT has_table_privilege('service_role', 'public.example', 'INSERT');
/* nested comment: /* DROP TABLE hidden; */ still a comment */
SELECT "UPDATE" FROM public.catalog;
SELECT $body$ DELETE FROM hidden; $body$;`;
  assert.deepEqual(scanSqlForMutations(sql), []);
});

test('preserves newlines and rejects malformed lexical constructs', () => {
  assert.deepEqual(
    scanSqlForMutations('SELECT 1;\n\nDELETE FROM public.example;').map((item) => item.line),
    [3],
  );
  assert.equal(scanSqlForMutations("SELECT 'unterminated").length, 1);
  assert.equal(scanSqlForMutations('SELECT 1; /* unterminated').length, 1);
  assert.equal(scanSqlForMutations('SELECT $tag$unterminated').length, 1);
});
