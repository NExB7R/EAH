const GOOGLE_FCM_HOST = 'fcm.googleapis.com'

/**
 * Chrome's built-in Web Push transport is Google FCM. EAH must not send
 * notification payloads through Google-managed push endpoints.
 */
export function isGoogleFcmEndpoint(endpoint: string): boolean {
  try {
    const url = new URL(endpoint)
    // DNS treats a final dot as the same absolute hostname. Normalize it so
    // alternate spellings cannot bypass the provider block.
    const hostname = url.hostname.toLowerCase().replace(/\.$/, '')

    return hostname === GOOGLE_FCM_HOST || hostname.endsWith(`.${GOOGLE_FCM_HOST}`)
  } catch {
    return false
  }
}
