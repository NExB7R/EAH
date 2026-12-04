import { describe, expect, it } from 'vitest'
import { isGoogleFcmEndpoint } from './provider-policy'

describe('push provider policy', () => {
  it.each([
    'https://fcm.googleapis.com/fcm/send/example',
    'https://region.fcm.googleapis.com/send/example',
  ])('blocks Google FCM endpoints: %s', (endpoint) => {
    expect(isGoogleFcmEndpoint(endpoint)).toBe(true)
  })

  it.each([
    'https://updates.push.services.mozilla.com/wpush/v2/example',
    'https://push.example.net/subscriptions/example',
    'https://fcm.googleapis.com.attacker.example/send/example',
    'http://fcm.googleapis.com/fcm/send/example',
    'not-a-url',
  ])('keeps non-Google or invalid endpoints out of the blocked set: %s', (endpoint) => {
    expect(isGoogleFcmEndpoint(endpoint)).toBe(false)
  })
})
