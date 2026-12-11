export type SocialShareLinks = { whatsapp: string; facebook: string; telegram: string; x: string; copyText: string; title: string; url: string }

function normalizeShareUrl(value: string): string | null {
  try {
    const url = new URL(value.trim())
    if ((url.protocol !== 'https:' && url.protocol !== 'http:') || !url.hostname || url.username || url.password) return null
    return url.toString()
  } catch { return null }
}

/** Build official web-share destinations. Instagram and TikTok use native sharing or copy fallback. */
export function buildSocialShareLinks(urlValue: string, titleValue: string): SocialShareLinks | null {
  const url = normalizeShareUrl(urlValue)
  if (!url) return null
  const title = titleValue.trim() || 'EAH'
  const encodedUrl = encodeURIComponent(url)
  const encodedTitle = encodeURIComponent(title)
  return {
    whatsapp: 'https://wa.me/?text=' + encodeURIComponent(title + '\n' + url),
    facebook: 'https://www.facebook.com/sharer/sharer.php?u=' + encodedUrl,
    telegram: 'https://t.me/share/url?url=' + encodedUrl + '&text=' + encodedTitle,
    x: 'https://twitter.com/intent/tweet?text=' + encodedTitle + '&url=' + encodedUrl,
    copyText: title + '\n' + url, title, url,
  }
}
