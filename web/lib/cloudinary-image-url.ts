/**
 * Add a bounded Cloudinary delivery transform to public image/upload URLs.
 *
 * Only the public upload delivery type is modified. Authenticated/private
 * assets, other providers, local paths and URLs with existing transforms are
 * returned unchanged so signed/private media URLs are never rewritten.
 */
export function getPublicCloudinaryImageUrl(
  rawUrl: string | null | undefined,
  requestedWidth = 1200,
): string | null {
  if (!rawUrl) return null;

  let url: URL;
  try {
    url = new URL(rawUrl);
  } catch {
    return rawUrl;
  }

  if (
    url.protocol !== 'https:' ||
    url.hostname.toLowerCase() !== 'res.cloudinary.com' ||
    url.username ||
    url.password ||
    url.port
  ) {
    return rawUrl;
  }

  const segments = url.pathname.split('/').filter(Boolean);
  if (
    segments.length < 4 ||
    !/^[a-z0-9_-]+$/i.test(segments[0] ?? '') ||
    segments[1] !== 'image' ||
    segments[2] !== 'upload'
  ) {
    return rawUrl;
  }

  const assetSegments = segments.slice(3);
  if (assetSegments.length === 0) return rawUrl;

  const versionIndex = assetSegments.findIndex((segment) => /^v\d+$/.test(segment));
  // A transform before the version, or a transform-first unversioned URL,
  // means Cloudinary is already delivering a derived asset. Do not stack.
  if (versionIndex > 0) return rawUrl;
  if (versionIndex === -1 && isCloudinaryTransformation(assetSegments[0] ?? '')) {
    return rawUrl;
  }
  if (versionIndex === 0 && assetSegments.length < 2) return rawUrl;

  const safeWidth = Math.max(
    32,
    Math.min(2400, Math.round(Number.isFinite(requestedWidth) ? requestedWidth : 1200)),
  );
  segments.splice(3, 0, `w_${safeWidth},c_limit,f_auto,q_auto`);
  url.pathname = `/${segments.join('/')}`;

  return url.href;
}

function isCloudinaryTransformation(segment: string): boolean {
  return (
    segment.includes(',') ||
    /^(?:a|b|c|d|e|f|fl|g|h|if|ki|l|o|q|r|t|u|vc|w|x|y|z)_/i.test(segment)
  );
}
