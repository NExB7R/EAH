import test from 'node:test'
import assert from 'node:assert/strict'
import { buildQaAuthIdentity, buildQaFixturePlan, getAnonymousBusinessReadGuardReason, getBasicPlanSkipReason, getOwnerLinkSubscriptionGuardReason, getTrialPlanSkipReason, isAtomicSubscriptionRuntimeMarkerReady, matchesExistingSuperAdminIdentity, parseTrialRpcResult, QA_ACCOUNT_DEFINITIONS } from './qa-fixture-plan.mjs'

const accountIds = {
  super_admin: 'admin-id',
  customer: 'buyer-id',
  merchant_owner: 'seller-owner-id',
  merchant_outsider: 'seller-outsider-id',
}


test('builds synthetic credentials in the same phone-to-email format used by EAH login', () => {
  assert.deepEqual(buildQaAuthIdentity('01000000001'), {
    phone: '01000000001',
    phoneE164: '+201000000001',
    email: '+201000000001@auth.eah.invalid',
  })
  assert.throws(() => buildQaAuthIdentity('2025550101'), /Egyptian mobile number/)
  assert.throws(() => buildQaAuthIdentity('010123'), /Egyptian mobile number/)
})

test('creates only buyer and merchant fixtures; the existing sole admin is a separate actor', () => {
  assert.deepEqual([...new Set(QA_ACCOUNT_DEFINITIONS.map((account) => account.role))].sort(), ['customer', 'merchant'])
  assert.equal(QA_ACCOUNT_DEFINITIONS.filter((account) => account.role === 'merchant').length, 2)
  assert.equal(QA_ACCOUNT_DEFINITIONS.some((account) => account.key === 'super_admin'), false)
})

test('matches the supplied local admin phone to the one existing admin profile and Auth identity', () => {
  const expectedIdentity = buildQaAuthIdentity('01000000001')
  assert.equal(matchesExistingSuperAdminIdentity({
    profilePhone: expectedIdentity.phone,
    profilePhoneE164: expectedIdentity.phoneE164,
    authEmail: expectedIdentity.email,
    expectedIdentity,
    phoneRegistered: true,
  }), true)

  assert.equal(matchesExistingSuperAdminIdentity({
    profilePhone: '01000000002',
    profilePhoneE164: '+201000000002',
    authEmail: expectedIdentity.email,
    expectedIdentity,
    phoneRegistered: true,
  }), false)

  assert.equal(matchesExistingSuperAdminIdentity({
    profilePhone: expectedIdentity.phone,
    profilePhoneE164: expectedIdentity.phoneE164,
    authEmail: '+201000000002@auth.eah.invalid',
    expectedIdentity,
    phoneRegistered: true,
  }), false)

  assert.equal(matchesExistingSuperAdminIdentity({
    profilePhone: expectedIdentity.phone,
    profilePhoneE164: expectedIdentity.phoneE164,
    authEmail: expectedIdentity.email,
    expectedIdentity,
    phoneRegistered: false,
  }), false)
})

test('covers an admin ownerless draft and an ownerless published activity', () => {
  const plan = buildQaFixturePlan('a1b2c3d4', accountIds)
  const draft = plan.businesses.find((business) => business.key === 'admin-ownerless-draft')
  const published = plan.businesses.find((business) => business.key === 'admin-ownerless-public')
  assert.equal(draft?.ownerId, null)
  assert.equal(draft?.published, false)
  assert.match(draft?.slug || '', /^eah-qa-test-/)
  assert.equal(published?.ownerId, null)
  assert.equal(published?.published, true)
  assert.match(published?.slug || '', /^eah-qa-test-/)
})

test('separates two merchant-owned businesses for ownership-boundary scenarios', () => {
  const plan = buildQaFixturePlan('a1b2c3d4', accountIds)
  const owned = plan.businesses.filter((business) => business.ownerKey)
  assert.equal(owned.length, 2)
  assert.deepEqual(new Set(owned.map((business) => business.ownerId)), new Set([accountIds.merchant_owner, accountIds.merchant_outsider]))
})

test('every activity gets exactly one active primary branch', () => {
  const plan = buildQaFixturePlan('a1b2c3d4', accountIds)
  for (const business of plan.businesses) {
    const primary = plan.branches.filter((branch) => branch.businessKey === business.key && branch.isPrimary)
    assert.equal(primary.length, 1, business.key)
    assert.equal(primary[0].isActive, true)
  }
})

test('covers active secondary and inactive branches', () => {
  const plan = buildQaFixturePlan('a1b2c3d4', accountIds)
  assert.ok(plan.branches.some((branch) => branch.key === 'branch-secondary:merchant-owner-public' && branch.isActive && !branch.isPrimary))
  assert.ok(plan.branches.some((branch) => branch.key === 'branch-inactive:merchant-outsider-public' && !branch.isActive && !branch.isPrimary))
})

test('only one owned activity accepts internal orders', () => {
  const plan = buildQaFixturePlan('a1b2c3d4', accountIds)
  const ready = plan.businesses.find((business) => business.key === 'merchant-owner-public')
  const blocked = plan.businesses.find((business) => business.key === 'merchant-outsider-public')
  assert.equal(ready?.acceptsOrders, true)
  assert.equal(blocked?.acceptsOrders, false)
  assert.deepEqual(plan.orderSettings.map((settings) => [settings.businessKey, settings.enabled]), [
    ['merchant-owner-public', true],
    ['merchant-outsider-public', false],
  ])
})

test('uses only an explicitly fictional reserved WhatsApp test destination', () => {
  const plan = buildQaFixturePlan('a1b2c3d4', accountIds)
  const destinations = plan.branches.map((branch) => branch.whatsapp).filter(Boolean)
  assert.deepEqual(destinations, ['+12025550101'])
  assert.match(destinations[0], /^\+1202555010[1-9]$/)
})

test('covers published local-only logo, cover, gallery and menu assets without remote image services', () => {
  const plan = buildQaFixturePlan('a1b2c3d4', accountIds)
  const ownerMedia = plan.media.filter((item) => item.businessKey === 'merchant-owner-public')
  assert.deepEqual(ownerMedia.map((item) => item.mediaType), ['logo', 'cover', 'gallery', 'menu'])
  assert.ok(plan.media.every((item) => item.storagePath.startsWith('/qa/')))
  assert.ok(plan.media.some((item) => item.storagePath === '/qa/eah-qa-menu.svg'))
  assert.ok(plan.media.every((item) => item.altText && item.altText.includes('تجريب')))
})

test('separates public example.invalid links from private phone and WhatsApp contacts', () => {
  const plan = buildQaFixturePlan('a1b2c3d4', accountIds)
  const publicContacts = plan.contacts.filter((contact) => contact.isPublic)
  const privateContacts = plan.contacts.filter((contact) => !contact.isPublic)
  assert.deepEqual(publicContacts.map((contact) => contact.methodType), ['website', 'facebook', 'instagram'])
  assert.ok(publicContacts.every((contact) => new URL(contact.value).hostname === 'example.invalid'))
  assert.deepEqual(privateContacts.map((contact) => [contact.methodType, contact.value]), [
    ['phone', '+12025550104'],
    ['whatsapp', '+12025550105'],
  ])
  assert.ok(privateContacts.every((contact) => !contact.isPublic))
  assert.ok(plan.branches.some((branch) => branch.businessKey === 'merchant-owner-public' &&
    branch.isPrimary && branch.phone === '+12025550103' && branch.whatsapp === '+12025550101'))
})

test('provides one clearly labelled town-centre test location instead of a real business address', () => {
  const plan = buildQaFixturePlan('a1b2c3d4', accountIds)
  assert.deepEqual(plan.locations, [{
    key: 'location-owner-town-center',
    businessKey: 'merchant-owner-public',
    addressText: 'نقطة مركزية تجريبية — شبين القناطر — ليست عنوان نشاط حقيقي',
    latitude: 30.31269,
    longitude: 31.32018,
    isPrimary: true,
  }])
})

test('creates active, draft and expired offer states with explicit dates', () => {
  const plan = buildQaFixturePlan('a1b2c3d4', accountIds)
  assert.deepEqual(plan.offers.map((offer) => [offer.key, offer.published, offer.startOffsetDays, offer.endOffsetDays]), [
    ['offer-active', true, -1, 7],
    ['offer-draft', false, 1, 10],
    ['offer-expired', true, -30, -1],
  ])
  assert.ok(plan.offers.every((offer) => offer.businessKey === 'merchant-owner-public'))
})

test('creates one sent order for the buyer on the order-enabled merchant activity', () => {
  const plan = buildQaFixturePlan('a1b2c3d4', accountIds)
  assert.equal(plan.orders.length, 1)
  assert.equal(plan.orders[0].businessKey, 'merchant-owner-public')
  assert.equal(plan.orders[0].customerKey, 'customer')
  assert.equal(plan.orders[0].status, 'sent')
  assert.equal(plan.orders[0].paymentMethod, 'cash')
  assert.equal(plan.orders[0].deadlineMinutes, 60)
  assert.equal(plan.orders[0].expectedDeliveryMinutes, 120)
  assert.equal(plan.orders[0].customerPhone, '+12025550102')
  assert.match(plan.orders[0].orderCode, /^E2E-A1B2C3D4-/)
})

test('covers buyer favorites/follows plus another merchant favorite on the public account views', () => {
  const plan = buildQaFixturePlan('a1b2c3d4', accountIds)
  assert.deepEqual(plan.activities.map((item) => [item.key, item.userKey, item.activityType]), [
    ['activity-buyer-favorite-owner', 'customer', 'favorite'],
    ['activity-buyer-follow-owner', 'customer', 'follow'],
    ['activity-outsider-favorite-ownerless', 'merchant_outsider', 'favorite'],
  ])
  assert.ok(plan.activities.every((item) => plan.businesses.some((business) => business.key === item.businessKey && business.published)))
})

test('keeps all prelaunch announcement fixtures inactive to avoid public banner side effects', () => {
  const plan = buildQaFixturePlan('a1b2c3d4', accountIds)
  assert.deepEqual(plan.announcements.map((item) => [item.key, item.isActive, item.startOffsetDays]), [
    ['announcement-disabled-active-window', false, -1],
    ['announcement-disabled', false, -1],
    ['announcement-scheduled', false, 1],
  ])
  assert.ok(plan.announcements.every((item) => item.createdByKey === 'super_admin'))
  assert.ok(plan.announcements.every((item) => !item.linkUrl || item.linkUrl.startsWith('/')))
})

test('covers buyer and merchant notifications without writing to the existing admin inbox', () => {
  const plan = buildQaFixturePlan('a1b2c3d4', accountIds)
  assert.deepEqual(plan.notifications.map((item) => [item.key, item.userKey, item.type, item.readAt === null]), [
    ['notification-merchant-follow', 'merchant_owner', 'follow_new', true],
    ['notification-buyer-announcement', 'customer', 'announcement', true],
    ['notification-buyer-read-order', 'customer', 'order_status', false],
    ['notification-merchant-order', 'merchant_owner', 'order_new', true],
  ])
  assert.ok(plan.notifications.every((item) => item.userKey !== 'super_admin'))
  assert.ok(plan.notifications.every((item) => item.deepLink.startsWith('/')))
})

test('creates a root comment, a merchant reply, thread follows and a third-party like', () => {
  const plan = buildQaFixturePlan('a1b2c3d4', accountIds)
  const root = plan.comments.find((comment) => comment.key === 'comment-root')
  const reply = plan.comments.find((comment) => comment.key === 'comment-reply')
  assert.equal(root?.parentKey, null)
  assert.equal(root?.authorKey, 'customer')
  assert.equal(reply?.parentKey, 'comment-root')
  assert.equal(reply?.authorKey, 'merchant_owner')
  assert.equal(plan.commentThreadFollows.length, 2)
  assert.equal(plan.commentLikes[0]?.userKey, 'merchant_outsider')
})

test('rejects missing account IDs and invalid batch codes before fixture writes', () => {
  assert.throws(() => buildQaFixturePlan('a1b2c3d4', { ...accountIds, merchant_owner: '' }), /Missing QA account id/)
  assert.throws(() => buildQaFixturePlan('invalid', accountIds), /Invalid QA batch code/)
})

test('allows only the existing active zero-price basic plan with a positive duration', () => {
  const basic = { code: 'basic', is_active: true, price_egp: 0, duration_days: 3650 }
  assert.equal(getBasicPlanSkipReason(basic), null)
  assert.equal(getBasicPlanSkipReason(null), 'plan_missing')
  assert.equal(getBasicPlanSkipReason({ ...basic, is_active: false }), 'plan_inactive')
  assert.equal(getBasicPlanSkipReason({ ...basic, price_egp: 1 }), 'plan_not_free')
  assert.equal(getBasicPlanSkipReason({ ...basic, duration_days: 0 }), 'invalid_duration')
})

test('allows only the existing active paid featured_monthly plan with offers_gallery for trials', () => {
  const eligible = {
    code: 'featured_monthly',
    is_active: true,
    price_egp: 150,
    trial_days: 30,
    features: ['basic_listing', 'offers_gallery'],
  }
  assert.equal(getTrialPlanSkipReason(eligible), null)
  assert.equal(getTrialPlanSkipReason(null), 'plan_missing')
  assert.equal(getTrialPlanSkipReason({ ...eligible, is_active: false }), 'plan_inactive')
  assert.equal(getTrialPlanSkipReason({ ...eligible, price_egp: 0 }), 'plan_not_paid')
  assert.equal(getTrialPlanSkipReason({ ...eligible, features: ['basic_listing'] }), 'offers_feature_missing')
  assert.equal(getTrialPlanSkipReason({ ...eligible, trial_days: 0 }), 'invalid_trial_duration')
  assert.equal(getTrialPlanSkipReason({ ...eligible, trial_days: 366 }), 'invalid_trial_duration')
  assert.equal(getTrialPlanSkipReason({ ...eligible, code: 'basic' }), 'wrong_plan')
})

test('accepts only a successful trial RPC response with a subscription id', () => {
  assert.deepEqual(parseTrialRpcResult({
    ok: true,
    subscription_id: '11111111-1111-4111-8111-111111111111',
    expires_at: '2027-01-04T12:00:00.000Z',
    days: 30,
  }), {
    ok: true,
    subscriptionId: '11111111-1111-4111-8111-111111111111',
    expiresAt: '2027-01-04T12:00:00.000Z',
    days: 30,
  })
  assert.deepEqual(parseTrialRpcResult({ ok: false }), { ok: false, reason: 'rpc_rejected' })
  assert.deepEqual(parseTrialRpcResult(null), { ok: false, reason: 'invalid_response' })
})


test('requires the atomic subscription runtime marker before seeding an optional trial fixture', () => {
  assert.equal(isAtomicSubscriptionRuntimeMarkerReady(null), false)
  assert.equal(isAtomicSubscriptionRuntimeMarkerReady({ enabled: false, atomic_rpc_version: 2 }), false)
  assert.equal(isAtomicSubscriptionRuntimeMarkerReady({ enabled: true, atomic_rpc_version: 1 }), false)
  assert.equal(isAtomicSubscriptionRuntimeMarkerReady({ enabled: true, atomic_rpc_version: 3 }), true)
  assert.equal(isAtomicSubscriptionRuntimeMarkerReady({ enabled: true, atomic_rpc_version: '3' }), true)
  assert.equal(isAtomicSubscriptionRuntimeMarkerReady([]), false)
})


test('owner-link guard allows only an explicit empty subscription result', () => {
  assert.equal(getOwnerLinkSubscriptionGuardReason([]), null)
  assert.equal(
    getOwnerLinkSubscriptionGuardReason([{ id: 'legacy-trial', status: 'trial' }]),
    'auto_subscription_detected',
  )
  assert.equal(getOwnerLinkSubscriptionGuardReason(null), 'invalid_subscription_result')
  assert.equal(getOwnerLinkSubscriptionGuardReason(undefined), 'invalid_subscription_result')
})


test('anonymous parent table preflight accepts explicit permission denial or an empty result only', () => {
  assert.equal(
    getAnonymousBusinessReadGuardReason({
      data: null,
      error: { code: '42501', message: 'permission denied for table businesses' },
    }),
    null,
  )
  assert.equal(getAnonymousBusinessReadGuardReason({ data: null, error: null }), null)
  assert.equal(
    getAnonymousBusinessReadGuardReason({ data: { id: 'qa-business-id' }, error: null }),
    'qa_business_visible',
  )
  assert.equal(
    getAnonymousBusinessReadGuardReason({
      data: null,
      error: { code: 'PGRST000', message: 'temporary upstream failure' },
    }),
    'read_failed',
  )
  assert.equal(getAnonymousBusinessReadGuardReason(null), 'invalid_result')
})
