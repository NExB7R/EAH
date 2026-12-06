import 'server-only'

import { createCipheriv, createDecipheriv, randomBytes } from 'node:crypto'

const ENVELOPE_VERSION = 'v1'
const IV_BYTES = 12
const TAG_BYTES = 16

function readEncryptionKey(value = process.env.EAH_2FA_ENCRYPTION_KEY): Buffer {
  if (!value || !/^[a-f0-9]{64}$/i.test(value)) {
    throw new Error('EAH_2FA_ENCRYPTION_KEY must be a 32-byte hex key')
  }

  const key = Buffer.from(value, 'hex')
  if (key.length !== 32) {
    throw new Error('EAH_2FA_ENCRYPTION_KEY must be a 32-byte hex key')
  }
  return key
}

export function encryptTwoFactorSecret(
  secret: string,
  keyHex = process.env.EAH_2FA_ENCRYPTION_KEY,
): string {
  if (!secret || secret.length > 256) {
    throw new Error('Invalid two-factor secret payload')
  }

  const key = readEncryptionKey(keyHex)
  const iv = randomBytes(IV_BYTES)
  const cipher = createCipheriv('aes-256-gcm', key, iv)
  const ciphertext = Buffer.concat([cipher.update(secret, 'utf8'), cipher.final()])
  const tag = cipher.getAuthTag()

  return [
    ENVELOPE_VERSION,
    iv.toString('base64url'),
    tag.toString('base64url'),
    ciphertext.toString('base64url'),
  ].join('.')
}

export function decryptTwoFactorSecret(
  envelope: string,
  keyHex = process.env.EAH_2FA_ENCRYPTION_KEY,
): string {
  const key = readEncryptionKey(keyHex)
  const parts = envelope.split('.')
  if (parts.length !== 4 || parts[0] !== ENVELOPE_VERSION) {
    throw new Error('Unsupported two-factor secret envelope')
  }

  const [, ivEncoded, tagEncoded, ciphertextEncoded] = parts
  if (
    !ivEncoded ||
    !tagEncoded ||
    !ciphertextEncoded ||
    !/^[A-Za-z0-9_-]+$/.test(ivEncoded) ||
    !/^[A-Za-z0-9_-]+$/.test(tagEncoded) ||
    !/^[A-Za-z0-9_-]+$/.test(ciphertextEncoded)
  ) {
    throw new Error('Invalid two-factor secret envelope')
  }

  const iv = Buffer.from(ivEncoded, 'base64url')
  const tag = Buffer.from(tagEncoded, 'base64url')
  const ciphertext = Buffer.from(ciphertextEncoded, 'base64url')
  if (iv.length !== IV_BYTES || tag.length !== TAG_BYTES || ciphertext.length === 0) {
    throw new Error('Invalid two-factor secret envelope')
  }

  const decipher = createDecipheriv('aes-256-gcm', key, iv)
  decipher.setAuthTag(tag)
  return Buffer.concat([decipher.update(ciphertext), decipher.final()]).toString('utf8')
}
