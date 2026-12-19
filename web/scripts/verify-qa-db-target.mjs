import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const PRODUCTION_PROJECT_REF = 'npmpiivmdksdirrumbmt';
const PROJECT_REF_PATTERN = /^[a-z0-9]{20}$/;

function readConnectionUrl(rawUrl) {
  if (typeof rawUrl !== 'string' || rawUrl.trim() === '') {
    throw new Error('SUPABASE_DB_URL is required.');
  }

  let parsed;
  try {
    parsed = new URL(rawUrl);
  } catch {
    throw new Error('SUPABASE_DB_URL is not a valid PostgreSQL connection URI.');
  }

  if (parsed.protocol !== 'postgres:' && parsed.protocol !== 'postgresql:') {
    throw new Error('SUPABASE_DB_URL must use postgres:// or postgresql://.');
  }

  return parsed;
}

export function extractSupabaseProjectRef(rawUrl) {
  const parsed = readConnectionUrl(rawUrl);
  const hostname = (parsed.hostname ?? '').toLowerCase();

  const directMatch = hostname.match(/^db\.([a-z0-9]{20})\.supabase\.co$/);
  if (directMatch) return directMatch[1];

  if (hostname.endsWith('.pooler.supabase.com')) {
    let username = '';
    try {
      username = decodeURIComponent(parsed.username ?? '');
    } catch {
      throw new Error('The Supabase pooler username is malformed.');
    }

    const poolerMatch = username.match(/\.([a-z0-9]{20})$/);
    if (poolerMatch) return poolerMatch[1];
  }

  throw new Error('The database URI is not a recognized Supabase direct or pooler endpoint.');
}

export function validateQaDatabaseTarget(rawUrl, allowedProjectRef) {
  const allowedRef = typeof allowedProjectRef === 'string'
    ? allowedProjectRef.trim()
    : '';

  if (!PROJECT_REF_PATTERN.test(allowedRef) || allowedRef === PRODUCTION_PROJECT_REF) {
    throw new Error('EAH_QA_ALLOWED_PROJECT_REF must identify the dedicated non-production QA project.');
  }

  const actualRef = extractSupabaseProjectRef(rawUrl);
  if (actualRef !== allowedRef || actualRef === PRODUCTION_PROJECT_REF) {
    throw new Error('The database URI does not match EAH_QA_ALLOWED_PROJECT_REF.');
  }

  return actualRef;
}

const isDirectExecution = process.argv[1]
  && fileURLToPath(import.meta.url) === resolve(process.argv[1]);

if (isDirectExecution) {
  try {
    const projectRef = validateQaDatabaseTarget(
      process.env.SUPABASE_DB_URL,
      process.env.EAH_QA_ALLOWED_PROJECT_REF,
    );
    process.stdout.write(`Isolated QA database target verified for project ${projectRef}.\n`);
  } catch (error) {
    process.stderr.write(`::error::${error instanceof Error ? error.message : 'QA database target validation failed.'}\n`);
    process.exitCode = 1;
  }
}
