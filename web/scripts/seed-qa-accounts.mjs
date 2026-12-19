import { createClient } from '@supabase/supabase-js'
import { createRequire } from 'node:module'
import { randomBytes, randomInt, randomUUID } from 'node:crypto'
import { chmodSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  assertQaProjectTarget,
  assertQaFixturesHiddenFromPublic,
  classifyOrderCounterCleanup,
  QA_PUBLIC_CHILD_VISIBILITY_SCOPES,
} from './qa-fixture-policy.mjs'
import { buildQaAuthIdentity, buildQaFixturePlan, getAnonymousBusinessReadGuardReason, getBasicPlanSkipReason, getOwnerLinkSubscriptionGuardReason, getTrialPlanSkipReason, isAtomicSubscriptionRuntimeMarkerReady, matchesExistingSuperAdminIdentity, parseTrialRpcResult, QA_ACCOUNT_DEFINITIONS } from './qa-fixture-plan.mjs'

const require = createRequire(import.meta.url)
const { loadEnvConfig } = require('@next/env')
const webDirectory = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const marker = '[EAH QA FIXTURE — PRELAUNCH DATA — NO REAL ORDERS OR CONTACTS]'

function requireQaEnvironment() {
  const supabaseUrl = process.env.EAH_QA_SUPABASE_URL
  const serviceRoleKey = process.env.EAH_QA_SERVICE_ROLE_KEY
  const allowedProjectRef = process.env.EAH_QA_ALLOWED_PROJECT_REF
  const appSupabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  if (!appSupabaseUrl) throw new Error('Set NEXT_PUBLIC_SUPABASE_URL to the same dedicated non-production QA database before seeding.')
  assertQaProjectTarget({
    supabaseUrl,
    allowedProjectRef,
    appSupabaseUrl,
  })
  if (!serviceRoleKey) throw new Error('Set EAH_QA_SERVICE_ROLE_KEY; generic service keys are not accepted.')
  return { supabaseUrl, serviceRoleKey }
}

async function ensurePublicQaBoundary(serviceClient, supabaseUrl) {
  const publicKey =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  if (!publicKey) {
    throw new Error('Set NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY (or legacy NEXT_PUBLIC_SUPABASE_ANON_KEY) to verify public QA visibility before seeding.')
  }

  const [legacyResult, currentResult] = await Promise.all([
    serviceClient.from('businesses')
      .select('id, name, slug')
      .eq('is_published', true)
      .like('slug', 'qa-test-%')
      .limit(100),
    serviceClient.from('businesses')
      .select('id, name, slug')
      .eq('is_published', true)
      .like('slug', 'eah-qa-test-%')
      .limit(100),
  ])
  if (legacyResult.error || currentResult.error) {
    throw new Error('Could not inspect published QA sentinel businesses before public RLS verification.')
  }
  const candidates = [...(legacyResult.data ?? []), ...(currentResult.data ?? [])]
  if (candidates.length === 0) {
    throw new Error('No published legacy QA sentinel exists; refusing to seed without a known public-boundary probe.')
  }

  const candidateIds = candidates.map((item) => item.id)
  const now = new Date().toISOString()
  const { data: activeOffers, error: offersError } = await serviceClient
    .from('offers')
    .select('id, business_id')
    .in('business_id', candidateIds)
    .eq('is_published', true)
    .or('starts_at.is.null,starts_at.lte.' + now)
    .or('ends_at.is.null,ends_at.gte.' + now)
    .limit(501)
  if (offersError || !Array.isArray(activeOffers) || activeOffers.length > 500) {
    throw new Error('Could not resolve a bounded active QA offer sentinel for child-resource visibility verification.')
  }
  const businessesWithOffers = new Set(activeOffers.map((item) => item.business_id))
  const qaBusiness = candidates.find((item) => businessesWithOffers.has(item.id))
  if (!qaBusiness) {
    throw new Error('No published QA business with a currently public offer exists; refusing to infer child-resource visibility.')
  }
  const probeOfferIds = activeOffers
    .filter((item) => item.business_id === qaBusiness.id)
    .map((item) => item.id)
  if (probeOfferIds.length === 0) {
    throw new Error('The chosen QA probe has no published offer rows.')
  }

  const publicClient = createClient(supabaseUrl, publicKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  })

  const [
    helperResult,
    businessResult,
    searchResult,
    offerResult,
  ] = await Promise.all([
    publicClient.rpc('is_public_non_qa_business', { p_business_id: qaBusiness.id }),
    publicClient.from('businesses')
      .select('id')
      .eq('id', qaBusiness.id)
      .maybeSingle(),
    publicClient.rpc('search_businesses', {
      p_query: qaBusiness.name.slice(0, 120),
      p_type: null,
      p_area: null,
      p_sort: 'relevance',
      p_limit: 100,
      p_offset: 0,
    }),
    publicClient.from('offers')
      .select('id')
      .in('id', probeOfferIds)
      .limit(501),
  ])

  if (helperResult.error) {
    throw new Error('The public parent-visibility helper is missing or unavailable; apply the parent QA boundary migration and rerun pgTAP.')
  }
  const businessReadIssue = getAnonymousBusinessReadGuardReason(businessResult)
  if (businessReadIssue) {
    throw new Error(
      'Anonymous parent-table visibility could not be safely verified (' + businessReadIssue + ').',
    )
  }
  if (searchResult.error || !Array.isArray(searchResult.data)) {
    throw new Error('The public discovery RPC must be hardened before QA fixture seeding.')
  }
  if (offerResult.error || !Array.isArray(offerResult.data)) {
    throw new Error('Could not verify public visibility of QA-linked offers.')
  }

  const visibleChildTables = offerResult.data.length > 0 ? ['offers'] : []
  const verifiedChildTables = ['offers']
  let qaCommentIds = null

  for (const [table, spec] of Object.entries(QA_PUBLIC_CHILD_VISIBILITY_SCOPES)) {
    let relatedIds = null
    if (spec.relation === 'comments') {
      if (qaCommentIds === null) {
        const { data: comments, error: commentsError } = await serviceClient
          .from('business_comments')
          .select('id')
          .eq('business_id', qaBusiness.id)
          .limit(501)
        if (commentsError || !Array.isArray(comments) || comments.length > 500) {
          throw new Error('Could not resolve bounded QA comment IDs for public like visibility verification.')
        }
        qaCommentIds = comments.map((comment) => comment.id)
      }
      relatedIds = qaCommentIds
    }

    verifiedChildTables.push(table)
    if (spec.relation === 'comments' && relatedIds.length === 0) continue

    let publicQuery = publicClient.from(table).select(spec.column)
    if (spec.relation === 'business') {
      publicQuery = publicQuery.eq(spec.column, qaBusiness.id)
    } else if (spec.relation === 'comments') {
      publicQuery = publicQuery.in(spec.column, relatedIds)
    } else {
      throw new Error('Unknown public QA child relation for table: ' + table)
    }

    const { data: exposedRows, error: exposureError } = await publicQuery.limit(1)
    // Postgres 42501 means the anon role has no SELECT privilege on this table.
    // That is a safe denial; every other query error remains a hard stop.
    if (exposureError && exposureError.code !== '42501') {
      throw new Error('Could not verify anonymous visibility for child table: ' + table)
    }
    if (!exposureError && !Array.isArray(exposedRows)) {
      throw new Error('The public child-table query returned an invalid result: ' + table)
    }
    if (!exposureError && exposedRows.length > 0) visibleChildTables.push(table)
  }

  assertQaFixturesHiddenFromPublic({
    businessVisible: businessResult.data !== null,
    parentHelperExposesQa: helperResult.data !== false,
    discoveryExposesQa: searchResult.data.some((row) =>
      row.id === qaBusiness.id ||
      (typeof row.slug === 'string' &&
        (row.slug.toLowerCase().startsWith('qa-test-') ||
          row.slug.toLowerCase().startsWith('eah-qa-test-'))),
    ),
    visibleChildTables,
    verifiedChildTables,
  })

  return {
    probePrefix: qaBusiness.slug.startsWith('eah-qa-test-') ? 'eah-qa-test-' : 'qa-test-',
    verifiedChildTables,
    verifiedPublishedOffers: probeOfferIds.length,
  }
}

async function ensureSeededBatchHiddenFromPublic(serviceClient, supabaseUrl, businesses) {
  if (!Array.isArray(businesses) || businesses.length === 0) {
    throw new Error('The new QA batch has no businesses to verify.')
  }

  const publicKey =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  if (!publicKey) {
    throw new Error('A public publishable/anon key is required for the post-seed visibility check.')
  }

  const publicClient = createClient(supabaseUrl, publicKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  })
  const verifiedChildTables = ['offers', ...Object.keys(QA_PUBLIC_CHILD_VISIBILITY_SCOPES)]
  const reports = []

  for (const business of businesses) {
    const [
      helperResult,
      businessResult,
      searchResult,
      offerResult,
      commentRowsResult,
    ] = await Promise.all([
      publicClient.rpc('is_public_non_qa_business', { p_business_id: business.id }),
      publicClient.from('businesses').select('id').eq('id', business.id).maybeSingle(),
      publicClient.rpc('search_businesses', {
        p_query: business.name.slice(0, 120),
        p_type: null,
        p_area: null,
        p_sort: 'relevance',
        p_limit: 100,
        p_offset: 0,
      }),
      publicClient.from('offers').select('id').eq('business_id', business.id).limit(1),
      serviceClient.from('business_comments').select('id').eq('business_id', business.id).limit(501),
    ])

    if (helperResult.error) {
      throw new Error('The public parent-visibility helper failed for newly seeded business ' + business.key + '.')
    }
    if (businessResult.error) {
      throw new Error('Could not verify the newly seeded business through public REST.')
    }
    if (searchResult.error || !Array.isArray(searchResult.data)) {
      throw new Error('The public discovery RPC failed for newly seeded business ' + business.key + '.')
    }
    if (offerResult.error || !Array.isArray(offerResult.data)) {
      throw new Error('Could not verify public offer visibility for newly seeded business ' + business.key + '.')
    }
    if (commentRowsResult.error || !Array.isArray(commentRowsResult.data) || commentRowsResult.data.length > 500) {
      throw new Error('Could not resolve bounded comment IDs for newly seeded business ' + business.key + '.')
    }

    const visibleChildTables = []
    if (offerResult.data.length > 0) visibleChildTables.push('offers')
    const commentIds = commentRowsResult.data.map((row) => row.id)

    for (const [table, spec] of Object.entries(QA_PUBLIC_CHILD_VISIBILITY_SCOPES)) {
      if (spec.relation === 'comments' && commentIds.length === 0) continue

      let query = publicClient.from(table).select(spec.column)
      if (spec.relation === 'business') {
        query = query.eq(spec.column, business.id)
      } else if (spec.relation === 'comments') {
        query = query.in(spec.column, commentIds)
      } else {
        throw new Error('Unknown public QA child relation for table: ' + table)
      }

      const { data, error } = await query.limit(1)
      // No SELECT privilege is a safe denial; all other errors fail closed.
      if (error && error.code !== '42501') {
        throw new Error('Could not verify public visibility of ' + table + ' for QA business ' + business.key + '.')
      }
      if (!error && (!Array.isArray(data) || data.length > 0)) {
        visibleChildTables.push(table)
      }
    }

    assertQaFixturesHiddenFromPublic({
      businessVisible: businessResult.data !== null,
      parentHelperExposesQa: helperResult.data !== false,
      discoveryExposesQa: searchResult.data.some((row) =>
        row.id === business.id ||
        (typeof row.slug === 'string' &&
          (row.slug.toLowerCase().startsWith('qa-test-') ||
            row.slug.toLowerCase().startsWith('eah-qa-test-'))),
      ),
      visibleChildTables,
      verifiedChildTables,
    })

    reports.push({ key: business.key, checkedChildTables: verifiedChildTables.length })
  }

  return reports
}

async function ensureRegistry(supabase) {
  const checks = await Promise.all([
    supabase.from('eah_qa_fixture_batches').select('id', { count: 'exact', head: true }),
    supabase.from('eah_qa_fixture_records').select('id', { count: 'exact', head: true }),
  ])
  if (checks.some((result) => result.error)) {
    throw new Error('The QA fixture registry is missing. Install docs/qa/fixture-registry.sql only on the dedicated non-production QA project after its private backup and public RLS boundary tests pass.')
  }
}

async function getExistingSuperAdmin(supabase) {
  const phone = process.env.EAH_E2E_ADMIN_PHONE?.trim()
  if (!phone) {
    throw new Error('Set EAH_E2E_ADMIN_PHONE locally to identify the existing admin; no admin account will be created or changed.')
  }
  const identity = buildQaAuthIdentity(phone)
  const { data: roles, error: roleError } = await supabase
    .from('user_roles')
    .select('user_id')
    .eq('role', 'super_admin')
    .limit(2)
  if (roleError) throw new Error('Could not verify the existing platform administrator.')
  if (!Array.isArray(roles) || roles.length !== 1 || typeof roles[0]?.user_id !== 'string') {
    throw new Error('Pre-launch QA requires exactly one existing super_admin; no administrator accounts were created or changed.')
  }

  const adminUserId = roles[0].user_id
  const [{ data: profile, error: profileError }, { data: authResult, error: authError }, phoneLookup] = await Promise.all([
    supabase.from('profiles').select('id, phone, phone_e164').eq('id', adminUserId).maybeSingle(),
    supabase.auth.admin.getUserById(adminUserId),
    supabase.rpc('is_phone_registered', { p_phone_e164: identity.phoneE164 }),
  ])
  const matches = matchesExistingSuperAdminIdentity({
    profilePhone: profile?.phone,
    profilePhoneE164: profile?.phone_e164,
    authEmail: authResult?.user?.email,
    expectedIdentity: identity,
    phoneRegistered: phoneLookup.data === true,
  })
  if (
    profileError || !profile || authError || authResult?.user?.id !== adminUserId ||
    phoneLookup.error || !matches
  ) {
    throw new Error('The locally supplied admin phone does not match the single existing super_admin; seeding was stopped.')
  }
  return adminUserId
}

async function registerBatch(supabase, id, code) {
  const { error } = await supabase.from('eah_qa_fixture_batches').insert({
    id,
    batch_code: code,
    status: 'seeding',
    summary: {
      fixture_version: 4,
      coverage: ['three-roles', 'two-merchants', 'ownerless-draft', 'ownerless-public', 'branches', 'order-availability', 'offer-states', 'comment-thread'],
    },
  })
  if (error) throw new Error('Could not register the QA fixture batch.')
}

function makeRegistrar(supabase, batchId) {
  let sequence = 0
  const add = async (table, key, recordKey) => {
    const nextSequence = sequence + 1
    const { error } = await supabase.from('eah_qa_fixture_records').insert({
      batch_id: batchId,
      sequence_no: nextSequence,
      fixture_key: key,
      table_name: table,
      record_key: recordKey,
    })
    if (error) throw new Error('Could not register fixture ' + key + '; no further fixture writes are allowed.')
    sequence = nextSequence
  }
  return { add, get count() { return sequence } }
}

async function createUniqueQaAuthIdentity(supabase) {
  const prefixes = ['010', '011', '012', '015']
  for (let attempt = 0; attempt < 20; attempt += 1) {
    const prefix = prefixes[randomInt(0, prefixes.length)]
    const phone = prefix + randomInt(0, 100_000_000).toString().padStart(8, '0')
    const identity = buildQaAuthIdentity(phone)
    const { data: isRegistered, error } = await supabase.rpc('is_phone_registered', {
      p_phone_e164: identity.phoneE164,
    })
    if (error) throw new Error('Could not verify a unique synthetic QA login phone on the approved pre-launch target.')
    if (typeof isRegistered !== 'boolean') {
      throw new Error('The QA phone-registration check returned an unexpected result.')
    }
    if (!isRegistered) return identity
  }
  throw new Error('Could not reserve an unused synthetic QA login phone after 20 attempts.')
}

async function createAccount(supabase, registry, batchCode, definition) {
  const identity = await createUniqueQaAuthIdentity(supabase)
  const { email, phone, phoneE164 } = identity
  const password = randomBytes(24).toString('base64url')
  const { data, error } = await supabase.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: {
      full_name: definition.name,
      display_name: definition.name,
      phone_e164: phoneE164,
      eah_qa_account: true,
      eah_qa_role: definition.role,
      eah_qa_batch_code: batchCode,
    },
  })
  if (error || !data.user) throw new Error('Could not create isolated QA account: ' + definition.key)
  const user = data.user

  try {
    await registry.add('auth.users', 'account:' + definition.key, { id: user.id })
  } catch (failure) {
    await supabase.auth.admin.deleteUser(user.id)
    throw failure
  }

  const { data: profile, error: profileReadError } = await supabase.from('profiles')
    .select('id').eq('id', user.id).maybeSingle()
  if (profileReadError) throw new Error('Could not inspect QA profile for ' + definition.key)
  const profileFields = {
    display_name: definition.name,
    phone: phoneE164,
    phone_e164: phoneE164,
  }
  const profileWrite = profile
    ? supabase.from('profiles').update(profileFields).eq('id', user.id)
    : supabase.from('profiles').insert({ id: user.id, ...profileFields })
  const { error: profileError } = await profileWrite
  if (profileError) throw new Error('Could not prepare QA profile for ' + definition.key)
  try {
    await registry.add('profiles', 'profile:' + definition.key, { id: user.id })
  } catch (failure) {
    await supabase.from('profiles').delete().eq('id', user.id)
    throw failure
  }

  // handle_new_user() fires welcome_new_user() on the database side.
  // Track those rows so fixture cleanup reverses the trigger effect too.
  const { data: welcomeNotifications, error: welcomeError } = await supabase
    .from('notifications')
    .select('id')
    .eq('user_id', user.id)
    .eq('notification_type', 'welcome')
  if (welcomeError) throw new Error('Could not inspect the QA welcome notification for ' + definition.key)
  for (const notification of welcomeNotifications ?? []) {
    await registry.add('notifications', 'trigger-welcome:' + definition.key, { id: notification.id })
  }

  const { error: roleError } = await supabase.from('user_roles')
    .upsert({ user_id: user.id, role: definition.role }, { onConflict: 'user_id' })
  if (roleError) throw new Error('Could not assign QA role ' + definition.key)
  try {
    await registry.add('user_roles', 'role:' + definition.key, { user_id: user.id })
  } catch (failure) {
    await supabase.from('user_roles').delete().eq('user_id', user.id)
    throw failure
  }

  return {
    key: definition.key,
    email,
    phone,
    phoneE164,
    password,
    role: definition.role,
    userId: user.id,
    displayName: definition.name,
  }
}

async function createBusiness(supabase, registry, batchCode, item) {
  const { data, error } = await supabase.from('businesses').insert({
    name: item.name,
    slug: item.slug,
    business_type: item.businessType,
    custom_business_type: item.businessType === 'misc' ? 'نشاط اختبار' : null,
    business_type_status: 'approved',
    source: 'admin',
    description: marker + ' ' + batchCode + ' — ' + item.name,
    important_notice: 'نشاط اختباري — لا تتعامل ولا تطلب خدمة حقيقية.',
    notice_severity: 'warning',
    owner_profile_id: item.ownerId,
    is_open: item.isOpen,
    is_published: item.published,
    accepts_orders: item.acceptsOrders,
    accepts_whatsapp_orders: false,
  }).select('id').single()
  if (error || !data) throw new Error('Could not create QA activity ' + item.key)
  try {
    await registry.add('businesses', 'business:' + item.key, { id: data.id })
    // grant_trial_on_owner() may create a subscription as an INSERT side effect.
    // A fresh fixture business cannot already have subscriptions, so these rows belong to this fixture.
    const { data: triggeredSubscriptions, error: triggerError } = await supabase
      .from('business_subscriptions')
      .select('id')
      .eq('business_id', data.id)
    if (triggerError) throw new Error('Could not inspect owner-triggered subscription fixtures.')
    for (const subscription of triggeredSubscriptions ?? []) {
      await registry.add('business_subscriptions', 'trigger-subscription:' + item.key + ':' + subscription.id, { id: subscription.id })
    }
    const ownerLinkSubscriptionIssue = getOwnerLinkSubscriptionGuardReason(triggeredSubscriptions)
    if (ownerLinkSubscriptionIssue) {
      throw new Error(
        'Owner-link trial trigger is still active. This QA business cannot be used until the approved atomic subscription migration retires it.',
      )
    }
  } catch (failure) {
    const { error: subscriptionCleanupError } = await supabase
      .from('business_subscriptions')
      .delete()
      .eq('business_id', data.id)
    const { error: businessCleanupError } = await supabase
      .from('businesses')
      .delete()
      .eq('id', data.id)
    if (subscriptionCleanupError || businessCleanupError) {
      throw new Error(
        'Owner-link trial guard stopped the QA activity, but rollback was incomplete. Keep the batch for manual cleanup review.',
      )
    }
    throw failure
  }
  return { id: data.id, key: item.key, slug: item.slug, name: item.name }
}

async function createBranch(supabase, registry, businessId, item) {
  const { data, error } = await supabase.from('business_branches').insert({
    business_id: businessId,
    name: item.name,
    area: item.area,
    address_text: item.addressText,
    phone: item.phone,
    whatsapp: item.whatsapp,
    is_primary: item.isPrimary,
    is_active: item.isActive,
    sort_order: item.sortOrder,
    working_hours: item.workingHours,
  }).select('id').single()
  if (error || !data) throw new Error('Could not create QA branch ' + item.key)
  try {
    await registry.add('business_branches', item.key, { id: data.id })
  } catch (failure) {
    await supabase.from('business_branches').delete().eq('id', data.id)
    throw failure
  }
  return { id: data.id, businessKey: item.businessKey, key: item.key }
}

async function createBusinessLocation(supabase, registry, businessId, item) {
  const { data, error } = await supabase.from('business_locations').insert({
    business_id: businessId,
    address_text: item.addressText,
    latitude: item.latitude,
    longitude: item.longitude,
    is_primary: item.isPrimary,
  }).select('id').single()
  if (error || !data) throw new Error('Could not create QA location ' + item.key)
  try {
    await registry.add('business_locations', item.key, { id: data.id })
  } catch (failure) {
    await supabase.from('business_locations').delete().eq('id', data.id)
    throw failure
  }
  return { id: data.id, key: item.key, businessId, latitude: item.latitude, longitude: item.longitude }
}

async function createOrderSettings(supabase, registry, businessId, item) {
  const { error } = await supabase.from('merchant_order_settings').insert({
    business_id: businessId,
    orders_enabled: item.enabled,
    deadline_minutes: item.deadlineMinutes,
    delivery_eta_minutes: item.deliveryEtaMinutes,
    offline_mode: item.offlineMode,
    offline_until: null,
    auto_accept: item.autoAccept,
    suspended_until: null,
    suspension_reason: null,
  })
  if (error) throw new Error('Could not prepare QA order settings ' + item.key)
  try {
    await registry.add('merchant_order_settings', item.key, { business_id: businessId })
  } catch (failure) {
    await supabase.from('merchant_order_settings').delete().eq('business_id', businessId)
    throw failure
  }
}

function dateOffset(days) {
  return new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString()
}

async function createBusinessContact(supabase, registry, businessId, item) {
  const { data, error } = await supabase.from('business_contact_methods').insert({
    business_id: businessId,
    method_type: item.methodType,
    value: item.value,
    label: item.label,
    is_primary: item.isPrimary,
    is_public: item.isPublic,
    sort_order: item.sortOrder,
  }).select('id').single()
  if (error || !data) throw new Error('Could not create QA contact method ' + item.key)
  try {
    await registry.add('business_contact_methods', item.key, { id: data.id })
  } catch (failure) {
    await supabase.from('business_contact_methods').delete().eq('id', data.id)
    throw failure
  }
  return { id: data.id, key: item.key, businessId, methodType: item.methodType, isPublic: item.isPublic }
}

async function createBusinessMedia(supabase, registry, businessId, item) {
  const { data, error } = await supabase.from('business_media').insert({
    business_id: businessId,
    media_type: item.mediaType,
    storage_path: item.storagePath,
    alt_text: item.altText,
    sort_order: item.sortOrder,
    is_published: true,
  }).select('id').single()
  if (error || !data) throw new Error('Could not create QA media ' + item.key)
  try {
    await registry.add('business_media', item.key, { id: data.id })
  } catch (failure) {
    await supabase.from('business_media').delete().eq('id', data.id)
    throw failure
  }
  return { id: data.id, key: item.key, businessId, mediaType: item.mediaType, storagePath: item.storagePath }
}

async function createOffer(supabase, registry, businessId, item) {
  const { data, error } = await supabase.from('offers').insert({
    business_id: businessId,
    title: item.title,
    description: item.description,
    price: item.price,
    image_url: null,
    teaser_image_url: null,
    starts_at: dateOffset(item.startOffsetDays),
    ends_at: dateOffset(item.endOffsetDays),
    is_published: item.published,
  }).select('id').single()
  if (error || !data) throw new Error('Could not create QA offer ' + item.key)
  try {
    await registry.add('offers', item.key, { id: data.id })
  } catch (failure) {
    await supabase.from('offers').delete().eq('id', data.id)
    throw failure
  }
  return { id: data.id, key: item.key, businessId }
}

async function createComment(supabase, registry, businessId, userId, parentId, item) {
  const { data, error } = await supabase.from('business_comments').insert({
    business_id: businessId,
    user_id: userId,
    parent_id: parentId,
    content: item.content,
    status: 'approved',
    image_urls: [],
  }).select('id').single()
  if (error || !data) throw new Error('Could not create QA comment ' + item.key)
  try {
    await registry.add('business_comments', item.key, { id: data.id })
  } catch (failure) {
    await supabase.from('business_comments').delete().eq('id', data.id)
    throw failure
  }
  return { id: data.id, key: item.key, businessId, parentId }
}

async function createCommentThreadFollow(supabase, registry, businessId, rootCommentId, userId, item) {
  const { data, error } = await supabase.from('comment_thread_follows').insert({
    user_id: userId,
    root_comment_id: rootCommentId,
    business_id: businessId,
  }).select('id').single()
  if (error || !data) throw new Error('Could not create QA thread follow ' + item.key)
  try {
    await registry.add('comment_thread_follows', item.key, { id: data.id })
  } catch (failure) {
    await supabase.from('comment_thread_follows').delete().eq('id', data.id)
    throw failure
  }
}

async function createCommentLike(supabase, registry, commentId, userId, item) {
  const { error } = await supabase.from('comment_likes').insert({
    comment_id: commentId,
    user_id: userId,
  })
  if (error) throw new Error('Could not create QA comment like ' + item.key)
  try {
    await registry.add('comment_likes', item.key, {
      comment_id: commentId,
      user_id: userId,
    })
  } catch (failure) {
    await supabase.from('comment_likes').delete()
      .eq('comment_id', commentId).eq('user_id', userId)
    throw failure
  }
}

async function createBusinessActivity(supabase, registry, businessId, userId, batchCode, item) {
  const { data, error } = await supabase.from('business_activities').insert({
    business_id: businessId,
    user_id: userId,
    activity_type: item.activityType,
    metadata: { eah_qa_fixture: true, batch_code: batchCode, fixture_key: item.key },
  }).select('id').single()
  if (error || !data) throw new Error('Could not create QA business activity ' + item.key)
  try {
    await registry.add('business_activities', item.key, { id: data.id })
  } catch (failure) {
    await supabase.from('business_activities').delete().eq('id', data.id)
    throw failure
  }
  return { id: data.id, key: item.key, businessId, userId, activityType: item.activityType }
}

async function createAnnouncement(supabase, registry, adminUserId, item) {
  const { data, error } = await supabase.from('announcements').insert({
    title: item.title,
    body: item.body,
    theme: item.theme,
    is_active: item.isActive,
    dismissible: item.dismissible,
    link_url: item.linkUrl,
    link_label: item.linkLabel,
    starts_at: dateOffset(item.startOffsetDays),
    ends_at: dateOffset(item.endOffsetDays),
    created_by: adminUserId,
  }).select('id').single()
  if (error || !data) throw new Error('Could not create QA announcement ' + item.key)
  try {
    await registry.add('announcements', item.key, { id: data.id })
  } catch (failure) {
    await supabase.from('announcements').delete().eq('id', data.id)
    throw failure
  }
  return { id: data.id, key: item.key, isActive: item.isActive, startsAtOffsetDays: item.startOffsetDays }
}

async function createNotificationRecord(supabase, registry, userId, item) {
  const { data, error } = await supabase.from('notifications').insert({
    user_id: userId,
    notification_type: item.type,
    title: item.title,
    body: item.body,
    deep_link: item.deepLink,
    read_at: item.readAt,
  }).select('id').single()
  if (error || !data) throw new Error('Could not create QA notification ' + item.key)
  try {
    await registry.add('notifications', item.key, { id: data.id })
  } catch (failure) {
    await supabase.from('notifications').delete().eq('id', data.id)
    throw failure
  }
  return { id: data.id, key: item.key, userId, type: item.type, readAt: item.readAt }
}

async function createOptionalBasicSubscriptions(supabase, registry, businesses) {
  const { data: plan, error } = await supabase.from('subscription_plans')
    .select('id, code, is_active, price_egp, duration_days')
    .eq('code', 'basic')
    .maybeSingle()
  if (error) return { status: 'skipped', reason: 'basic_plan_lookup_failed', subscriptions: [] }

  const skipReason = getBasicPlanSkipReason(plan)
  if (skipReason) return { status: 'skipped', reason: skipReason, subscriptions: [] }

  const subscriptions = []
  for (const item of businesses) {
    // Owner linking must leave the activity without any subscription. Never
    // cancel or replace a legacy auto-trial; fail closed and preserve it for review.
    const { data: existingSubscriptions, error: subscriptionCheckError } = await supabase
      .from('business_subscriptions')
      .select('id, status')
      .eq('business_id', item.businessId)
    if (subscriptionCheckError) {
      throw new Error('Could not verify that owner linking left the QA activity unsubscribed for ' + item.key)
    }
    const existingSubscriptionIssue = getOwnerLinkSubscriptionGuardReason(existingSubscriptions)
    if (existingSubscriptionIssue) {
      throw new Error('Unexpected subscription exists before Basic setup for ' + item.key + '; no rows were changed.')
    }

    const startsAt = new Date()
    const { data, error: insertError } = await supabase.from('business_subscriptions').insert({
      business_id: item.businessId,
      plan_id: plan.id,
      status: 'active',
      is_trial: false,
      starts_at: startsAt.toISOString(),
      expires_at: null,
    }).select('id').single()
    if (insertError || !data) throw new Error('Could not create free basic subscription for ' + item.key)
    try {
      await registry.add('business_subscriptions', 'subscription-basic:' + item.key, { id: data.id })
    } catch (failure) {
      await supabase.from('business_subscriptions').delete().eq('id', data.id)
      throw failure
    }
    subscriptions.push({
      id: data.id,
      key: item.key,
      businessId: item.businessId,
      status: 'active',
      planCode: plan.code,
      expiresAt: null,
    })
  }

  return { status: 'created', reason: null, subscriptions }
}

async function rollbackTrialFixture(supabase, businessId, subscriptionId, auditId, adminUserId) {
  const auditDelete = auditId
    ? await supabase.from('audit_logs').delete().eq('id', auditId)
    : await supabase.from('audit_logs').delete()
        .eq('actor_user_id', adminUserId)
        .eq('action', 'trial.start')
        .eq('entity_type', 'business_subscription')
        .eq('entity_id', subscriptionId)
  const subscriptionDelete = await supabase.from('business_subscriptions')
    .delete().eq('id', subscriptionId)
  const businessReset = await supabase.from('businesses')
    .update({ trial_used: false }).eq('id', businessId)
  if (auditDelete.error || subscriptionDelete.error || businessReset.error) {
    throw new Error('Trial fixture rollback was incomplete; keep the batch cleanup_failed for manual review.')
  }
}

async function createOptionalTrialSubscription(supabase, registry, businessId, adminUserId) {
  const { data: runtime, error: runtimeError } = await supabase
    .from('app_settings')
    .select('value')
    .eq('key', 'subscription_trial_runtime')
    .maybeSingle()
  if (runtimeError || !isAtomicSubscriptionRuntimeMarkerReady(runtime?.value)) {
    return { status: 'skipped', reason: 'atomic_trial_runtime_not_ready' }
  }

  const { data: plan, error: planError } = await supabase.from('subscription_plans')
    .select('id, code, is_active, price_egp, trial_days, features')
    .eq('code', 'featured_monthly')
    .maybeSingle()
  if (planError) return { status: 'skipped', reason: 'plan_lookup_failed' }

  const skipReason = getTrialPlanSkipReason(plan)
  if (skipReason) return { status: 'skipped', reason: skipReason }

  const { data, error } = await supabase.rpc('start_business_trial', {
    p_business_id: businessId,
    p_days: plan.trial_days,
    p_actor_user_id: adminUserId,
  })
  if (error) return { status: 'skipped', reason: 'trial_rpc_unavailable_or_rejected' }

  const trial = parseTrialRpcResult(data)
  if (!trial.ok) return { status: 'skipped', reason: trial.reason }

  const { data: audit, error: auditLookupError } = await supabase.from('audit_logs')
    .select('id')
    .eq('actor_user_id', adminUserId)
    .eq('action', 'trial.start')
    .eq('entity_type', 'business_subscription')
    .eq('entity_id', trial.subscriptionId)
    .maybeSingle()

  if (auditLookupError || !audit?.id) {
    await rollbackTrialFixture(supabase, businessId, trial.subscriptionId, null, adminUserId)
    throw new Error('The successful trial RPC did not expose its required audit record.')
  }

  try {
    await registry.add('audit_logs', 'audit-trial-start', { id: audit.id })
    await registry.add('business_subscriptions', 'subscription-trial-featured', { id: trial.subscriptionId })
  } catch (failure) {
    await rollbackTrialFixture(supabase, businessId, trial.subscriptionId, audit.id, adminUserId)
    throw failure
  }

  return {
    status: 'created',
    reason: null,
    subscriptionId: trial.subscriptionId,
    auditId: audit.id,
    planCode: plan.code,
    hasOffersGallery: plan.features.includes('offers_gallery'),
    expiresAt: trial.expiresAt,
    days: trial.days ?? plan.trial_days,
  }
}

async function retainMonotonicOrderCounter(supabase, recordKey) {
  const { data: current, error } = await supabase
    .from('order_counters')
    .select('year_month, last_seq')
    .eq('year_month', recordKey.year_month)
    .maybeSingle()
  if (error) throw new Error('Could not inspect the monthly order counter.')
  const decision = classifyOrderCounterCleanup(current, recordKey)
  if (decision.action === 'missing' || decision.action === 'retain') return decision
  throw new Error('Unexpected order counter cleanup decision; manual review is required.')
}

async function createOrderRequest(supabase, registry, businessId, customerId, item) {
  const { data: existingStats, error: existingStatsError } = await supabase
    .from('customer_order_stats')
    .select('profile_id')
    .eq('profile_id', customerId)
    .maybeSingle()
  if (existingStatsError) throw new Error('Could not inspect QA customer order statistics.')
  if (existingStats) throw new Error('Fresh QA customer already has order statistics; refusing to overwrite them.')

  const { data: counterSnapshot, error: counterReadError } = await supabase
    .from('order_counters')
    .select('year_month, last_seq, updated_at')
  if (counterReadError) throw new Error('Could not snapshot monthly order counters before the QA order.')

  const previousCounters = new Map(
    (counterSnapshot ?? []).map((row) => [row.year_month, { last_seq: row.last_seq, updated_at: row.updated_at }]),
  )

  const now = Date.now()
  const { data, error } = await supabase.from('order_requests').insert({
    business_id: businessId,
    customer_profile_id: customerId,
    order_code: item.orderCode,
    status: 'sent',
    items: item.items,
    notes: item.notes,
    customer_name: item.customerName,
    customer_phone: item.customerPhone,
    customer_area: item.customerArea,
    customer_address: item.customerAddress,
    delivery_address: item.customerAddress,
    secondary_phone: null,
    payment_method: item.paymentMethod,
    attachments: [],
    deadline_at: new Date(now + item.deadlineMinutes * 60 * 1000).toISOString(),
    expected_delivery_at: new Date(now + item.expectedDeliveryMinutes * 60 * 1000).toISOString(),
  }).select('id, monthly_seq, order_code_v2').single()
  if (error || !data) throw new Error('Could not create QA order ' + item.key)

  const orderCodeV2 = typeof data.order_code_v2 === 'string' ? data.order_code_v2 : ''
  const codeParts = orderCodeV2.split('-')
  const yearMonth = codeParts[1]
  if (
    !/^EAH-\d{4}-\d{4}$/.test(orderCodeV2) ||
    !/^\d{4}$/.test(yearMonth || '') ||
    !Number.isInteger(data.monthly_seq) ||
    data.monthly_seq < 1
  ) {
    await supabase.from('customer_order_stats').delete().eq('profile_id', customerId)
    await supabase.from('order_requests').delete().eq('id', data.id)
    const candidateMonth = /^\d{4}$/.test(yearMonth || '') ? yearMonth : null
    const candidateSequence = Number(data.monthly_seq)
    if (candidateMonth && Number.isInteger(candidateSequence) && candidateSequence > 0) {
      try {
        await retainMonotonicOrderCounter(supabase, {
          year_month: candidateMonth,
          expected_last_seq: candidateSequence,
          previous_state: JSON.stringify(previousCounters.get(candidateMonth) ?? null),
        })
      } catch {
        console.error('The invalid QA order response left a monthly sequence consumed; inspect the partial batch before retrying.')
      }
    } else {
      console.error('The invalid QA order response did not expose enough counter metadata for safe counter verification; the monthly sequence must remain consumed.')
    }
    throw new Error('The QA order trigger returned an invalid monthly order sequence.')
  }

  const previousState = previousCounters.get(yearMonth) ?? null
  const orderCounterRecordKey = {
    year_month: yearMonth,
    expected_last_seq: data.monthly_seq,
    previous_state: JSON.stringify(previousState),
  }

  try {
    await registry.add('order_requests', item.key, { id: data.id })
    // assign_order_code_v2() increments the global monthly order_counters row.
    // Register the exact sequence and pre-insert snapshot so cleanup can restore it
    // only when no concurrent real order has advanced the counter.
    await registry.add('order_counters', 'order-counter:' + item.key, orderCounterRecordKey)
    await registry.add('customer_order_stats', 'customer-order-stats:' + item.key, { profile_id: customerId })
  } catch (failure) {
    await supabase.from('customer_order_stats').delete().eq('profile_id', customerId)
    await supabase.from('order_requests').delete().eq('id', data.id)
    try {
      const rollback = await retainMonotonicOrderCounter(supabase, orderCounterRecordKey)
      if (rollback.action === 'retain') {
        console.error('The QA monthly sequence remains consumed by design; never decrement the shared order counter or reuse this number.')
      }
    } catch {
      console.error('The QA order counter could not be verified; keep the partial batch registered for manual review.')
    }
    throw failure
  }

  const { data: stats, error: statsError } = await supabase.from('customer_order_stats')
    .select('profile_id').eq('profile_id', customerId).maybeSingle()
  if (statsError || !stats) throw new Error('The order insert did not create the expected customer_order_stats row.')

  return {
    id: data.id,
    key: item.key,
    orderCode: item.orderCode,
    monthlyOrderCode: orderCodeV2,
    customerId,
    businessId,
    status: 'sent',
  }
}

async function createOrderReaction(supabase, registry, order, customerId) {
  const { data, error } = await supabase.from('order_reactions').insert({
    order_id: order.id,
    actor_type: 'customer',
    actor_id: customerId,
    action: 'created',
    metadata: { order_code: order.orderCode, fixture: true },
  }).select('id').single()
  if (error || !data) throw new Error('Could not create the QA order audit reaction.')
  try {
    await registry.add('order_reactions', 'order-reaction:' + order.key, { id: data.id })
  } catch (failure) {
    await supabase.from('order_reactions').delete().eq('id', data.id)
    throw failure
  }
}

async function setBatchStatus(supabase, batchId, status, summary) {
  const { error } = await supabase.from('eah_qa_fixture_batches').update({
    status,
    summary,
    updated_at: new Date().toISOString(),
  }).eq('id', batchId)
  if (error) throw new Error('Could not update fixture batch status.')
}

async function main() {
  loadEnvConfig(webDirectory)
  if (process.env.EAH_ALLOW_QA_ACCOUNT_SEED !== 'yes') {
    throw new Error('Seeding is disabled. Set EAH_ALLOW_QA_ACCOUNT_SEED=yes only for an approved dedicated non-production QA project; the primary EAH project and legacy same-project confirmation mode are prohibited.')
  }

  const { supabaseUrl, serviceRoleKey } = requireQaEnvironment()
  const supabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  })
  // Public REST and discovery must already hide the existing QA fixtures.
  // This is read-only and deliberately fails closed before Registry or fixture writes.
  await ensurePublicQaBoundary(supabase, supabaseUrl)
  await ensureRegistry(supabase)
  const existingAdminUserId = await getExistingSuperAdmin(supabase)

  const batchId = randomUUID()
  const batchCode = randomBytes(4).toString('hex')
  await registerBatch(supabase, batchId, batchCode)
  const registry = makeRegistrar(supabase, batchId)

  try {
    const accounts = []
    for (const definition of QA_ACCOUNT_DEFINITIONS) {
      accounts.push(await createAccount(supabase, registry, batchCode, definition))
    }
    const accountIds = Object.fromEntries(accounts.map((account) => [account.key, account.userId]))
    // The existing platform administrator is an actor for admin-only fixtures, not a QA account.
    // Never create, update, delete or include this identity in the temporary credentials file.
    accountIds.super_admin = existingAdminUserId
    const userIds = new Map(accounts.map((account) => [account.key, account.userId]))
    userIds.set('super_admin', existingAdminUserId)
    const plan = buildQaFixturePlan(batchCode, accountIds)

    const activities = []
    const activityIds = new Map()
    for (const definition of plan.businesses) {
      const activity = await createBusiness(supabase, registry, batchCode, definition)
      activities.push(activity)
      activityIds.set(definition.key, activity.id)
    }

    const branches = []
    for (const definition of plan.branches) {
      const businessId = activityIds.get(definition.businessKey)
      if (!businessId) throw new Error('Missing QA activity for branch ' + definition.key)
      branches.push(await createBranch(supabase, registry, businessId, definition))
    }

    const locations = []
    for (const definition of plan.locations) {
      const businessId = activityIds.get(definition.businessKey)
      if (!businessId) throw new Error('Missing QA activity for location ' + definition.key)
      locations.push(await createBusinessLocation(supabase, registry, businessId, definition))
    }

    for (const definition of plan.orderSettings) {
      const businessId = activityIds.get(definition.businessKey)
      if (!businessId) throw new Error('Missing QA activity for settings ' + definition.key)
      await createOrderSettings(supabase, registry, businessId, definition)
    }

    const ownerBusinessId = activityIds.get('merchant-owner-public')
    const outsiderBusinessId = activityIds.get('merchant-outsider-public')
    const adminUserId = userIds.get('super_admin')
    if (!ownerBusinessId || !outsiderBusinessId || !adminUserId) {
      throw new Error('Missing QA merchant activities or admin actor for subscription fixtures.')
    }
    // The owner activity receives the featured trial; the second merchant activity
    // receives Basic only. Never leave two active subscriptions on one fixture business.
    const basicSubscriptions = await createOptionalBasicSubscriptions(supabase, registry, [
      { key: 'merchant-outsider-public', businessId: outsiderBusinessId },
    ])
    const trial = await createOptionalTrialSubscription(supabase, registry, ownerBusinessId, adminUserId)

    const orders = []
    for (const definition of plan.orders) {
      const businessId = activityIds.get(definition.businessKey)
      const customerId = userIds.get(definition.customerKey)
      if (!businessId || !customerId) throw new Error('Missing QA activity or customer for order ' + definition.key)
      orders.push(await createOrderRequest(supabase, registry, businessId, customerId, definition))
    }
    for (const order of orders) {
      await createOrderReaction(supabase, registry, order, order.customerId)
    }

    const businessActivities = []
    for (const definition of plan.activities) {
      const businessId = activityIds.get(definition.businessKey)
      const userId = userIds.get(definition.userKey)
      if (!businessId || !userId) throw new Error('Missing QA activity or user for engagement ' + definition.key)
      businessActivities.push(await createBusinessActivity(supabase, registry, businessId, userId, batchCode, definition))
    }

    const announcements = []
    for (const definition of plan.announcements) {
      const adminUserId = userIds.get(definition.createdByKey)
      if (!adminUserId) throw new Error('Missing QA creator for announcement ' + definition.key)
      announcements.push(await createAnnouncement(supabase, registry, adminUserId, definition))
    }

    const notifications = []
    for (const definition of plan.notifications) {
      const userId = userIds.get(definition.userKey)
      if (!userId) throw new Error('Missing QA user for notification ' + definition.key)
      notifications.push(await createNotificationRecord(supabase, registry, userId, definition))
    }

    const contacts = []
    for (const definition of plan.contacts) {
      const businessId = activityIds.get(definition.businessKey)
      if (!businessId) throw new Error('Missing QA activity for contact ' + definition.key)
      contacts.push(await createBusinessContact(supabase, registry, businessId, definition))
    }

    const media = []
    for (const definition of plan.media) {
      const businessId = activityIds.get(definition.businessKey)
      if (!businessId) throw new Error('Missing QA activity for media ' + definition.key)
      media.push(await createBusinessMedia(supabase, registry, businessId, definition))
    }

    const offers = []
    for (const definition of plan.offers) {
      const businessId = activityIds.get(definition.businessKey)
      if (!businessId) throw new Error('Missing QA activity for offer ' + definition.key)
      offers.push(await createOffer(supabase, registry, businessId, definition))
    }

    const comments = []
    const commentIds = new Map()
    for (const definition of plan.comments) {
      const businessId = activityIds.get(definition.businessKey)
      const userId = userIds.get(definition.authorKey)
      if (!businessId || !userId) throw new Error('Missing QA parent activity or author for comment ' + definition.key)
      const parentId = definition.parentKey ? commentIds.get(definition.parentKey) ?? null : null
      if (definition.parentKey && !parentId) throw new Error('Missing QA parent comment for ' + definition.key)
      const comment = await createComment(supabase, registry, businessId, userId, parentId, definition)
      comments.push(comment)
      commentIds.set(definition.key, comment.id)
    }

    const rootCommentId = commentIds.get('comment-root')
    const commentBusinessId = activityIds.get('merchant-owner-public')
    if (!rootCommentId || !commentBusinessId) throw new Error('The QA root comment fixture is incomplete.')

    for (const definition of plan.commentThreadFollows) {
      const userId = userIds.get(definition.userKey)
      if (!userId) throw new Error('Missing QA user for thread follow ' + definition.key)
      await createCommentThreadFollow(supabase, registry, commentBusinessId, rootCommentId, userId, definition)
    }

    for (const definition of plan.commentLikes) {
      const userId = userIds.get(definition.userKey)
      if (!userId) throw new Error('Missing QA user for comment like ' + definition.key)
      await createCommentLike(supabase, registry, rootCommentId, userId, definition)
    }

    // Verify the exact rows created by this batch are hidden from anonymous
    // REST/RPC readers before the batch is marked ready.
    const publicVisibilityReport = await ensureSeededBatchHiddenFromPublic(supabase, supabaseUrl, activities)

    const credentialsPath = resolve(webDirectory, '.qa-test-credentials-' + batchCode + '.local.json')
    const credentials = {
      warning: 'Temporary isolated QA credentials. Never commit or use them for real activity.',
      generatedAt: new Date().toISOString(),
      batchCode,
      batchId,
      accounts,
      activities,
      branches,
      locations,
      offers,
      comments,
      media,
      contacts,
      orders,
      notifications,
      announcements,
      businessActivities,
      e2e: {
        publishedBusinessSlug: activities.find((item) => item.key === 'merchant-owner-public')?.slug ?? null,
        draftBusinessName: plan.businesses.find((item) => item.key === 'admin-ownerless-draft')?.name ?? null,
        merchantOwnerBusinessName: plan.businesses.find((item) => item.key === 'merchant-owner-public')?.name ?? null,
        merchantOutsiderBusinessName: plan.businesses.find((item) => item.key === 'merchant-outsider-public')?.name ?? null,
      },
      trial,
      basicSubscriptions,
    }
    writeFileSync(credentialsPath, JSON.stringify(credentials, null, 2), { encoding: 'utf8', mode: 0o600 })
    chmodSync(credentialsPath, 0o600)

    await setBatchStatus(supabase, batchId, 'ready', {
      fixture_version: 4,
      account_count: accounts.length,
      activity_count: activities.length,
      branch_count: branches.length,
      location_count: locations.length,
      offer_count: offers.length,
      comment_count: comments.length,
      media_count: media.length,
      contact_method_count: contacts.length,
      order_count: orders.length,
      notification_count: notifications.length,
      announcement_count: announcements.length,
      engagement_count: businessActivities.length,
      basic_subscription_status: basicSubscriptions.status,
      basic_subscription_count: basicSubscriptions.subscriptions.length,
      basic_subscription_skip_reason: basicSubscriptions.reason,
      trial_status: trial.status,
      trial_skip_reason: trial.reason,
      registered_record_count: registry.count,
      public_visibility_report: publicVisibilityReport,
      coverage: [
        'three-roles',
        'two-merchants',
        'ownerless-draft',
        'ownerless-public',
        'merchant-owned-public',
        'merchant-non-owner-boundary',
        'primary-and-secondary-branches',
        'private-branch-contact-reveal-and-public-contact-separation',
        'town-centre-primary-location-for-map-and-nearby',
        'inactive-branch',
        'order-enabled-and-disabled',
        'reserved-test-whatsapp-destination',
        'public-example-invalid-social-contact-links',
        'buyer-sent-order-with-customer-stats-and-audit-reaction',
        'admin-buyer-merchant-in-app-notification-states',
        'active-inactive-scheduled-home-announcements',
        'buyer-favorites-and-follows-in-business-activities',
        'optional-featured-monthly-free-trial-via-existing-secure-rpc',
        'static-local-logo-cover-gallery-menu-assets',
        'active-draft-expired-offer-states',
        'root-comment-and-merchant-reply',
        'comment-like-and-thread-follow',
      ],
    })

    console.log('QA fixture batch ' + batchCode + ' is ready on the dedicated non-production QA project.')
    console.log('Anonymous public visibility verified for ' + publicVisibilityReport.length + ' QA businesses and ' + publicVisibilityReport[0]?.checkedChildTables + ' child-resource tables per business.')
    console.log('Created ' + accounts.length + ' accounts, ' + activities.length + ' activities, ' +
      branches.length + ' branches, ' + locations.length + ' map locations, ' + media.length + ' media links, ' + contacts.length + ' public social links, ' + offers.length + ' offers, ' + comments.length + ' comments and ' + orders.length + ' orders and ' + notifications.length + ' in-app notifications and ' + announcements.length + ' banner announcements and ' + businessActivities.length + ' favorite/follow interactions.')
    console.log('Basic subscriptions: ' + basicSubscriptions.status + ' (' + basicSubscriptions.subscriptions.length + ').')
    console.log('Trial fixture: ' + trial.status + (trial.reason ? ' (' + trial.reason + ')' : ' — ' + trial.days + ' days of ' + trial.planCode + '.'))
    console.log('Temporary buyer/merchant credentials saved locally with mode 0600: ' + credentialsPath)
    console.log('The existing platform administrator was used as an actor only; it was not modified or recreated.')
    console.log('The WhatsApp destination is a fictional 202-555-01xx test number; no message is sent by the seeder.')
    console.log('Preview cleanup: npm run qa:fixtures -- cleanup --batch ' + batchCode)
  } catch (failure) {
    try {
      await setBatchStatus(supabase, batchId, 'cleanup_failed', {
        fixture_version: 4,
        seeding_failed: true,
        registered_record_count: registry.count,
        next_step: 'Review and clean batch ' + batchCode + ' only on the dedicated non-production QA project after checking its Fixture Registry.',
      })
    } catch {
      // Preserve the original failure; the batch remains visible as seeding.
    }
    console.error('QA batch ' + batchCode + ' is partial and must be reviewed/cleaned before another seed run.')
    throw failure
  }
}

// Owner policy (2026-12-19): synthetic Auth identities and seeded test data are prohibited.
// Keep the historical implementation for audit/reference only; never invoke it.
console.error('[qa-seed] Disabled by owner policy: synthetic accounts and test activities must not be created.')
process.exitCode = 1
