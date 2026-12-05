import { createClient } from '@supabase/supabase-js'
import { loadEnvConfig } from '@next/env'
import { randomBytes, randomUUID } from 'node:crypto'
import { chmodSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { assertQaProjectTarget, buildFixtureSlug } from './qa-fixture-policy.mjs'
const webDirectory = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const marker = '[EAH QA FIXTURE — ISOLATED NONPRODUCTION DATA]'

function requireQaEnvironment() {
  const supabaseUrl = process.env.EAH_QA_SUPABASE_URL
  const serviceRoleKey = process.env.EAH_QA_SERVICE_ROLE_KEY
  const allowedProjectRef = process.env.EAH_QA_ALLOWED_PROJECT_REF
  const appSupabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  if (!appSupabaseUrl) throw new Error('Set NEXT_PUBLIC_SUPABASE_URL to the same dedicated QA project before seeding.')
  assertQaProjectTarget({ supabaseUrl, allowedProjectRef, appSupabaseUrl })
  if (!serviceRoleKey) throw new Error('Set EAH_QA_SERVICE_ROLE_KEY; generic service keys are not accepted.')
  return { supabaseUrl, serviceRoleKey }
}
async function ensureRegistry(supabase) {
  const checks = await Promise.all([
    supabase.from('eah_qa_fixture_batches').select('id', { count: 'exact', head: true }),
    supabase.from('eah_qa_fixture_records').select('id', { count: 'exact', head: true }),
  ])
  if (checks.some((result) => result.error)) {
    throw new Error('The complete QA fixture registry is missing. Install docs/qa/fixture-registry.sql on the dedicated QA project only.')
  }
}
async function registerBatch(supabase, id, code) {
  const { error } = await supabase.from('eah_qa_fixture_batches').insert({
    id, batch_code: code, status: 'seeding',
    summary: { fixture_version: 1, coverage: ['roles', 'ownerless-admin-draft', 'seller-public-activity', 'seller-order-settings'] },
  })
  if (error) throw new Error('Could not register the QA fixture batch.')
}
function makeRegistrar(supabase, batchId) {
  let sequence = 0
  return async (table, key, recordKey) => {
    const { error } = await supabase.from('eah_qa_fixture_records').insert({
      batch_id: batchId, sequence_no: ++sequence,
      fixture_key: key, table_name: table, record_key: recordKey,
    })
    if (error) throw new Error('Could not register fixture ' + key + '; no further fixture writes are allowed.')
  }
}
async function createAccount(supabase, register, batchCode, definition) {
  const email = 'eah.qa.' + definition.role + '+' + batchCode + '@example.com'
  const password = randomBytes(24).toString('base64url')
  const { data, error } = await supabase.auth.admin.createUser({
    email, password, email_confirm: true,
    user_metadata: {
      full_name: definition.name, display_name: definition.name,
      eah_qa_account: true, eah_qa_role: definition.role, eah_qa_batch_code: batchCode,
    },
  })
  if (error || !data.user) throw new Error('Could not create isolated QA account: ' + definition.role)
  const user = data.user
  try { await register('auth.users', 'account:' + definition.role, { id: user.id }) }
  catch (failure) {
    await supabase.auth.admin.deleteUser(user.id)
    throw failure
  }
  const { data: profile, error: profileReadError } = await supabase.from('profiles')
    .select('id').eq('id', user.id).maybeSingle()
  if (profileReadError) throw new Error('Could not inspect QA profile for ' + definition.role)
  const profileWrite = profile
    ? supabase.from('profiles').update({ display_name: definition.name }).eq('id', user.id)
    : supabase.from('profiles').insert({ id: user.id, display_name: definition.name })
  const { error: profileError } = await profileWrite
  if (profileError) throw new Error('Could not prepare QA profile for ' + definition.role)
  try { await register('profiles', 'profile:' + definition.role, { id: user.id }) }
  catch (failure) {
    await supabase.from('profiles').delete().eq('id', user.id)
    throw failure
  }
  const { error: roleError } = await supabase.from('user_roles')
    .upsert({ user_id: user.id, role: definition.role }, { onConflict: 'user_id' })
  if (roleError) throw new Error('Could not assign QA role ' + definition.role)
  try { await register('user_roles', 'role:' + definition.role, { user_id: user.id }) }
  catch (failure) {
    await supabase.from('user_roles').delete().eq('user_id', user.id)
    throw failure
  }
  return { email, password, role: definition.role, userId: user.id, displayName: definition.name }
}
async function createBusiness(supabase, register, batchCode, item) {
  const slug = buildFixtureSlug(batchCode, item.suffix, item.published)
  const { data, error } = await supabase.from('businesses').insert({
    name: item.name, slug, business_type: 'misc', custom_business_type: 'نشاط اختبار',
    business_type_status: 'approved', source: 'admin',
    description: marker + ' ' + batchCode + ' — ' + item.name,
    owner_profile_id: item.ownerId, is_open: true, is_published: item.published,
  }).select('id').single()
  if (error || !data) throw new Error('Could not create QA activity ' + item.suffix)
  try { await register('businesses', 'business:' + item.suffix, { id: data.id }) }
  catch (failure) {
    await supabase.from('businesses').delete().eq('id', data.id)
    throw failure
  }
  return { id: data.id, slug }
}
async function createOrderSettings(supabase, register, businessId) {
  const { error } = await supabase.from('merchant_order_settings').upsert({
    business_id: businessId, orders_enabled: true, deadline_minutes: 10,
    delivery_eta_minutes: 30, offline_mode: false, offline_until: null,
    auto_accept: false, suspended_until: null, suspension_reason: null,
  }, { onConflict: 'business_id' })
  if (error) throw new Error('Could not prepare merchant order settings.')
  try { await register('merchant_order_settings', 'merchant:order-settings', { business_id: businessId }) }
  catch (failure) {
    await supabase.from('merchant_order_settings').delete().eq('business_id', businessId)
    throw failure
  }
}
async function setBatchStatus(supabase, batchId, status, summary) {
  const { error } = await supabase.from('eah_qa_fixture_batches').update({
    status, summary, updated_at: new Date().toISOString(),
  }).eq('id', batchId)
  if (error) throw new Error('Could not update fixture batch status.')
}
async function main() {
  loadEnvConfig(webDirectory)
  if (process.env.EAH_ALLOW_QA_ACCOUNT_SEED !== 'yes') {
    throw new Error('Seeding is disabled. Set EAH_ALLOW_QA_ACCOUNT_SEED=yes only for an approved isolated QA project.')
  }
  const { supabaseUrl, serviceRoleKey } = requireQaEnvironment()
  const supabase = createClient(supabaseUrl, serviceRoleKey, { auth: { autoRefreshToken: false, persistSession: false } })
  await ensureRegistry(supabase)
  const batchId = randomUUID()
  const batchCode = randomBytes(4).toString('hex')
  await registerBatch(supabase, batchId, batchCode)
  const register = makeRegistrar(supabase, batchId)
  try {
    const accounts = []
    const definitions = [
      { role: 'super_admin', name: 'أدمن اختبار EAH' },
      { role: 'customer', name: 'مشتري اختبار EAH' },
      { role: 'merchant', name: 'بايع اختبار EAH' },
    ]
    for (const definition of definitions) accounts.push(await createAccount(supabase, register, batchCode, definition))
    const seller = accounts.find((account) => account.role === 'merchant')
    if (!accounts.some((account) => account.role === 'super_admin') || !seller) throw new Error('Required QA roles are incomplete.')
    const draft = await createBusiness(supabase, register, batchCode, {
      suffix: 'admin-ownerless-draft', name: 'نشاط أدمن تجريبي — مسودة بلا مالك',
      ownerId: null, published: false,
    })
    const published = await createBusiness(supabase, register, batchCode, {
      suffix: 'seller-published', name: 'نشاط بايع تجريبي — منشور',
      ownerId: seller.userId, published: true,
    })
    await createOrderSettings(supabase, register, published.id)
    const credentialsPath = resolve(webDirectory, '.qa-test-credentials-' + batchCode + '.local.json')
    const credentials = {
      warning: 'Temporary isolated QA credentials. Never commit or use them for real activity.',
      generatedAt: new Date().toISOString(), batchCode, batchId, accounts,
      activities: [draft, published],
    }
    writeFileSync(credentialsPath, JSON.stringify(credentials, null, 2), { encoding: 'utf8', mode: 0o600 })
    chmodSync(credentialsPath, 0o600)
    await setBatchStatus(supabase, batchId, 'ready', {
      fixture_version: 1, account_count: accounts.length, activity_count: 2,
      registered_record_count: 12,
      coverage: ['registered-roles', 'ownerless-admin-draft', 'published-seller-activity', 'merchant-order-settings'],
    })
    console.log('QA fixture batch ' + batchCode + ' is ready on the isolated QA project.')
    console.log('Credentials saved locally with mode 0600: ' + credentialsPath)
    console.log('Preview cleanup: npm run qa:fixtures -- cleanup --batch ' + batchCode)
  } catch (failure) {
    try {
      await setBatchStatus(supabase, batchId, 'cleanup_failed', {
        fixture_version: 1, seeding_failed: true,
        next_step: 'Review and clean batch ' + batchCode + ' after inspecting the isolated QA registry.',
      })
    } catch { /* preserve the original failure; the batch remains visible as seeding */ }
    console.error('QA batch ' + batchCode + ' is partial and must be reviewed/cleaned before another seed run.')
    throw failure
  }
}
main().catch((error) => {
  console.error('[qa-seed] Stopped safely:', error instanceof Error ? error.message : 'Unknown error')
  process.exitCode = 1
})
