import { describe, expect, it } from 'vitest'
import { GET, HEAD } from './route'

describe('public liveness endpoint', () => {
  it('returns only a minimal service liveness response', async () => {
    const response = GET()
    const body = await response.json()

    expect(response.status).toBe(200)
    expect(response.headers.get('cache-control')).toContain('no-store')
    expect(response.headers.get('x-content-type-options')).toBe('nosniff')
    expect(body).toEqual({ ok: true, service: 'eah', kind: 'liveness' })
    expect(JSON.stringify(body)).not.toMatch(/database|supabase|secret|token|user|version/i)
  })

  it('supports lightweight HEAD probes without a response body', async () => {
    const response = HEAD()

    expect(response.status).toBe(200)
    expect(response.headers.get('cache-control')).toContain('no-store')
    expect(await response.text()).toBe('')
  })
})
