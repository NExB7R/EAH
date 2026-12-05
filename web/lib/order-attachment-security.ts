import 'server-only'

import { createHmac, timingSafeEqual } from 'node:crypto'
import { isAuthenticatedOrderAssetUrl } from '@/lib/cloudinary-authenticated-url'

export type OrderAttachmentKind = 'image' | 'voice'

export type OrderAttachmentProofInput = {
  userId: string
  url: string
  size: number
  mime: string
  kind: OrderAttachmentKind
  durationSec?: number
}

type ProofPayload = OrderAttachmentProofInput & {
  v: 1
  issuedAt: number
  expiresAt: number
}

const MAX_ATTACHMENT_BYTES = 5 * 1024 * 1024
const PROOF_TTL_SECONDS = 2 * 60 * 60

const IMAGE_MIMES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/heic',
  'image/avif',
])
const VOICE_MIMES = new Set([
  'audio/webm',
  'audio/mp4',
  'audio/ogg',
  'audio/mpeg',
  'audio/m4a',
])

function getSigningSecret(): string | null {
  return process.env.CLOUDINARY_API_SECRET?.trim() || null
}

export function isValidOrderAttachmentUrl(urlValue: string, kind: OrderAttachmentKind): boolean {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME?.trim()
  const apiSecret = getSigningSecret()
  return !!cloudName && !!apiSecret &&
    isAuthenticatedOrderAssetUrl(urlValue, kind, cloudName, apiSecret)
}

function isValidInput(input: OrderAttachmentProofInput): boolean {
  if (
    !input.userId ||
    !Number.isSafeInteger(input.size) ||
    input.size <= 0 ||
    input.size > MAX_ATTACHMENT_BYTES ||
    !isValidOrderAttachmentUrl(input.url, input.kind)
  ) {
    return false
  }

  if (input.kind === 'image') {
    return IMAGE_MIMES.has(input.mime) && input.durationSec === undefined
  }

  return (
    VOICE_MIMES.has(input.mime) &&
    typeof input.durationSec === 'number' &&
    Number.isFinite(input.durationSec) &&
    input.durationSec > 0 &&
    input.durationSec <= 60
  )
}

export function createOrderAttachmentProof(input: OrderAttachmentProofInput): string {
  const secret = getSigningSecret()
  if (!secret || !isValidInput(input)) {
    throw new Error('Order attachment proof could not be issued')
  }

  const issuedAt = Math.floor(Date.now() / 1000)
  const payload: ProofPayload = {
    ...input,
    v: 1,
    issuedAt,
    expiresAt: issuedAt + PROOF_TTL_SECONDS,
  }
  const encoded = Buffer.from(JSON.stringify(payload)).toString('base64url')
  const signature = createHmac('sha256', secret).update(encoded).digest('base64url')
  return `${encoded}.${signature}`
}

export function verifyOrderAttachmentProof(
  input: OrderAttachmentProofInput,
  proof: string,
): boolean {
  const secret = getSigningSecret()
  if (!secret || !proof || !isValidInput(input)) return false

  const parts = proof.split('.')
  if (parts.length !== 2) return false
  const [encoded, suppliedSignature] = parts
  if (!encoded || !suppliedSignature) return false

  let suppliedPayload: ProofPayload
  try {
    suppliedPayload = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as ProofPayload
  } catch {
    return false
  }

  const now = Math.floor(Date.now() / 1000)
  if (
    suppliedPayload.v !== 1 ||
    !Number.isSafeInteger(suppliedPayload.issuedAt) ||
    !Number.isSafeInteger(suppliedPayload.expiresAt) ||
    suppliedPayload.issuedAt > now + 60 ||
    suppliedPayload.expiresAt <= now ||
    suppliedPayload.expiresAt - suppliedPayload.issuedAt > PROOF_TTL_SECONDS
  ) {
    return false
  }

  const expectedSignature = createHmac('sha256', secret).update(encoded).digest()
  let actualSignature: Buffer
  try {
    actualSignature = Buffer.from(suppliedSignature, 'base64url')
  } catch {
    return false
  }
  if (actualSignature.length !== expectedSignature.length) return false
  if (!timingSafeEqual(expectedSignature, actualSignature)) return false

  return (
    suppliedPayload.userId === input.userId &&
    suppliedPayload.url === input.url &&
    suppliedPayload.size === input.size &&
    suppliedPayload.mime === input.mime &&
    suppliedPayload.kind === input.kind &&
    suppliedPayload.durationSec === input.durationSec
  )
}
