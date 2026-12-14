import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('server-only', () => ({}))

import { createAuthenticatedOrderAssetUrl } from './cloudinary-authenticated-url'

const previousCloudName = process.env.CLOUDINARY_CLOUD_NAME
const previousApiKey = process.env.CLOUDINARY_API_KEY
const previousApiSecret = process.env.CLOUDINARY_API_SECRET

const cloudName = 'example-cloud'
const apiKey = 'test-api-key'
const apiSecret = 'test-api-secret'

const fetchMock = vi.fn()

beforeEach(() => {
  process.env.CLOUDINARY_CLOUD_NAME = cloudName
  process.env.CLOUDINARY_API_KEY = apiKey
  process.env.CLOUDINARY_API_SECRET = apiSecret
  fetchMock.mockReset()
  fetchMock.mockResolvedValue({
    ok: true,
    json: async () => ({ result: 'ok' }),
  })
  vi.stubGlobal('fetch', fetchMock)
  vi.resetModules()
})

afterEach(() => {
  if (previousCloudName === undefined) delete process.env.CLOUDINARY_CLOUD_NAME
  else process.env.CLOUDINARY_CLOUD_NAME = previousCloudName
  if (previousApiKey === undefined) delete process.env.CLOUDINARY_API_KEY
  else process.env.CLOUDINARY_API_KEY = previousApiKey
  if (previousApiSecret === undefined) delete process.env.CLOUDINARY_API_SECRET
  else process.env.CLOUDINARY_API_SECRET = previousApiSecret
  vi.unstubAllGlobals()
  vi.resetModules()
})

function createAssetUrl(resourceType: 'image' | 'video', publicId: string, format: string) {
  return createAuthenticatedOrderAssetUrl({
    cloudName,
    resourceType,
    publicId,
    version: 1723456789,
    format,
    apiSecret,
  })
}

async function loadDeleteHelper() {
  const cloudinaryModule = await import('./cloudinary')
  return cloudinaryModule.deleteAuthenticatedOrderAsset
}

describe('deleteAuthenticatedOrderAsset', () => {
  it('deletes a valid authenticated order image using its verified public ID', async () => {
    const deleteAsset = await loadDeleteHelper()
    const url = createAssetUrl('image', 'eah/orders/image_123', 'jpg')

    await expect(deleteAsset(url, 'image')).resolves.toBe(true)
    expect(fetchMock).toHaveBeenCalledTimes(1)
    expect(fetchMock).toHaveBeenCalledWith(
      'https://api.cloudinary.com/v1_1/example-cloud/image/authenticated/destroy',
      expect.objectContaining({ method: 'POST' }),
    )

    const request = fetchMock.mock.calls[0]?.[1] as RequestInit | undefined
    expect(request?.body).toBeInstanceOf(URLSearchParams)
    expect((request?.body as URLSearchParams).get('public_id')).toBe('eah/orders/image_123')
    expect((request?.body as URLSearchParams).get('invalidate')).toBe('true')
  })

  it('deletes a valid authenticated order voice asset as a video resource', async () => {
    const deleteAsset = await loadDeleteHelper()
    const url = createAssetUrl('video', 'eah/orders/voice_123', 'webm')

    await expect(deleteAsset(url, 'voice')).resolves.toBe(true)
    expect(fetchMock).toHaveBeenCalledWith(
      'https://api.cloudinary.com/v1_1/example-cloud/video/authenticated/destroy',
      expect.objectContaining({ method: 'POST' }),
    )
  })

  it('rejects unverified, foreign, altered and wrong-kind URLs without calling Cloudinary', async () => {
    const deleteAsset = await loadDeleteHelper()
    const validImage = createAssetUrl('image', 'eah/orders/image_123', 'jpg')
    const invalidUrls = [
      'https://res.cloudinary.com/example-cloud/image/upload/v12/eah/orders/public.jpg',
      createAssetUrl('image', 'eah/orders/image_123', 'jpg').replace(
        /s--[^/]+--/,
        's--AAAAAAAA--',
      ),
      createAuthenticatedOrderAssetUrl({
        cloudName: 'another-cloud',
        resourceType: 'image',
        publicId: 'eah/orders/image_123',
        version: 1723456789,
        format: 'jpg',
        apiSecret,
      }),
    ]

    for (const url of invalidUrls) {
      await expect(deleteAsset(url, 'image')).resolves.toBe(false)
    }
    await expect(deleteAsset(validImage, 'voice')).resolves.toBe(false)
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('returns false when Cloudinary refuses the destroy request', async () => {
    const deleteAsset = await loadDeleteHelper()
    fetchMock.mockResolvedValueOnce({ ok: false, json: async () => ({ result: 'error' }) })

    await expect(
      deleteAsset(createAssetUrl('image', 'eah/orders/image_123', 'jpg'), 'image'),
    ).resolves.toBe(false)
  })
})
