import { describe, expect, it } from 'vitest'
import { buildSocialShareLinks } from './social-share'

describe('buildSocialShareLinks', () => {
  it('creates correctly encoded web-share destinations', () => {
    const normalizedUrl = new URL('https://eah.example/businesses/مطعم-1').toString()
    const result = buildSocialShareLinks(normalizedUrl, 'مطعم البيت')
    expect(result).not.toBeNull()
    expect(result?.whatsapp).toContain('https://wa.me/?text=')
    expect(result?.whatsapp).toContain(encodeURIComponent('مطعم البيت'))
    expect(result?.facebook).toBe('https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(normalizedUrl))
    expect(result?.telegram).toContain('https://t.me/share/url?url=')
    expect(result?.x).toContain('https://twitter.com/intent/tweet?text=')
    expect(result?.copyText).toBe('مطعم البيت\n' + normalizedUrl)
  })
  it('rejects unsafe, relative, and credential-bearing URLs', () => {
    expect(buildSocialShareLinks('javascript:alert(1)', 'EAH')).toBeNull()
    expect(buildSocialShareLinks('//eah.example/path', 'EAH')).toBeNull()
    expect(buildSocialShareLinks('https://user:pass@eah.example', 'EAH')).toBeNull()
    expect(buildSocialShareLinks('/businesses/test', 'EAH')).toBeNull()
  })
  it('uses a fallback title when the title is empty', () => {
    expect(buildSocialShareLinks('https://eah.example/', ' ')?.title).toBe('EAH')
  })
})
