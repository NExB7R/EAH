const CLOUD_NAME_PATTERN = /^[A-Za-z0-9_-]{1,128}$/
const SAFE_PUBLIC_ID_SEGMENT = /^[A-Za-z0-9_-]{1,128}$/
const TRANSFORMATION_SEGMENT =
  /^(?:[a-z][a-z0-9]*_[A-Za-z0-9.,:+!@-]+)(?:,(?:[a-z][a-z0-9]*_[A-Za-z0-9.,:+!@-]+))*$/i

const PUBLIC_MEDIA_FOLDERS = new Set(['avatars', 'comments', 'businesses'])
const IMAGE_FORMATS = new Set(['jpg', 'jpeg', 'png', 'webp', 'avif', 'heic'])

/**
 * Extract an EAH-owned public image ID for a signed Cloudinary destroy request.
 * Private order assets use a separate authenticated-media deletion path.
 */
export function extractCloudinaryImagePublicId(
  rawUrl: string,
  cloudName: string,
): string | null {
  if (
    !rawUrl ||
    rawUrl.length > 2048 ||
    rawUrl !== rawUrl.trim() ||
    rawUrl.includes('?') ||
    rawUrl.includes('#') ||
    rawUrl.includes('%') ||
    rawUrl.includes('\\') ||
    !CLOUD_NAME_PATTERN.test(cloudName)
  ) {
    return null
  }

  let parsed: URL
  try {
    parsed = new URL(rawUrl)
  } catch {
    return null
  }

  if (
    parsed.protocol !== 'https:' ||
    parsed.hostname !== 'res.cloudinary.com' ||
    parsed.username ||
    parsed.password ||
    parsed.port ||
    parsed.search ||
    parsed.hash
  ) {
    return null
  }

  const pathSegments = parsed.pathname.split('/')
  if (
    pathSegments[0] !== '' ||
    pathSegments.slice(1).some((segment) => segment.length === 0)
  ) {
    return null
  }

  const segments = pathSegments.slice(1)
  if (
    segments.length < 6 ||
    segments[0] !== cloudName ||
    segments[1] !== 'image' ||
    segments[2] !== 'upload'
  ) {
    return null
  }

  const deliverySegments = segments.slice(3)
  const versionIndexes = deliverySegments
    .map((segment, index) => (/^v[1-9][0-9]{0,15}$/.test(segment) ? index : -1))
    .filter((index) => index >= 0)

  let publicIdSegments: string[]
  if (versionIndexes.length > 0) {
    if (versionIndexes.length !== 1) return null

    const versionIndex = versionIndexes[0]
    if (versionIndex === undefined) return null
    const versionSegment = deliverySegments[versionIndex]
    if (!versionSegment || !Number.isSafeInteger(Number(versionSegment.slice(1)))) {
      return null
    }
    const transformations = deliverySegments.slice(0, versionIndex)
    if (
      transformations.length > 8 ||
      transformations.some(
        (segment) =>
          segment.length > 256 || !TRANSFORMATION_SEGMENT.test(segment),
      )
    ) {
      return null
    }

    publicIdSegments = deliverySegments.slice(versionIndex + 1)
  } else {
    // Unversioned delivery URLs are supported only in their raw, untransformed
    // form. A transformation without a version makes the asset boundary unclear.
    publicIdSegments = deliverySegments
  }

  if (
    publicIdSegments.length < 3 ||
    publicIdSegments[0] !== 'eah' ||
    !PUBLIC_MEDIA_FOLDERS.has(publicIdSegments[1] ?? '') ||
    publicIdSegments.some((segment) => /^v[0-9]+$/.test(segment))
  ) {
    return null
  }

  const objectSegments = [...publicIdSegments]
  const filename = objectSegments[objectSegments.length - 1]
  if (!filename) return null

  const extensionIndex = filename.lastIndexOf('.')
  if (extensionIndex >= 0) {
    if (extensionIndex === 0) return null
    const extension = filename.slice(extensionIndex + 1).toLowerCase()
    if (!IMAGE_FORMATS.has(extension)) return null
    objectSegments[objectSegments.length - 1] = filename.slice(0, extensionIndex)
  }

  if (objectSegments.some((segment) => !SAFE_PUBLIC_ID_SEGMENT.test(segment))) {
    return null
  }

  return objectSegments.join('/')
}
