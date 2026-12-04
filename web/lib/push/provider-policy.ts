const GOOGLE_FCM_HOST = 'fcm.googleapis.com'

/**
 * Chrome's built-in Web Push transport is Google FCM. EAH must not send
 * notification payloads through Google-managed push endpoints.
 */
export function isGoogleFcmEndpoint(endpoint: string): boolean {
  try {
    const url = new URL(endpoint)
    const hostname = url.hostname.toLowerCase()

    return (
      url.protocol === 'https:' &&
      (hostname === GOOGLE_FCM_HOST || hostname.endsWith(`.${GOOGLE_FCM_HOST}`))
    )
  } catch {
    return false
  }
}
