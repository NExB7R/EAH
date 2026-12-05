import 'server-only'

import { isValidOrderAttachmentUrl } from '@/lib/order-attachment-security'
import type { OrderAttachmentPreview } from '@/lib/types/order-attachments'

const MAX_ATTACHMENT_BYTES = 5 * 1024 * 1024
const IMAGE_MIMES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/avif'])
const VOICE_MIMES = new Set(['audio/webm', 'audio/mp4', 'audio/ogg', 'audio/mpeg', 'audio/m4a'])

export function toOrderAttachmentPreviews(value: unknown): OrderAttachmentPreview[] {
  if (!Array.isArray(value)) return []

  return value.slice(0, 5).flatMap((candidate): OrderAttachmentPreview[] => {
    if (!candidate || typeof candidate !== 'object') return []
    const item = candidate as {
      type?: unknown
      url?: unknown
      size?: unknown
      mime?: unknown
      duration_sec?: unknown
    }

    if (
      (item.type !== 'image' && item.type !== 'voice') ||
      typeof item.url !== 'string' ||
      typeof item.size !== 'number' ||
      !Number.isSafeInteger(item.size) ||
      item.size <= 0 ||
      item.size > MAX_ATTACHMENT_BYTES ||
      typeof item.mime !== 'string' ||
      !isValidOrderAttachmentUrl(item.url, item.type)
    ) return []

    const allowedMimes = item.type === 'image' ? IMAGE_MIMES : VOICE_MIMES
    if (!allowedMimes.has(item.mime)) return []

    if (item.type === 'voice') {
      if (
        typeof item.duration_sec !== 'number' ||
        !Number.isFinite(item.duration_sec) ||
        item.duration_sec <= 0 ||
        item.duration_sec > 60
      ) return []
      return [{
        type: 'voice',
        size: item.size,
        mime: item.mime,
        duration_sec: item.duration_sec,
      }]
    }

    return [{ type: 'image', size: item.size, mime: item.mime }]
  })
}
