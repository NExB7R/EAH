export type OrderVoiceMime = 'audio/webm' | 'audio/mp4' | 'audio/ogg' | 'audio/mpeg' | 'audio/m4a'

export type OrderVoiceFormat = {
  mimeType: OrderVoiceMime
  extension: 'webm' | 'mp4' | 'ogg' | 'mp3' | 'm4a'
}

/**
 * Validate the declared audio type against the actual container signature.
 * This is deliberately a small allow-list for the formats accepted by EAH.
 */
export function detectOrderVoiceFormat(
  bytes: Uint8Array,
  declaredMime: string,
): OrderVoiceFormat | null {
  if (bytes.length < 4) return null

  const ascii = (start: number, end: number) =>
    String.fromCharCode(...bytes.subarray(start, Math.min(end, bytes.length)))
  const has = (value: string, start = 0, end = bytes.length) =>
    ascii(start, end).includes(value)

  if (
    declaredMime === 'audio/webm' &&
    bytes[0] === 0x1a &&
    bytes[1] === 0x45 &&
    bytes[2] === 0xdf &&
    bytes[3] === 0xa3
  ) {
    return { mimeType: 'audio/webm', extension: 'webm' }
  }

  if (declaredMime === 'audio/ogg' && has('OggS', 0, 4)) {
    return { mimeType: 'audio/ogg', extension: 'ogg' }
  }

  if (
    declaredMime === 'audio/mpeg' &&
    (has('ID3', 0, 3) || (bytes[0] === 0xff && (bytes[1]! & 0xe0) === 0xe0))
  ) {
    return { mimeType: 'audio/mpeg', extension: 'mp3' }
  }

  const isIsoBaseMedia = bytes.length >= 12 && has('ftyp', 4, 8)
  const brands = isIsoBaseMedia ? ascii(8, Math.min(32, bytes.length)) : ''
  const allowedMp4Brand = ['M4A ', 'isom', 'iso2', 'mp41', 'mp42', '3gp4', '3gp5'].some(
    (brand) => brands.includes(brand),
  )
  if (
    isIsoBaseMedia &&
    allowedMp4Brand &&
    (declaredMime === 'audio/mp4' || declaredMime === 'audio/m4a')
  ) {
    return {
      mimeType: declaredMime,
      extension: declaredMime === 'audio/m4a' ? 'm4a' : 'mp4',
    }
  }

  return null
}
