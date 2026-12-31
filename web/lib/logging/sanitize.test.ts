import { describe, expect, it } from 'vitest'
import { redactLogText, sanitizeLogMetadata, sanitizeLogPayload } from './sanitize'

describe('system log redaction', () => {
  it('removes credentials and common private values from messages and stack traces', () => {
    const value = [
      'Authorization: Bearer my-private-access-token-123456',
      'Authorization: Bearer abc.def',
      'api_key=super-secret-key',
      'refresh_token="refresh-secret"',
      'token=plain-token-secret',
      'session_token=session-token-secret',
      '"api_key":"json-api-secret"',
      "'client_secret': 'json-client-secret'",
      'https://example.invalid/callback?access_token=url-secret&id_token=id-secret&client_secret=client-secret&code=oauth-code&state=oauth-state-secret&nonce=oauth-nonce-secret',
      'https://log-user:basic-auth-secret@example.invalid/private',
      ['eyJhbGciOiJIUzI1NiJ9', 'eyJzdWIiOiIxMjM0NTY3ODkwIn0', 'signature-value-123456'].join('.'),
      'test@example.invalid',
      '+201012345678',
      '192.168.1.25',
    ].join('\n')

    const safe = redactLogText(value)
    expect(safe).not.toContain('my-private-access-token-123456')
    expect(safe).not.toContain('abc.def')
    expect(safe).not.toContain('super-secret-key')
    expect(safe).not.toContain('refresh-secret')
    expect(safe).not.toContain('plain-token-secret')
    expect(safe).not.toContain('session-token-secret')
    expect(safe).not.toContain('json-api-secret')
    expect(safe).not.toContain('json-client-secret')
    expect(safe).not.toContain('url-secret')
    expect(safe).not.toContain('id-secret')
    expect(safe).not.toContain('client-secret')
    expect(safe).not.toContain('oauth-code')
    expect(safe).not.toContain('oauth-state-secret')
    expect(safe).not.toContain('oauth-nonce-secret')
    expect(safe).not.toContain('basic-auth-secret')
    expect(safe).not.toContain('log-user')
    expect(safe).not.toContain('eyJhbGciOiJIUzI1NiJ9')
    expect(safe).not.toContain('test@example.invalid')
    expect(safe).not.toContain('+201012345678')
    expect(safe).not.toContain('192.168.1.25')
  })

  it('preserves valid JSON structure while redacting quoted secret keys', () => {
    const safe = redactLogText(
      '{"api_key":"very-secret","password":"another-secret","safe":"visible"}',
    )
    expect(() => JSON.parse(safe)).not.toThrow()
    expect(JSON.parse(safe)).toEqual({
      api_key: '[محجوب]',
      password: '[محجوب]',
      safe: 'visible',
    })
  })

  it('redacts secret-looking metadata property names at every nested level', () => {
    const metadata = {
      checkId: 'database',
      OPENROUTER_API_KEY: 'raw-provider-secret',
      sessionToken: 'raw-session-token',
      oauthState: 'raw-oauth-state',
      nonce: 'raw-oauth-nonce',
      nested: {
        authorization: 'Bearer nested-private-token',
        passwordHash: 'private-hash-value',
        userAgent: 'Mozilla/5.0',
      },
      callback: () => 'raw-function-secret',
      symbolic: Symbol('raw-symbol-secret'),
    }

    const safe = sanitizeLogMetadata(metadata)
    const serialized = JSON.stringify(safe)
    expect(serialized).not.toContain('raw-provider-secret')
    expect(serialized).not.toContain('raw-session-token')
    expect(serialized).not.toContain('raw-oauth-state')
    expect(serialized).not.toContain('raw-oauth-nonce')
    expect(serialized).not.toContain('nested-private-token')
    expect(serialized).not.toContain('private-hash-value')
    expect(serialized).not.toContain('raw-function-secret')
    expect(serialized).not.toContain('raw-symbol-secret')
    expect(safe).toMatchObject({
      checkId: 'database',
      OPENROUTER_API_KEY: '[محجوب]',
      sessionToken: '[محجوب]',
      oauthState: '[محجوب]',
      nonce: '[محجوب]',
      nested: {
        authorization: '[محجوب]',
        passwordHash: '[محجوب]',
        userAgent: 'Mozilla/5.0',
      },
      callback: '[قيمة غير قابلة للتسجيل]',
      symbolic: '[قيمة غير قابلة للتسجيل]',
    })
  })

  it('never executes metadata getters while sanitizing log payloads', () => {
    let getterReads = 0
    const metadata: Record<string, unknown> = { safe: 'visible' }
    Object.defineProperty(metadata, 'computed', {
      enumerable: true,
      get() {
        getterReads += 1
        return 'getter-secret'
      },
    })

    const safe = sanitizeLogMetadata(metadata)

    expect(getterReads).toBe(0)
    expect(safe).toMatchObject({
      safe: 'visible',
      computed: '[قيمة غير قابلة للتسجيل]',
    })
    expect(JSON.stringify(safe)).not.toContain('getter-secret')
  })

  it('bounds metadata size, depth, arrays and cyclic references', () => {
    const cyclic: Record<string, unknown> = { label: 'safe' }
    cyclic.self = cyclic
    const metadata = {
      longText: 'x'.repeat(2000),
      values: Array.from({ length: 30 }, (_, index) => index),
      cyclic,
      deep: {
        one: {
          two: {
            three: {
              four: {
                five: 'hidden',
              },
            },
          },
        },
      },
    }

    const safe = sanitizeLogMetadata(metadata)
    expect((safe.longText as string).length).toBeLessThanOrEqual(600)
    expect((safe.values as unknown[]).length).toBeLessThanOrEqual(12)
    expect(JSON.stringify(safe)).toContain('قيمة متكررة محذوفة')
    expect(JSON.stringify(safe)).toContain('تم إخفاء تفاصيل متداخلة')
    expect(() => JSON.stringify(safe)).not.toThrow()
  })

  it('removes query strings from paths and limits persisted payload fields', () => {
    const safe = sanitizeLogPayload({
      message: 'x'.repeat(1500),
      path: '/account/reset?token=private&email=test@example.invalid#fragment',
      stack: 'y'.repeat(5000),
      metadata: { safe: 'z'.repeat(1000) },
    })

    expect(safe.message.length).toBe(1000)
    expect(safe.path).toBe('/account/reset')
    expect(safe.stack?.length).toBe(4000)
    expect((safe.metadata?.safe as string).length).toBeLessThanOrEqual(600)
    expect(JSON.stringify(safe)).not.toContain('private')
    expect(JSON.stringify(safe)).not.toContain('test@example.invalid')
  })

  it('redacts private key blocks without retaining key material', () => {
    const safe = redactLogText(
      [
        'key=',
        '-----BEGIN PRIVATE KEY-----',
        'private-key-material',
        '-----END PRIVATE KEY-----',
      ].join('\n'),
    )
    expect(safe).not.toContain('private-key-material')
    expect(safe).toContain('[محجوب]')
  })
})
