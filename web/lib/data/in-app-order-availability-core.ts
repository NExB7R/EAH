export type InAppOrderBusinessCandidate = {
  id: string
  accepts_online_orders: unknown
  owner_profile_id: unknown
}

export function toInAppOrderCandidate(source: {
  id: unknown
  accepts_online_orders: unknown
  owner_profile_id: unknown
}): InAppOrderBusinessCandidate {
  return {
    id: String(source.id ?? ''),
    accepts_online_orders: source.accepts_online_orders,
    owner_profile_id: source.owner_profile_id,
  }
}

/** The linked account must hold the platform's merchant role, not just own a row. */
export function isMerchantOrderOwnerRole(role: unknown): boolean {
  return role === 'merchant'
}

export type InAppOrderSettings = {
  orders_enabled: unknown
  deadline_minutes: unknown
  delivery_eta_minutes: unknown
  offline_mode: unknown
  offline_until: string | null
  suspended_until: string | null
}

/**
 * Shared eligibility rule for showing and accepting in-platform orders.
 * Callers must pass the owner's stored role; all missing/unknown states fail closed.
 */
export function isInAppOrderOperational(
  acceptsOnlineOrders: unknown,
  ownerProfileId: unknown,
  ownerRole: unknown,
  settings: InAppOrderSettings | null,
  nowMs = Date.now(),
): boolean {
  if (
    acceptsOnlineOrders !== true ||
    typeof ownerProfileId !== 'string' ||
    ownerProfileId.trim().length === 0 ||
    !isMerchantOrderOwnerRole(ownerRole)
  ) {
    return false
  }

  if (!settings || settings.orders_enabled !== true) {
    return false
  }

  if (
    typeof settings.deadline_minutes !== 'number' ||
    !Number.isFinite(settings.deadline_minutes) ||
    settings.deadline_minutes <= 0 ||
    typeof settings.delivery_eta_minutes !== 'number' ||
    !Number.isFinite(settings.delivery_eta_minutes) ||
    settings.delivery_eta_minutes <= 0
  ) {
    return false
  }

  if (settings.offline_mode === true) {
    if (!settings.offline_until) return false
    const offlineUntilMs = Date.parse(settings.offline_until)
    if (!Number.isFinite(offlineUntilMs) || offlineUntilMs > nowMs) return false
  }

  if (settings.suspended_until) {
    const suspendedUntilMs = Date.parse(settings.suspended_until)
    if (!Number.isFinite(suspendedUntilMs) || suspendedUntilMs > nowMs) return false
  }

  return true
}
