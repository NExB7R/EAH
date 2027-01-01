import assert from 'node:assert/strict'
import test from 'node:test'
import { checkPublicAvailability, getPublicHealthUrl } from './check-public-uptime.mjs'

test('builds only the fixed liveness URL from a public HTTPS origin', () => {
  assert.equal(getPublicHealthUrl('https://eah.example.com'), 'https://eah.example.com/api/healthz')
  for (const value of [
    'http://eah.example.com',
    'https://user:pass@eah.example.com',
    'https://eah.example.com/admin',
    'https://eah.example.com/?token=secret',
    'https://localhost',
    'https://127.0.0.1',
    'https://8.8.8.8',
    'https://0.0.0.0',
    'https://192.168.1.10',
    'https://[::1]',
    'https://[fc00::1]',
    'https://service.internal',
    '',
  ]) {
    assert.throws(() => getPublicHealthUrl(value))
  }
})

test('accepts a valid minimal liveness response and does not expose the target URL', async () => {
  let requestedUrl = ''
  const result = await checkPublicAvailability({
    baseUrl: 'https://eah.example.com',
    fetchImpl: async (url, options) => {
      requestedUrl = url
      assert.equal(options.method, 'GET')
      assert.equal(options.cache, 'no-store')
      assert.equal(options.redirect, 'error')
      return {
        status: 200,
        headers: { get: () => 'application/json; charset=utf-8' },
        json: async () => ({ ok: true, service: 'eah', kind: 'liveness' }),
      }
    },
  })
  assert.equal(requestedUrl, 'https://eah.example.com/api/healthz')
  assert.equal(result.ok, true)
  assert.equal(result.status, 200)
  assert.equal(typeof result.latencyMs, 'number')
})

test('fails on a non-200 response without reading or logging the body', async () => {
  await assert.rejects(
    checkPublicAvailability({
      baseUrl: 'https://eah.example.com',
      fetchImpl: async () => ({
        status: 503,
        headers: { get: () => 'application/json' },
        json: async () => ({ token: 'must-not-be-logged' }),
      }),
    }),
    /HTTP 503/,
  )
})

test('fails closed on HTML, malformed JSON and wrong service responses', async () => {
  const jsonp = await checkPublicAvailability({
    baseUrl: 'https://eah.example.com',
    fetchImpl: async () => ({
      status: 200,
      headers: { get: () => 'application/jsonp' },
      json: async () => ({ ok: true, service: 'eah', kind: 'liveness' }),
    }),
  }).then(
    () => null,
    (error) => error,
  )
  assert.match(jsonp.message, /unexpected content type/)

  const html = await checkPublicAvailability({
    baseUrl: 'https://eah.example.com',
    fetchImpl: async () => ({
      status: 200,
      headers: { get: () => 'text/html' },
      json: async () => ({ ok: true, service: 'eah', kind: 'liveness' }),
    }),
  }).then(
    () => null,
    (error) => error,
  )
  assert.match(html.message, /unexpected content type/)

  const invalid = await checkPublicAvailability({
    baseUrl: 'https://eah.example.com',
    fetchImpl: async () => ({
      status: 200,
      headers: { get: () => 'application/json' },
      json: async () => {
        throw new Error('not-json')
      },
    }),
  }).then(
    () => null,
    (error) => error,
  )
  assert.match(invalid.message, /invalid JSON/)

  const wrong = await checkPublicAvailability({
    baseUrl: 'https://eah.example.com',
    fetchImpl: async () => ({
      status: 200,
      headers: { get: () => 'application/json' },
      json: async () => ({ ok: true, service: 'other', kind: 'liveness' }),
    }),
  }).then(
    () => null,
    (error) => error,
  )
  assert.match(wrong.message, /unexpected liveness payload/)
})

test('hides connection diagnostics from external monitor output', async () => {
  await assert.rejects(
    checkPublicAvailability({
      baseUrl: 'https://eah.example.com',
      fetchImpl: async () => {
        throw new Error('https://eah.example.com?token=secret')
      },
    }),
    /did not respond/,
  )
})

test('aborts a stalled endpoint at the configured timeout without leaking the URL', async () => {
  await assert.rejects(
    checkPublicAvailability({
      baseUrl: 'https://eah.example.com',
      timeoutMs: 5,
      fetchImpl: (_url, options) =>
        new Promise((_resolve, reject) => {
          options.signal.addEventListener(
            'abort',
            () => reject(new Error('private request details')),
            { once: true },
          )
        }),
    }),
    /did not respond/,
  )
})
