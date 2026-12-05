import { afterEach, describe, expect, it, vi } from 'vitest'

vi.mock('server-only', () => ({}))

import { createAuthenticatedOrderAssetUrl } from '@/lib/cloudinary-authenticated-url'
import { toOrderAttachmentPreviews } from './order-attachments'

const previousCloudName = process.env.CLOUDINARY_CLOUD_NAME
const previousApiSecret = process.env.CLOUDINARY_API_SECRET

afterEach(() => {
  if (previousCloudName === undefined) delete process.env.CLOUDINARY_CLOUD_NAME
  else process.env.CLOUDINARY_CLOUD_NAME = previousCloudName
  if (previousApiSecret === undefined) delete process.env.CLOUDINARY_API_SECRET
  else process.env.CLOUDINARY_API_SECRET = previousApiSecret
})

describe('toOrderAttachmentPreviews', () => {
  it('keeps only authenticated assets and strips delivery URLs', () => {
    process.env.CLOUDINARY_CLOUD_NAME = 'example-cloud'
    process.env.CLOUDINARY_API_SECRET = 'test-secret'
    const url = createAuthenticatedOrderAssetUrl({
      cloudName: 'example-cloud',
      resourceType: 'image',
      publicId: 'eah/orders/image_1',
      version: 123456,
      format: 'jpg',
      apiSecret: 'test-secret',
    })

    expect(toOrderAttachmentPreviews([
      { type: 'image', url, size: 1200, mime: 'image/jpeg' },
      { type: 'image', url: 'https://res.cloudinary.com/example-cloud/image/upload/eah/orders/public.jpg', size: 1200, mime: 'image/jpeg' },
      { type: 'voice', url, size: 1200, mime: 'audio/webm', duration_sec: 12 },
      { type: 'image', url, size: 0, mime: 'image/jpeg' },
    ])).toEqual([{ type: 'image', size: 1200, mime: 'image/jpeg' }])
  })

  it('fails closed when signing credentials are unavailable', () => {
    delete process.env.CLOUDINARY_CLOUD_NAME
    delete process.env.CLOUDINARY_API_SECRET
    expect(toOrderAttachmentPreviews([
      { type: 'image', url: 'https://res.cloudinary.com/example-cloud/image/authenticated/file', size: 1200, mime: 'image/jpeg' },
    ])).toEqual([])
  })
})
