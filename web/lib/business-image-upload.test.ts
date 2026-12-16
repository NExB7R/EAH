/** @vitest-environment jsdom */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  BUSINESS_IMAGE_SOURCE_MAX_BYTES,
  BUSINESS_IMAGE_UPLOAD_MAX_BYTES,
  prepareBusinessImageUpload,
} from './business-image-upload'

let originalToBlobDescriptor: PropertyDescriptor | undefined

beforeEach(() => {
  originalToBlobDescriptor = Object.getOwnPropertyDescriptor(HTMLCanvasElement.prototype, 'toBlob')
})

afterEach(() => {
  if (originalToBlobDescriptor) {
    Object.defineProperty(HTMLCanvasElement.prototype, 'toBlob', originalToBlobDescriptor)
  } else {
    Reflect.deleteProperty(HTMLCanvasElement.prototype, 'toBlob')
  }
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

describe('prepareBusinessImageUpload', () => {
  it('passes through a supported image already below the safe upload target', async () => {
    const file = new File([new Uint8Array(1024)], 'small.png', { type: 'image/png' })

    await expect(prepareBusinessImageUpload(file)).resolves.toBe(file)
  })

  it('rejects unsupported input formats and source files larger than 5 MiB', async () => {
    const unsupported = new File([new Uint8Array(10)], 'image.gif', { type: 'image/gif' })
    const tooLarge = new File(
      [new Uint8Array(BUSINESS_IMAGE_SOURCE_MAX_BYTES + 1)],
      'large.jpg',
      { type: 'image/jpeg' },
    )

    await expect(prepareBusinessImageUpload(unsupported)).rejects.toThrow(/صيغة الصورة/)
    await expect(prepareBusinessImageUpload(tooLarge)).rejects.toThrow(/5MB/)
  })

  it('re-encodes a large raster image as WebP below the Vercel-safe request size', async () => {
    const bitmap = {
      width: 4000,
      height: 3000,
      close: vi.fn(),
    } as unknown as ImageBitmap
    const createBitmap = vi.fn().mockResolvedValue(bitmap)
    vi.stubGlobal('createImageBitmap', createBitmap)

    const drawImage = vi.fn()
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({
      clearRect: vi.fn(),
      drawImage,
    } as unknown as CanvasRenderingContext2D)

    Object.defineProperty(HTMLCanvasElement.prototype, 'toBlob', {
      configurable: true,
      writable: true,
      value: vi.fn((callback: BlobCallback) => {
        callback(new Blob([new Uint8Array(2048)], { type: 'image/webp' }))
      }),
    })

    const original = new File(
      [new Uint8Array(BUSINESS_IMAGE_UPLOAD_MAX_BYTES + 512)],
      'store-cover.jpg',
      { type: 'image/jpeg', lastModified: 123 },
    )

    const prepared = await prepareBusinessImageUpload(original)

    expect(createBitmap).toHaveBeenCalledWith(original)
    expect(drawImage).toHaveBeenCalledOnce()
    expect(prepared.name).toBe('store-cover.webp')
    expect(prepared.type).toBe('image/webp')
    expect(prepared.size).toBeLessThanOrEqual(3.75 * 1024 * 1024)
    expect(prepared.lastModified).toBe(123)
    expect(bitmap.close).toHaveBeenCalledOnce()
  })

  it('fails safely when the browser cannot produce a small WebP', async () => {
    const bitmap = {
      width: 4000,
      height: 3000,
      close: vi.fn(),
    } as unknown as ImageBitmap
    vi.stubGlobal('createImageBitmap', vi.fn().mockResolvedValue(bitmap))

    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({
      clearRect: vi.fn(),
      drawImage: vi.fn(),
    } as unknown as CanvasRenderingContext2D)

    Object.defineProperty(HTMLCanvasElement.prototype, 'toBlob', {
      configurable: true,
      writable: true,
      value: vi.fn((callback: BlobCallback) => {
        callback(new Blob([new Uint8Array(4 * 1024 * 1024)], { type: 'image/webp' }))
      }),
    })

    const original = new File(
      [new Uint8Array(BUSINESS_IMAGE_UPLOAD_MAX_BYTES + 512)],
      'large.png',
      { type: 'image/png' },
    )

    await expect(prepareBusinessImageUpload(original)).rejects.toThrow(/قلّل أبعادها/)
    expect(bitmap.close).toHaveBeenCalledOnce()
  })
})
