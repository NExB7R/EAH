import { describe, expect, it } from 'vitest'
import { extractCloudinaryImagePublicId } from './cloudinary-delete-url'

const CLOUD_NAME = 'eah-example'

describe('extractCloudinaryImagePublicId', () => {
  it('extracts an EAH avatar from a versioned upload URL', () => {
    expect(
      extractCloudinaryImagePublicId(
        'https://res.cloudinary.com/eah-example/image/upload/v1723456789/eah/avatars/user_123.webp',
        CLOUD_NAME,
      ),
    ).toBe('eah/avatars/user_123')
  })

  it('supports versioned URLs with Cloudinary transformations before the version', () => {
    expect(
      extractCloudinaryImagePublicId(
        'https://res.cloudinary.com/eah-example/image/upload/w_64,h_64,c_fill,g_face,f_auto,q_auto/v1723456789/eah/avatars/user_123.webp',
        CLOUD_NAME,
      ),
    ).toBe('eah/avatars/user_123')
  })

  it('supports raw unversioned EAH public image URLs', () => {
    expect(
      extractCloudinaryImagePublicId(
        'https://res.cloudinary.com/eah-example/image/upload/eah/businesses/business_123/gallery_1.jpg',
        CLOUD_NAME,
      ),
    ).toBe('eah/businesses/business_123/gallery_1')
  })

  it('accepts only the public EAH media namespaces', () => {
    for (const folder of ['avatars', 'comments', 'businesses']) {
      expect(
        extractCloudinaryImagePublicId(
          `https://res.cloudinary.com/eah-example/image/upload/v12/eah/${folder}/asset.png`,
          CLOUD_NAME,
        ),
      ).toBe(`eah/${folder}/asset`)
    }

    for (const folder of ['orders', 'backups', 'other']) {
      expect(
        extractCloudinaryImagePublicId(
          `https://res.cloudinary.com/eah-example/image/upload/v12/eah/${folder}/asset.png`,
          CLOUD_NAME,
        ),
      ).toBeNull()
    }
  })

  it('rejects a different Cloudinary account or unexpected URL host', () => {
    const urls = [
      'https://res.cloudinary.com/another-cloud/image/upload/v12/eah/avatars/user.png',
      'https://res.cloudinary.com.attacker.example/eah-example/image/upload/v12/eah/avatars/user.png',
      'https://attacker.example/eah-example/image/upload/v12/eah/avatars/user.png',
      'https://res.cloudinary.com/eah-example.evil/image/upload/v12/eah/avatars/user.png',
    ]

    for (const url of urls) {
      expect(extractCloudinaryImagePublicId(url, CLOUD_NAME)).toBeNull()
    }
  })

  it('rejects non-image resources and authenticated order media', () => {
    const urls = [
      'https://res.cloudinary.com/eah-example/video/upload/v12/eah/avatars/user.mp4',
      'https://res.cloudinary.com/eah-example/raw/upload/v12/eah/avatars/user.png',
      'https://res.cloudinary.com/eah-example/image/authenticated/v12/eah/orders/file.png',
    ]

    for (const url of urls) {
      expect(extractCloudinaryImagePublicId(url, CLOUD_NAME)).toBeNull()
    }
  })

  it('rejects insecure URLs, credentials and unexpected ports', () => {
    const urls = [
      'http://res.cloudinary.com/eah-example/image/upload/v12/eah/avatars/user.png',
      'https://user@res.cloudinary.com/eah-example/image/upload/v12/eah/avatars/user.png',
      'https://user:secret@res.cloudinary.com/eah-example/image/upload/v12/eah/avatars/user.png',
      'https://res.cloudinary.com:444/eah-example/image/upload/v12/eah/avatars/user.png',
    ]

    for (const url of urls) {
      expect(extractCloudinaryImagePublicId(url, CLOUD_NAME)).toBeNull()
    }
  })

  it('rejects query strings, fragments, encoded paths and traversal', () => {
    const urls = [
      'https://res.cloudinary.com/eah-example/image/upload/v12/eah/avatars/user.png?raw=1',
      'https://res.cloudinary.com/eah-example/image/upload/v12/eah/avatars/user.png#fragment',
      'https://res.cloudinary.com/eah-example/image/upload/v12/eah/avatars/%2e%2e/user.png',
      'https://res.cloudinary.com/eah-example/image/upload/v12/eah/avatars/../user.png',
      'https://res.cloudinary.com/eah-example/evil/image/upload/v12/eah/avatars/user.png',
      'https://res.cloudinary.com/eah-example/image/upload/v12/other/avatars/user.png',
      'https://res.cloudinary.com/eah-example/image/upload/w_64/eah/avatars/user.png',
    ]

    for (const url of urls) {
      expect(extractCloudinaryImagePublicId(url, CLOUD_NAME)).toBeNull()
    }
  })

  it('rejects malformed namespaces, extensions and path segments', () => {
    const urls = [
      'https://res.cloudinary.com/eah-example/image/upload/v12/eah/avatars',
      'https://res.cloudinary.com/eah-example/image/upload/v12/eah/orders/voice.webm',
      'https://res.cloudinary.com/eah-example/image/upload/v12/eah/avatars/.hidden.png',
      'https://res.cloudinary.com/eah-example/image/upload/v12/eah/avatars/user.svg',
      'https://res.cloudinary.com/eah-example/image/upload/v12/eah/avatars/user..png',
      'https://res.cloudinary.com/eah-example/image/upload/v12/eah//avatars/user.png',
    ]

    for (const url of urls) {
      expect(extractCloudinaryImagePublicId(url, CLOUD_NAME)).toBeNull()
    }
  })

  it('requires a configured, well-formed Cloudinary account name', () => {
    const url =
      'https://res.cloudinary.com/eah-example/image/upload/v12/eah/avatars/user.png'

    for (const cloudName of ['', 'eah.example', 'eah/example', 'eah example']) {
      expect(extractCloudinaryImagePublicId(url, cloudName)).toBeNull()
    }
  })
})
