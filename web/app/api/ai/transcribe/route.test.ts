import { afterEach, describe, expect, it, vi } from 'vitest'
import type { NextRequest } from 'next/server'
import { POST } from './route'
import { WHISPER_MAX_REQUEST_BYTES } from '@/lib/ai/whisper-upload-policy'

const mocks = vi.hoisted(() => ({
  createClient: vi.fn(),
  transcribeAudio: vi.fn(),
}))

vi.mock('@/lib/supabase/server', () => ({
  createClient: mocks.createClient,
}))

vi.mock('@/lib/ai/whisper', () => ({
  transcribeAudio: mocks.transcribeAudio,
}))

function createRequest(contentLength: string): NextRequest {
  return {
    headers: new Headers({ 'content-length': contentLength }),
    formData: vi.fn(),
  } as unknown as NextRequest
}

afterEach(() => {
  vi.clearAllMocks()
})

describe('POST /api/ai/transcribe request-size guard', () => {
  it('rejects oversized requests before auth, multipart parsing, or provider work', async () => {
    const request = createRequest(String(WHISPER_MAX_REQUEST_BYTES + 1))

    const response = await POST(request)

    expect(response.status).toBe(413)
    await expect(response.json()).resolves.toEqual({
      error: 'حجم الطلب أكبر من المسموح',
    })
    expect(mocks.createClient).not.toHaveBeenCalled()
    expect(request.formData).not.toHaveBeenCalled()
    expect(mocks.transcribeAudio).not.toHaveBeenCalled()
  })

  it.each(['1e6', '0x10', '+1024', '1,024', '-1', '1.5'])(
    'rejects non-decimal Content-Length syntax (%s) before processing',
    async (contentLength) => {
      const request = createRequest(contentLength)

      const response = await POST(request)

      expect(response.status).toBe(413)
      expect(mocks.createClient).not.toHaveBeenCalled()
      expect(request.formData).not.toHaveBeenCalled()
      expect(mocks.transcribeAudio).not.toHaveBeenCalled()
    },
  )
})
