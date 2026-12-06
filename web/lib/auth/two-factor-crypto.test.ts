import { beforeEach, describe, expect, it, vi } from 'vitest'
import { decryptTwoFactorSecret, encryptTwoFactorSecret } from './two-factor-crypto'

vi.mock('server-only', () => ({}))

const KEY = '0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef'
const WRONG_KEY = 'abcdef0123456789abcdef0123456789abcdef0123456789abcdef0123456789'

describe('two-factor secret encryption', () => {
  beforeEach(() => {
    vi.stubEnv('EAH_2FA_ENCRYPTION_KEY', KEY)
  })

  it('encrypts a TOTP secret without storing its plaintext representation', () => {
    const envelope = encryptTwoFactorSecret('JBSWY3DPEHPK3PXP')

    expect(envelope).toMatch(/^v1\./)
    expect(envelope).not.toContain('JBSWY3DPEHPK3PXP')
    expect(decryptTwoFactorSecret(envelope)).toBe('JBSWY3DPEHPK3PXP')
  })

  it('uses a fresh initialization vector for every encryption', () => {
    const first = encryptTwoFactorSecret('JBSWY3DPEHPK3PXP')
    const second = encryptTwoFactorSecret('JBSWY3DPEHPK3PXP')

    expect(first).not.toBe(second)
    expect(decryptTwoFactorSecret(first)).toBe('JBSWY3DPEHPK3PXP')
    expect(decryptTwoFactorSecret(second)).toBe('JBSWY3DPEHPK3PXP')
  })

  it('rejects a wrong encryption key', () => {
    const envelope = encryptTwoFactorSecret('JBSWY3DPEHPK3PXP')
    expect(() => decryptTwoFactorSecret(envelope, WRONG_KEY)).toThrow()
  })

  it('rejects tampered ciphertext and malformed envelopes', () => {
    const envelope = encryptTwoFactorSecret('JBSWY3DPEHPK3PXP')
    const parts = envelope.split('.')
    parts[3] = parts[3]?.replace(/^./, parts[3]?.startsWith('A') ? 'B' : 'A') ?? ''
    expect(() => decryptTwoFactorSecret(parts.join('.'))).toThrow()
    expect(() => decryptTwoFactorSecret('plaintext-secret')).toThrow()
  })

  it('requires a valid 32-byte hex key', () => {
    vi.stubEnv('EAH_2FA_ENCRYPTION_KEY', '')
    expect(() => encryptTwoFactorSecret('JBSWY3DPEHPK3PXP')).toThrow(
      'EAH_2FA_ENCRYPTION_KEY must be a 32-byte hex key',
    )
  })
})
