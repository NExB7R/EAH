import { extractCloudinaryImagePublicId } from '@/lib/cloudinary-delete-url'

/**
 * A comment may reference only an image uploaded into the current user's
 * public comment-media namespace in the configured Cloudinary account.
 * This keeps private order assets and another user's media out of public comments.
 */
export function isOwnedCommentImageUrl(
  rawUrl: string,
  ownerId: string,
  cloudName: string,
): boolean {
  if (!/^[A-Za-z0-9_-]{1,128}$/.test(ownerId)) return false

  const publicId = extractCloudinaryImagePublicId(rawUrl, cloudName)
  if (!publicId) return false

  const ownerPrefix = `eah/comments/${ownerId}/`
  return publicId.startsWith(ownerPrefix) && publicId.length > ownerPrefix.length
}
