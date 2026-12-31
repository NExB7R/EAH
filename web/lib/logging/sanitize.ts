const REDACTED = '[محجوب]'
const MAX_METADATA_DEPTH = 4
const MAX_METADATA_NODES = 80
const MAX_METADATA_STRING = 600

// Redact common credentials in free text and JSON-like log messages.
const SECRET_ASSIGNMENT =
  /(?<![?&])(["']?)(\b(?:authorization|proxy[_ -]?authorization|cookie|set[_ -]?cookie|password|passwd|secret|token|session[_ -]?token|oauth[_ -]?token|api[_ -]?token|api[_ -]?key|access[_ -]?token|refresh[_ -]?token|id[_ -]?token|client[_ -]?secret|private[_ -]?key|service[_ -]?role[_ -]?key|connection[_ -]?string|database[_ -]?url|dsn)\b)(["']?)(\s*[:=]\s*)("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|[^\s,;}\]]+)/gi
const SECRET_QUERY_PARAMETER =
  /([?&](?:authorization|proxy[_-]?authorization|cookie|token|access[_-]?token|refresh[_-]?token|id[_-]?token|api[_-]?key|client[_-]?secret|code|code_verifier|key|secret|password|state|nonce|signature|sig|session|session_id|csrf|xsrf)=)[^&#\s]+/gi
const URL_CREDENTIALS = /(\bhttps?:\/\/)[^\s/@:]+:[^\s/@]+@/gi

const JWT = /\beyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\b/g
const KNOWN_TOKEN =
  /\b(?:sb_secret_[A-Za-z0-9_-]{12,}|sk_(?:live|test)_[A-Za-z0-9]{8,}|gh[pousr]_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,}|AKIA[A-Z0-9]{16})\b/g
const PRIVATE_KEY_BLOCK =
  /-----BEGIN [A-Z0-9 ]*PRIVATE KEY-----[\s\S]*?-----END [A-Z0-9 ]*PRIVATE KEY-----/g
const EMAIL = /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi
const EGYPTIAN_MOBILE = /(?<!\w)(?:(?:\+?20|0020)[\s().-]?)?0?1[0125](?:[\s().-]?\d){8}(?!\w)/g
const IPV4 = /\b(?:\d{1,3}\.){3}\d{1,3}\b/g
const CONTROL_CHARACTERS = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g

function isSensitiveMetadataKey(key: string): boolean {
  const normalized = key.toLowerCase().replace(/[^a-z0-9]/g, '')
  return /(?:authorization|proxyauthorization|cookie|password|passwd|secret|apikey|accesskey|token|clientsecret|privatekey|servicerolekey|connectionstring|databaseurl|dsn|supabasekey|nonce|state|oauthstate|code|codeverifier|csrf|xsrf|signature|session|onetimecode|verificationcode)/.test(
    normalized,
  )
}

/**
 * Redacts common credentials and personal contact/network details before a log
 * value is persisted or passed to another system. This is intentionally
 * conservative: it does not attempt to recognize every possible secret format.
 */
export function redactLogText(value: string, maxLength = 4000): string {
  const safe = value
    .replace(PRIVATE_KEY_BLOCK, REDACTED)
    .replace(URL_CREDENTIALS, '$1' + REDACTED + '@')
    .replace(/\b(Bearer\s+)[A-Za-z0-9._~+/-]+={0,2}/gi, '$1' + REDACTED)
    .replace(SECRET_QUERY_PARAMETER, '$1' + REDACTED)
    .replace(
      SECRET_ASSIGNMENT,
      (_match, openingQuote: string, key: string, closingQuote: string, separator: string) => {
        const replacement = separator.includes(':') ? '"[محجوب]"' : REDACTED
        return openingQuote + key + closingQuote + separator + replacement
      },
    )
    .replace(JWT, REDACTED)
    .replace(KNOWN_TOKEN, REDACTED)
    .replace(EMAIL, '[بريد محجوب]')
    .replace(EGYPTIAN_MOBILE, '[رقم هاتف محجوب]')
    .replace(IPV4, '[عنوان شبكة محجوب]')
    .replace(CONTROL_CHARACTERS, '')

  return safe.slice(0, Math.max(0, maxLength))
}

/**
 * Limits log metadata to JSON-like values with bounded depth, entries and
 * string lengths. Secret-looking property names are redacted even when their
 * values do not resemble a known credential format.
 */
export function sanitizeLogMetadata(
  metadata: Record<string, unknown> | undefined,
): Record<string, unknown> {
  const seen = new WeakSet<object>()
  let visited = 0

  const sanitizeValue = (value: unknown, depth: number): unknown => {
    visited += 1
    if (visited > MAX_METADATA_NODES) return '[تم اختصار التفاصيل]'
    if (value === null || typeof value === 'boolean' || typeof value === 'number') return value
    if (typeof value === 'string') return redactLogText(value, MAX_METADATA_STRING)
    if (typeof value === 'function' || typeof value === 'symbol') return '[قيمة غير قابلة للتسجيل]'
    if (typeof value !== 'object') return redactLogText(String(value), MAX_METADATA_STRING)
    if (depth >= MAX_METADATA_DEPTH) return '[تم إخفاء تفاصيل متداخلة]'
    if (seen.has(value)) return '[قيمة متكررة محذوفة]'
    seen.add(value)

    try {
      const descriptors = Object.getOwnPropertyDescriptors(value)

      if (Array.isArray(value)) {
        const lengthDescriptor = descriptors.length
        const length =
          lengthDescriptor &&
          'value' in lengthDescriptor &&
          typeof lengthDescriptor.value === 'number'
            ? lengthDescriptor.value
            : 0
        const result: unknown[] = []

        for (let index = 0; index < Math.min(length, 12); index += 1) {
          const descriptor = descriptors[String(index)]
          result.push(
            descriptor && 'value' in descriptor
              ? sanitizeValue(descriptor.value, depth + 1)
              : '[قيمة غير قابلة للتسجيل]',
          )
        }

        return result
      }

      const prototype = Object.getPrototypeOf(value)
      if (prototype !== Object.prototype && prototype !== null) {
        return '[قيمة غير قابلة للتسجيل]'
      }

      const result = Object.create(null) as Record<string, unknown>
      for (const [key, descriptor] of Object.entries(descriptors).slice(0, 24)) {
        const safeKey = redactLogText(key, 80)
        if (isSensitiveMetadataKey(key)) {
          result[safeKey] = REDACTED
        } else if ('value' in descriptor) {
          result[safeKey] = sanitizeValue(descriptor.value, depth + 1)
        } else {
          // Never execute getters while preparing an untrusted log payload.
          result[safeKey] = '[قيمة غير قابلة للتسجيل]'
        }
      }
      return result
    } catch {
      return '[تعذر تنقية القيمة]'
    }
  }

  try {
    const safe = sanitizeValue(metadata ?? {}, 0)
    return safe && typeof safe === 'object' && !Array.isArray(safe)
      ? (safe as Record<string, unknown>)
      : {}
  } catch {
    return { redaction_failed: true }
  }
}

export type SanitizedLogPayload = {
  message: string
  path?: string
  stack?: string
  metadata?: Record<string, unknown>
}

export function sanitizeLogPayload(input: SanitizedLogPayload): SanitizedLogPayload {
  const path = input.path?.split(/[?#]/, 1)[0]
  return {
    message: redactLogText(input.message, 1000),
    ...(path ? { path: redactLogText(path, 500) } : {}),
    ...(input.stack ? { stack: redactLogText(input.stack, 4000) } : {}),
    metadata: sanitizeLogMetadata(input.metadata),
  }
}
