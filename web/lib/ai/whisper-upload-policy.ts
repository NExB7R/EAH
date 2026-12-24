/**
 * Keep transient Whisper uploads below Vercel's 4.5 MB Function request cap.
 * Reserve 256 KiB for multipart framing and leave additional platform headroom.
 */
export const WHISPER_MAX_REQUEST_BYTES = 4 * 1024 * 1024
export const WHISPER_MAX_AUDIO_BYTES = WHISPER_MAX_REQUEST_BYTES - 256 * 1024

export function isWhisperRequestWithinLimit(contentLength: string | null): boolean {
  if (contentLength === null) return true

  const normalized = contentLength.trim()
  if (!/^\d+$/.test(normalized)) return false

  const bytes = Number(normalized)
  return Number.isSafeInteger(bytes) && bytes >= 0 && bytes <= WHISPER_MAX_REQUEST_BYTES
}

export function isWhisperAudioWithinLimit(size: number): boolean {
  return Number.isSafeInteger(size) && size >= 0 && size <= WHISPER_MAX_AUDIO_BYTES
}
