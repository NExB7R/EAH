import { describe, expect, it } from 'vitest'
import { getPublicCloudinaryImageUrl } from './cloudinary-image-url'

describe('getPublicCloudinaryImageUrl', () => {
  it('adds a bounded responsive transform before a versioned public asset', () => {
    expect(
      getPublicCloudinaryImageUrl(
        'https://res.cloudinary.com/eah/image/upload/v1723456789/eah/businesses/shop/cover.jpg',
        720,
      ),
    ).toBe(
      'https://res.cloudinary.com/eah/image/upload/w_720,c_limit,f_auto,q_auto/v1723456789/eah/businesses/shop/cover.jpg',
    )
  })

  it('optimizes unversioned public assets', () => {
    expect(
      getPublicCloudinaryImageUrl(
        'https://res.cloudinary.com/eah/image/upload/eah/businesses/shop/gallery.webp',
        480,
      ),
    ).toBe(
      'https://res.cloudinary.com/eah/image/upload/w_480,c_limit,f_auto,q_auto/eah/businesses/shop/gallery.webp',
    )
  })

  it('does not stack a transform on versioned or unversioned transformed URLs', () => {
    const versioned =
      'https://res.cloudinary.com/eah/image/upload/w_300,c_limit,f_auto,q_auto/v12/eah/cover.jpg'
    const unversioned = 'https://res.cloudinary.com/eah/image/upload/t_card/eah/cover.jpg'

    expect(getPublicCloudinaryImageUrl(versioned, 640)).toBe(versioned)
    expect(getPublicCloudinaryImageUrl(unversioned, 640)).toBe(unversioned)
  })

  it('leaves authenticated, private and non-image delivery URLs unchanged', () => {
    const urls = [
      'https://res.cloudinary.com/eah/image/authenticated/v12/eah/orders/private.jpg',
      'https://res.cloudinary.com/eah/image/private/v12/eah/private.jpg',
      'https://res.cloudinary.com/eah/video/upload/v12/eah/video.mp4',
      'https://res.cloudinary.com/eah/raw/upload/v12/eah/file.bin',
    ]

    for (const url of urls) {
      expect(getPublicCloudinaryImageUrl(url, 640)).toBe(url)
    }
  })

  it('leaves other providers and unsafe or malformed URLs unchanged', () => {
    const urls = [
      'https://cdn.example.com/photo.jpg',
      'http://res.cloudinary.com/eah/image/upload/v12/eah/photo.jpg',
      'https://user:secret@res.cloudinary.com/eah/image/upload/v12/eah/photo.jpg',
      'https://res.cloudinary.com.attacker.example/eah/image/upload/v12/eah/photo.jpg',
      '/local/photo.webp',
      'not-a-url',
    ]

    for (const url of urls) {
      expect(getPublicCloudinaryImageUrl(url, 640)).toBe(url)
    }
  })

  it('clamps the requested width and defaults invalid widths safely', () => {
    const url = 'https://res.cloudinary.com/eah/image/upload/v12/eah/photo.jpg'

    expect(getPublicCloudinaryImageUrl(url, 9999)).toContain('/w_2400,c_limit,f_auto,q_auto/')
    expect(getPublicCloudinaryImageUrl(url, 1)).toContain('/w_32,c_limit,f_auto,q_auto/')
    expect(getPublicCloudinaryImageUrl(url, Number.NaN)).toContain(
      '/w_1200,c_limit,f_auto,q_auto/',
    )
  })
})
