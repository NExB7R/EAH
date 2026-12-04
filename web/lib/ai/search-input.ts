/**
 * Sanitize free-text values before interpolating them into PostgREST filter
 * expressions. Only Unicode letters, marks, numbers, spaces and hyphens are
 * retained, so filter grammar tokens cannot escape the intended value.
 */
export function sanitizeSearchInput(raw: unknown): string {
  if (typeof raw !== 'string') return ''

  return raw
    .normalize('NFKC')
    .replace(/[^\p{L}\p{N}\p{M}\s-]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 80)
}
