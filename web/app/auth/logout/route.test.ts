import { beforeEach, describe, expect, it, vi } from 'vitest'

const { mockSignOut, mockCreateClient } = vi.hoisted(() => {
  const signOut = vi.fn(async (): Promise<{ error: Error | null }> => ({ error: null }))
  const createClient = vi.fn(async () => ({ auth: { signOut } }))
  return { mockSignOut: signOut, mockCreateClient: createClient }
})

vi.mock('@/lib/supabase/server', () => ({
  createClient: mockCreateClient,
}))

import { POST } from './route'

function request(accept = 'application/json') {
  return new Request('https://eah.example/auth/logout', {
    method: 'POST',
    headers: { accept },
  })
}

describe('POST /auth/logout', () => {
  beforeEach(() => {
    mockSignOut.mockReset()
    mockSignOut.mockResolvedValue({ error: null })
    mockCreateClient.mockClear()
  })

  it('returns an explicit no-store success for the drawer client', async () => {
    const response = await POST(request())
    expect(response.status).toBe(200)
    expect(response.headers.get('Cache-Control')).toBe('private, no-store')
    await expect(response.json()).resolves.toEqual({ ok: true })
    expect(mockSignOut).toHaveBeenCalledOnce()
  })

  it('does not report success when Supabase returns a sign-out error', async () => {
    mockSignOut.mockResolvedValue({ error: new Error('sign-out rejected') })

    const response = await POST(request())
    expect(response.status).toBe(503)
    expect(response.headers.get('Cache-Control')).toBe('private, no-store')
    await expect(response.json()).resolves.toEqual({ ok: false })
  })

  it('redirects a native form to the homepage only after sign-out succeeds', async () => {
    const response = await POST(request('text/html'))
    expect(response.status).toBe(303)
    expect(response.headers.get('location')).toBe('https://eah.example/')
  })

  it('returns the merchant to settings when a native form sign-out fails', async () => {
    mockSignOut.mockResolvedValue({ error: new Error('sign-out rejected') })

    const response = await POST(request('text/html'))
    expect(response.status).toBe(303)
    expect(response.headers.get('location')).toBe('https://eah.example/merchant/settings?logout=error')
  })
})
