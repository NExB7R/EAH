import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const scriptDirectory = path.dirname(fileURLToPath(import.meta.url));
const repositoryRoot = path.resolve(scriptDirectory, '../..');
const testDirectory = path.join(repositoryRoot, 'web/supabase/tests');
const workflowPath = path.join(repositoryRoot, '.github/workflows/quality.yml');
const matrixPath = path.join(
  repositoryRoot,
  'docs/operations/RLS_TEST_COVERAGE_MATRIX_2026-12-19.md',
);
const scannerPath = path.join(scriptDirectory, 'verify-rls-tests-read-only.mjs');

function fail(message) {
  process.stderr.write('RLS test coverage guard: ' + message + '\n');
  process.exitCode = 1;
}

function readSection(markdown, heading) {
  const start = markdown.indexOf(heading);
  if (start < 0) throw new Error('Missing coverage matrix section: ' + heading);
  const contentStart = markdown.indexOf('\n', start) + 1;
  const next = markdown.indexOf('\n## ', contentStart);
  return markdown.slice(contentStart, next < 0 ? undefined : next);
}

function extractTestFiles(section) {
  return [...section.matchAll(/`([A-Za-z0-9._-]+\.test\.sql)`/g)]
    .map((match) => match[1]);
}

function assertUnique(name, files) {
  if (new Set(files).size !== files.length) {
    throw new Error(name + ' contains duplicate SQL test filenames.');
  }
}

try {
  const workflow = readFileSync(workflowPath, 'utf8');
  const matrix = readFileSync(matrixPath, 'utf8');
  const scanner = readFileSync(scannerPath, 'utf8');

  const selected = extractTestFiles(
    readSection(matrix, '## Selected read-only pgTAP files'),
  );
  const excluded = extractTestFiles(
    readSection(matrix, '## Excluded legacy tests'),
  );
  const deferred = extractTestFiles(
    readSection(matrix, '## Deferred behavioral RPC test'),
  );

  assertUnique('Selected tests', selected);
  assertUnique('Excluded tests', excluded);
  assertUnique('Deferred tests', deferred);

  const allClassified = [...selected, ...excluded, ...deferred];
  assertUnique('Coverage matrix', allClassified);

  const actual = readdirSync(testDirectory)
    .filter((name) => name.endsWith('.test.sql'))
    .sort();
  const classified = [...allClassified].sort();
  if (JSON.stringify(actual) !== JSON.stringify(classified)) {
    throw new Error(
      'Coverage matrix does not partition the repository SQL tests. ' +
      'Unclassified: ' + actual.filter((name) => !classified.includes(name)).join(', ') +
      '; missing from tree: ' + classified.filter((name) => !actual.includes(name)).join(', '),
    );
  }

  const runLine = workflow.split(/\r?\n/).find((line) => line.includes('run: supabase test db '));
  if (!runLine) throw new Error('The workflow pgTAP command is missing.');
  const command = runLine.slice(runLine.indexOf('run: supabase test db ') + 'run: supabase test db '.length);
  const workflowTests = [...command.matchAll(/supabase\/tests\/([A-Za-z0-9._-]+\.test\.sql)/g)]
    .map((match) => match[1]);
  if (JSON.stringify(workflowTests) !== JSON.stringify(selected)) {
    throw new Error('The workflow pgTAP command does not exactly match the selected read-only matrix.');
  }

  const dispatchInputs = [
    'confirm_qa_schema_changes',
    'confirm_qa_backup_restore',
    'confirm_qa_schema_baseline',
    'confirm_qa_owner_approval',
  ];
  const workflowLines = workflow.split(/\r?\n/);
  for (const input of dispatchInputs) {
    const inputLine = workflowLines.indexOf('      ' + input + ':');
    if (inputLine < 0) {
      throw new Error('The manual QA dispatch acknowledgement is missing: ' + input);
    }
    const inputBlock = workflowLines.slice(inputLine, inputLine + 5).join('\n');
    if (
      !inputBlock.includes('required: true') ||
      !inputBlock.includes('type: boolean') ||
      !inputBlock.includes('default: false')
    ) {
      throw new Error('The manual QA dispatch acknowledgement must be required, boolean, and default false: ' + input);
    }
  }

  const rlsJob = workflow.split('  rls-tests:')[1]?.split('  database-tests-not-configured:')[0] ?? '';
  if (
    !rlsJob.includes("github.event_name == 'workflow_dispatch'") ||
    !rlsJob.includes("github.ref == 'refs/heads/main'") ||
    !rlsJob.includes("github.ref == 'refs/heads/security/business-media-first-upload-guard-20261219'") ||
    rlsJob.includes("github.event_name == 'push'") ||
    !rlsJob.includes('environment:') ||
    !rlsJob.includes('name: eah-qa-ddl')
  ) {
    throw new Error('The RLS DDL job must be manual-only on main or the dedicated security review branch and use the eah-qa-ddl environment.');
  }
  for (const input of dispatchInputs) {
    if (!rlsJob.includes('inputs.' + input + ' == true')) {
      throw new Error('The RLS DDL job is missing its explicit confirmation gate: ' + input);
    }
  }
  if (!rlsJob.includes("vars.EAH_RLS_TESTS_ENABLED == 'true'")) {
    throw new Error('The RLS DDL job is missing its repository-level disabled-by-default gate.');
  }

  const noRunJob = workflow.split('  database-tests-not-configured:')[1] ?? '';
  if (
    !noRunJob.includes("github.event_name == 'push'") ||
    !noRunJob.includes("github.event_name == 'workflow_dispatch'")
  ) {
    throw new Error('The workflow must explicitly record the NOT RUN status for ordinary main pushes and manual runs without all approvals.');
  }

  if (!workflow.includes('psql "$SUPABASE_DB_URL" -v ON_ERROR_STOP=1 -f supabase/tests/rls-audit.sql')) {
    throw new Error('The standalone read-only RLS audit is missing from the workflow.');
  }
  if (!scanner.includes("fileNames.push('rls-audit.sql')")) {
    throw new Error('The read-only mutation scanner does not include rls-audit.sql.');
  }

  for (const file of excluded) {
    const source = readFileSync(path.join(testDirectory, file), 'utf8');
    if (!/^-- LEGACY — DO NOT EXECUTE/m.test(source)) {
      throw new Error('Excluded legacy test is missing its hard-stop header: ' + file);
    }
  }

  for (const file of deferred) {
    const source = readFileSync(path.join(testDirectory, file), 'utf8');
    if (!/^-- DEFERRED — DO NOT EXECUTE/m.test(source)) {
      throw new Error('Deferred behavioral test is missing its hard-stop header: ' + file);
    }
  }

  const catalog = readFileSync(path.join(testDirectory, 'security-boundary-catalog.test.sql'), 'utf8');
  const businessDetail = readFileSync(
    path.join(repositoryRoot, 'web/lib/data/business-detail.ts'),
    'utf8',
  );
  const reviewActions = readFileSync(
    path.join(repositoryRoot, 'web/app/reviews/actions.ts'),
    'utf8',
  );
  const reviewMigration = 'web/supabase/migrations/20261220130000_business_reviews_safe_server_projection.sql';
  const reviewMigrationSource = readFileSync(
    path.join(repositoryRoot, reviewMigration),
    'utf8',
  );
  const userReviewStart = businessDetail.indexOf('export async function getUserReview(');
  const userReviewSource = businessDetail.slice(userReviewStart);
  if (
    userReviewStart < 0 ||
    !userReviewSource.includes('await supabase.auth.getUser()') ||
    !userReviewSource.includes('user.id !== userId') ||
    !userReviewSource.includes('const service = createServiceClient()') ||
    !userReviewSource.includes(".eq('user_id', user.id)")
  ) {
    throw new Error('The review-status lookup must verify the current user and remain server-only.');
  }
  if (
    !reviewActions.includes(".eq('status', 'approved')") ||
    !reviewActions.includes(".is('merchant_reply', null)")
  ) {
    throw new Error('Merchant replies must atomically require an approved, unanswered review.');
  }
  if (
    !reviewMigrationSource.includes('REVOKE ALL PRIVILEGES') ||
    !reviewMigrationSource.includes('REVOKE REFERENCES (') ||
    !reviewMigrationSource.includes('TO authenticated;') ||
    !reviewMigrationSource.includes('moderated_by')
  ) {
    throw new Error('The business-review migration must revoke browser access and preserve only the safe authenticated projection.');
  }
  const adminData = readFileSync(
    path.join(repositoryRoot, 'web/lib/data/admin.ts'),
    'utf8',
  );
  const adminStatsStart = adminData.indexOf('export async function getAdminStats(');
  const adminStatsEnd = adminData.indexOf('export async function getBusinessesByStatus(', adminStatsStart);
  const adminRecentStart = adminData.indexOf('export async function getAdminRecent(');
  const adminRecentEnd = adminData.indexOf('export async function getFeaturedBusinesses(', adminRecentStart);
  const adminStatsSource = adminData.slice(adminStatsStart, adminStatsEnd);
  const adminRecentSource = adminData.slice(adminRecentStart, adminRecentEnd);
  if (
    adminStatsStart < 0 ||
    adminStatsEnd < 0 ||
    adminRecentStart < 0 ||
    adminRecentEnd < 0 ||
    !adminStatsSource.includes('createAdminServiceClient()') ||
    !adminRecentSource.includes('createAdminServiceClient()') ||
    !/adminProfiles\s*\.from\('business_reviews'\)/.test(adminStatsSource) ||
    !/adminProfiles\s*\.from\('business_reviews'\)/.test(adminRecentSource) ||
    /supabase\s*\.from\('business_reviews'\)/.test(adminStatsSource) ||
    /supabase\s*\.from\('business_reviews'\)/.test(adminRecentSource)
  ) {
    throw new Error('Admin review counts must use the requireAdmin-gated service client after browser review-table access is revoked.');
  }

  const moderationActions = readFileSync(
    path.join(repositoryRoot, 'web/app/admin/moderation/actions.ts'),
    'utf8',
  );
  const moderationPage = readFileSync(
    path.join(repositoryRoot, 'web/app/admin/moderation/page.tsx'),
    'utf8',
  );
  const adminUserDetail = readFileSync(
    path.join(repositoryRoot, 'web/lib/data/admin-user-detail.ts'),
    'utf8',
  );
  const reviewDimensions = readFileSync(
    path.join(repositoryRoot, 'web/lib/review-dimensions.ts'),
    'utf8',
  );
  const reviewDimensionTests = readFileSync(
    path.join(repositoryRoot, 'web/lib/review-dimensions.test.ts'),
    'utf8',
  );
  if (
    !moderationPage.includes('createAdminServiceClient()') ||
    !moderationPage.includes('id, user_id, dimensions, comment, status, created_at, flagged_reason') ||
    !moderationPage.includes('averageReviewScore(r.dimensions)') ||
    /taste, value_for_money, speed, experience/.test(moderationPage)
  ) {
    throw new Error('Admin review moderation must use the current dimensions JSONB projection and server-only reader.');
  }
  if (
    !adminUserDetail.includes("adminProfiles\n      .from('business_reviews')") ||
    !adminUserDetail.includes('id, user_id, dimensions, comment, status, created_at') ||
    !adminUserDetail.includes('averageReviewScore(dimensions)')
  ) {
    throw new Error('Admin user detail must read reviewer data with the admin service client and current dimensions schema.');
  }
  if (
    !reviewDimensions.includes('export function averageReviewScore(dimensions: unknown)') ||
    !reviewDimensionTests.includes('review score projection')
  ) {
    throw new Error('The shared JSONB review score projection must remain covered by unit tests.');
  }
  if (
    !businessDetail.includes('The browser role has no direct SELECT on moderation records') ||
    !businessDetail.includes('isQaFixtureBusinessSlug(business.slug)') ||
    !businessDetail.includes(".from('business_reviews')") ||
    !businessDetail.includes('const service = createServiceClient()')
  ) {
    throw new Error('Public review reads must use a server-only, published/non-QA projection.');
  }
  if (
    !reviewActions.includes("privileged.from('business_reviews').insert") ||
    !reviewActions.includes(".from('business_reviews')") ||
    !reviewActions.includes('.eq(\'status\', \'approved\')') ||
    !reviewActions.includes('const privileged = createServiceClient()')
  ) {
    throw new Error('Review submissions and replies must use validated server-side service actions.');
  }
  if (
    !moderationActions.includes("import { createServiceClient } from '@/lib/supabase/service'") ||
    !moderationActions.includes('const admin = createServiceClient()') ||
    (moderationActions.match(/\.in\('status', \['pending', 'flagged'\]\)/g) ?? []).length < 2
  ) {
    throw new Error('Review moderation writes must be restricted to the server-only admin action.');
  }

  if (
    !reviewActions.includes("import { revalidatePath, updateTag } from 'next/cache'") ||
    !reviewActions.includes("updateTag('reviews')") ||
    !reviewActions.includes("updateTag('businesses')") ||
    (moderationActions.match(/updateTag\('reviews'\)/g) ?? []).length < 3 ||
    (moderationActions.match(/updateTag\('businesses'\)/g) ?? []).length < 3
  ) {
    throw new Error('Every public review mutation path must immediately invalidate public reviews and business-detail caches.');
  }
  const rpcBoundary = readFileSync(path.join(testDirectory, 'security-definer-rpc-boundaries.test.sql'), 'utf8');
  if (
    !rpcBoundary.includes('anon and authenticated have no independent column-level chat/message writes') ||
    !rpcBoundary.includes("has_column_privilege('authenticated'") ||
    !/SELECT plan\(56\);/.test(rpcBoundary)
  ) {
    throw new Error('The chat/message RPC boundary suite must assert the absence of browser column-level writes.');
  }
  const requiredMediaAssertions = [
    'business_media_one_published_primary_per_business',
    'browser roles have no table- or column-level write/maintenance grants',
    'public business media reads require publication',
    'business media image sync trigger calls the private SECURITY DEFINER helper',
  ];
  if (!catalog.includes('business parent SELECT is anon-only, published/non-QA, with owner/admin policies preserved')) {
    throw new Error('The business-parent direct-read boundary assertion is missing.');
  }
  for (const requirement of requiredMediaAssertions) {
    if (!catalog.includes(requirement)) {
      throw new Error('The business-media catalog regression assertion is missing: ' + requirement);
    }
  }

  const reviewAssertion =
    'review moderation data is server-only; authenticated merchants have only the safe insights projection';
  if (!workflow.includes(reviewMigration)) {
    throw new Error('The QA migration sequence is missing the server-only business-review access migration.');
  }
  const branchOwnerPolicyMigration =
    'web/supabase/migrations/20261220140000_scope_branch_owner_policy_to_authenticated.sql';
  if (
    !workflow.includes(branchOwnerPolicyMigration) ||
    !catalog.includes('branch owner/admin ALL policy is authenticated-only; public reads use the separate non-QA policy')
  ) {
    throw new Error('Branch owner policy must be authenticated-only and remain present in the guarded QA migration sequence.');
  }
  const branchPolicySource = readFileSync(
    path.join(repositoryRoot, branchOwnerPolicyMigration),
    'utf8',
  );
  if (
    !branchPolicySource.includes('FOR ALL') ||
    !branchPolicySource.includes('TO authenticated') ||
    !branchPolicySource.includes('WITH CHECK')
  ) {
    throw new Error('The branch owner policy migration must preserve owner/admin checks and scope them to authenticated.');
  }
  if (
    !catalog.includes(reviewAssertion) ||
    !/SELECT plan\(88\);/.test(catalog) ||
    !catalog.includes('SELECT * FROM finish();') ||
    !/ROLLBACK;\s*$/.test(catalog)
  ) {
    throw new Error('The 88-assertion catalog suite must enforce the server-only review projection and end in a rollback.');
  }

  process.stdout.write(
    'Verified SQL test inventory: ' + actual.length + ' tests = ' +
    selected.length + ' read-only CI + ' + excluded.length +
    ' blocked legacy + ' + deferred.length + ' deferred behavioral; ' +
    'rls-audit.sql is included in the 27-file mutation scan.\n',
  );
} catch (error) {
  fail(error instanceof Error ? error.message : 'Unknown coverage validation error.');
}
