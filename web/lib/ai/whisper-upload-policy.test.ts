import { describe, expect, it } from 'vitest'
import {
  isWhisperAudioWithinLimit,
  isWhisperRequestWithinLimit,
  WHISPER_MAX_AUDIO_BYTES,
  WHISPER_MAX_REQUEST_BYTES,
} from './whisper-upload-policy'

describe('Whisper upload request limits', () => {
  it('allows requests up to the conservative 4 MiB body ceiling', () => {
    expect(isWhisperRequestWithinLimit(String(WHISPER_MAX_REQUEST_BYTES))).toBe(true)
    expect(isWhisperRequestWithinLimit(String(WHISPER_MAX_REQUEST_BYTES - 1))).toBe(true)
    expect(isWhisperRequestWithinLimit(' 1024 ')).toBe(true)
  })

  it('rejects requests above the body ceiling and malformed lengths', () => {
    for (const value of [
      String(WHISPER_MAX_REQUEST_BYTES + 1),
      '-1',
      '1.5',
      '1e6',
      '0x10',
      '+10',
      '1,000',
      'not-a-number',
      '',
    ]) {
      expect(isWhisperRequestWithinLimit(value)).toBe(false)
    }
  })

  it('allows a missing content length when the platform does not provide one', () => {
    expect(isWhisperRequestWithinLimit(null)).toBe(true)
  })

  it('keeps the audio file below the body ceiling to reserve multipart overhead', () => {
    expect(isWhisperAudioWithinLimit(WHISPER_MAX_AUDIO_BYTES)).toBe(true)
    expect(isWhisperAudioWithinLimit(WHISPER_MAX_AUDIO_BYTES + 1)).toBe(false)
    expect(WHISPER_MAX_AUDIO_BYTES).toBeLessThan(WHISPER_MAX_REQUEST_BYTES)
  })

  it('rejects negative, fractional and non-finite audio sizes', () => {
    for (const size of [-1, 1.5, Number.NaN, Number.POSITIVE_INFINITY]) {
      expect(isWhisperAudioWithinLimit(size)).toBe(false)
    }
  })
})
