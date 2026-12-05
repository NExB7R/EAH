import crypto from 'node:crypto'

export type AuthenticatedOrderAssetInput = {
  cloudName: string
  resourceType: 'image' | 'video'
  publicId: string
  version: number
  format: string
  apiSecret: string
}

export type ParsedAuthenticatedOrderAsset = {
  resourceType: 'image' | 'video'
  publicId: string
  version: number
  format: string
}

const IMAGE_FORMATS = new Set(['jpg', 'jpeg', 'png', 'webp', 'avif', 'heic'])
const VOICE_FORMATS = new Set(['webm', 'mp4', 'm4a', 'ogg', 'mp3', 'aac', 'wav'])

export function signCloudinaryDeliveryPath(path: string, apiSecret: string): string {
  if (!path || path.startsWith('/') || path.includes('..') || !apiSecret) {
    throw new Error('Invalid Cloudinary delivery signature input')
  }

  return crypto
    .createHash('sha1')
    .update(path + apiSecret)
    .digest('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .slice(0, 8)
}

function safeSegment(value: string): boolean {
  return /^[A-Za-z0-9_-]+$/.test(value)
}

export function createAuthenticatedOrderAssetUrl(input: AuthenticatedOrderAssetInput): string {
  const { cloudName, resourceType, publicId, version, format, apiSecret } = input
  const segments = publicId.split('/')
  const allowedFormats = resourceType === 'image' ? IMAGE_FORMATS : VOICE_FORMATS
  const normalizedFormat = format.toLowerCase()

  if (
    !/^[A-Za-z0-9_-]{1,128}$/.test(cloudName) ||
    (resourceType !== 'image' && resourceType !== 'video') ||
    !Number.isSafeInteger(version) ||
    version <= 0 ||
    !allowedFormats.has(normalizedFormat) ||
    segments.length < 3 ||
    segments[0] !== 'eah' ||
    segments[1] !== 'orders' ||
    segments.some((segment) => !safeSegment(segment)) ||
    !apiSecret
  ) {
    throw new Error('Invalid authenticated order asset metadata')
  }

  const signedPath = `v${version}/${publicId}.${normalizedFormat}`
  const signature = signCloudinaryDeliveryPath(signedPath, apiSecret)
  return `https://res.cloudinary.com/${cloudName}/${resourceType}/authenticated/s--${signature}--/${signedPath}`
}

export function parseAuthenticatedOrderAssetUrl(
  rawUrl: string,
  kind: 'image' | 'voice',
  cloudName: string,
  apiSecret: string,
): ParsedAuthenticatedOrderAsset | null {
  if (!rawUrl || !/^[A-Za-z0-9_-]{1,128}$/.test(cloudName) || !apiSecret) return null

  try {
    const url = new URL(rawUrl)
    if (
      url.protocol !== 'https:' ||
      url.hostname !== 'res.cloudinary.com' ||
      url.username ||
      url.password ||
      url.port ||
      url.search ||
      url.hash
    ) return null

    const parts = url.pathname.split('/').filter(Boolean)
    const resourceType = kind === 'voice' ? 'video' : 'image'
    if (
      parts[0] !== cloudName ||
      parts[1] !== resourceType ||
      parts[2] !== 'authenticated' ||
      !/^s--[A-Za-z0-9_-]{8}--$/.test(parts[3] ?? '') ||
      !/^v[1-9]\d*$/.test(parts[4] ?? '')
    ) return null

    const assetSegments = parts.slice(5)
    if (
      assetSegments.length < 3 ||
      assetSegments[0] !== 'eah' ||
      assetSegments[1] !== 'orders' ||
      assetSegments.some((segment) => !safeSegment(segment))
    ) return null

    const filename = assetSegments[assetSegments.length - 1]!
    const extensionIndex = filename.lastIndexOf('.')
    if (extensionIndex <= 0) return null
    const format = filename.slice(extensionIndex + 1).toLowerCase()
    const publicId = [...assetSegments.slice(0, -1), filename.slice(0, extensionIndex)].join('/')
    const allowedFormats = resourceType === 'image' ? IMAGE_FORMATS : VOICE_FORMATS
    if (!allowedFormats.has(format)) return null

    const signedPath = parts.slice(4).join('/')
    const expectedSignature = Buffer.from(signCloudinaryDeliveryPath(signedPath, apiSecret))
    const suppliedSignature = Buffer.from(parts[3]!.slice(3, -2))
    if (
      expectedSignature.length !== suppliedSignature.length ||
      !crypto.timingSafeEqual(expectedSignature, suppliedSignature)
    ) return null

    return { resourceType, publicId, version: Number(parts[4]!.slice(1)), format }
  } catch {
    return null
  }
}

export function isAuthenticatedOrderAssetUrl(
  url: string,
  kind: 'image' | 'voice',
  cloudName: string,
  apiSecret: string,
): boolean {
  return parseAuthenticatedOrderAssetUrl(url, kind, cloudName, apiSecret) !== null
}
