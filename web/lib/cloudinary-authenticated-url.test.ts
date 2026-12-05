import { describe, expect, it } from 'vitest'
import {
  createAuthenticatedOrderAssetUrl,
  isAuthenticatedOrderAssetUrl,
  parseAuthenticatedOrderAssetUrl,
  signCloudinaryDeliveryPath,
} from './cloudinary-authenticated-url'

describe('authenticated Cloudinary delivery URLs', () => {
  it('matches Cloudinary official SHA-1 delivery signature example', () => {
    expect(signCloudinaryDeliveryPath('c_fill,w_300,h_250/e_grayscale/sample-authenticated.png', 'abcd')).toBe('iDy_JeBq')
  })

  it('signs and parses an authenticated image path', () => {
    const input = {
      cloudName: 'example-cloud',
      resourceType: 'image' as const,
      publicId: 'eah/orders/image_123',
      version: 123456,
      format: 'jpg',
      apiSecret: 'test-secret',
    }
    const url = createAuthenticatedOrderAssetUrl(input)
    expect(url).toContain('/image/authenticated/s--')
    expect(parseAuthenticatedOrderAssetUrl(url, 'image', input.cloudName, input.apiSecret)).toMatchObject({
      resourceType: 'image',
      publicId: input.publicId,
      version: input.version,
      format: 'jpg',
    })
  })

  it('rejects public delivery, altered signatures, wrong cloud and wrong resource type', () => {
    const input = {
      cloudName: 'example-cloud',
      resourceType: 'video' as const,
      publicId: 'eah/orders/voice_123',
      version: 123456,
      format: 'webm',
      apiSecret: 'test-secret',
    }
    const url = createAuthenticatedOrderAssetUrl(input)
    expect(isAuthenticatedOrderAssetUrl(url, 'voice', input.cloudName, input.apiSecret)).toBe(true)
    expect(isAuthenticatedOrderAssetUrl(url.replace('/authenticated/', '/upload/'), 'voice', input.cloudName, input.apiSecret)).toBe(false)
    expect(isAuthenticatedOrderAssetUrl(url.replace(/s--[^/]+--/, 's--AAAAAAAA--'), 'voice', input.cloudName, input.apiSecret)).toBe(false)
    expect(isAuthenticatedOrderAssetUrl(url, 'voice', 'other-cloud', input.apiSecret)).toBe(false)
    expect(isAuthenticatedOrderAssetUrl(url, 'image', input.cloudName, input.apiSecret)).toBe(false)
  })
})
