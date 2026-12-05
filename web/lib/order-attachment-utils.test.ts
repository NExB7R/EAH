import { describe, expect, it } from 'vitest'
import { detectOrderVoiceFormat } from './order-attachment-utils'

describe('detectOrderVoiceFormat', () => {
  it('accepts WebM only when the EBML signature matches', () => {
    expect(
      detectOrderVoiceFormat(Uint8Array.from([0x1a, 0x45, 0xdf, 0xa3, 0x00]), 'audio/webm'),
    ).toEqual({ mimeType: 'audio/webm', extension: 'webm' })
    expect(
      detectOrderVoiceFormat(Uint8Array.from([0x1a, 0x45, 0xdf, 0xa3, 0x00]), 'audio/ogg'),
    ).toBeNull()
  })

  it('accepts Ogg and MP3 signatures', () => {
    expect(detectOrderVoiceFormat(new TextEncoder().encode('OggS\u0000'), 'audio/ogg')).toEqual({
      mimeType: 'audio/ogg',
      extension: 'ogg',
    })
    expect(detectOrderVoiceFormat(new TextEncoder().encode('ID3\u0004'), 'audio/mpeg')).toEqual({
      mimeType: 'audio/mpeg',
      extension: 'mp3',
    })
  })

  it('accepts audio MP4 containers with known brands', () => {
    const bytes = new Uint8Array(16)
    bytes.set(new TextEncoder().encode('ftyp'), 4)
    bytes.set(new TextEncoder().encode('M4A '), 8)
    expect(detectOrderVoiceFormat(bytes, 'audio/mp4')).toEqual({
      mimeType: 'audio/mp4',
      extension: 'mp4',
    })
    expect(detectOrderVoiceFormat(bytes, 'audio/m4a')).toEqual({
      mimeType: 'audio/m4a',
      extension: 'm4a',
    })
  })

  it('rejects empty, malformed, unsupported and spoofed content', () => {
    expect(detectOrderVoiceFormat(new Uint8Array(), 'audio/webm')).toBeNull()
    expect(detectOrderVoiceFormat(new TextEncoder().encode('<script>'), 'audio/webm')).toBeNull()
    expect(detectOrderVoiceFormat(new TextEncoder().encode('OggS'), 'audio/webm')).toBeNull()
    expect(detectOrderVoiceFormat(new TextEncoder().encode('ID3'), 'audio/mpeg')).toBeNull()
  })
})
