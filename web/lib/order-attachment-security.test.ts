import { afterEach, describe, expect, it, vi } from 'vitest'

vi.mock('server-only', () => ({}))

import { createOrderAttachmentProof, verifyOrderAttachmentProof } from './order-attachment-security'
import { createAuthenticatedOrderAssetUrl } from './cloudinary-authenticated-url'

const previousCloudName = process.env.CLOUDINARY_CLOUD_NAME
const previousApiSecret = process.env.CLOUDINARY_API_SECRET

afterEach(() => {
  vi.useRealTimers()
  if (previousCloudName === undefined) delete process.env.CLOUDINARY_CLOUD_NAME
  else process.env.CLOUDINARY_CLOUD_NAME = previousCloudName
  if (previousApiSecret === undefined) delete process.env.CLOUDINARY_API_SECRET
  else process.env.CLOUDINARY_API_SECRET = previousApiSecret
})

function createInput() {
  process.env.CLOUDINARY_CLOUD_NAME = 'example-cloud'
  process.env.CLOUDINARY_API_SECRET = 'test-secret'
  return {
    userId: '11111111-1111-4111-8111-111111111111',
    url: createAuthenticatedOrderAssetUrl({
      cloudName: 'example-cloud',
      resourceType: 'video',
      publicId: 'eah/orders/voice_123',
      version: 123456,
      format: 'webm',
      apiSecret: 'test-secret',
    }),
    size: 1200,
    mime: 'audio/webm',
    kind: 'voice' as const,
    durationSec: 12,
  }
}

describe('order attachment proof', () => {
  it('is valid only for the same user and authenticated asset', () => {
    const input = createInput()
    const proof = createOrderAttachmentProof(input)
    expect(verifyOrderAttachmentProof(input, proof)).toBe(true)
    expect(verifyOrderAttachmentProof({ ...input, userId: '22222222-2222-4222-8222-222222222222' }, proof)).toBe(false)
    expect(verifyOrderAttachmentProof({ ...input, size: input.size + 1 }, proof)).toBe(false)
  })

  it('rejects public Cloudinary URLs', () => {
    const input = createInput()
    expect(() => createOrderAttachmentProof({
      ...input,
      url: 'https://res.cloudinary.com/example-cloud/video/upload/eah/orders/public.webm',
    })).toThrow()
  })

  it('rejects expired proofs', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-12-05T12:00:00.000Z'))
    const input = createInput()
    const proof = createOrderAttachmentProof(input)
    vi.setSystemTime(new Date('2026-12-05T14:01:00.000Z'))
    expect(verifyOrderAttachmentProof(input, proof)).toBe(false)
  })
})
