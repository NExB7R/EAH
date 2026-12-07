/**
 * Resolve how many approved creatives may be served in a placement.
 * A caller can request a smaller limit, but never exceed the slot's configured cap.
 */
export function getAdServingLimit(requestedLimit: number | undefined, maxConcurrent: number): number {
  const configured = Number.isInteger(maxConcurrent) ? Math.max(1, Math.min(maxConcurrent, 10)) : 1
  if (requestedLimit === undefined) return configured
  if (!Number.isInteger(requestedLimit)) return Math.min(configured, 3)
  return Math.max(1, Math.min(requestedLimit, configured, 10))
}
