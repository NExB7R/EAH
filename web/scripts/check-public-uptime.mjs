import { performance } from 'node:perf_hooks'
import { pathToFileURL } from 'node:url'

const TIMEOUT_MS = 12_000

function isPrivateIpv4(hostname) {
  const parts = hostname.split('.')
  if (parts.length !== 4 || parts.some((part) => !/^\\d{1,3}$/.test(part))) return false
  const octets = parts.map(Number)
  if (octets.some((part) => part < 0 || part > 255)) return true
  return octets[0] === 10
    || octets[0] === 127
    || (octets[0] === 169 && octets[1] === 254)
    || (octets[0] === 192 && octets[1] === 168)
    || (octets[0] === 172 && octets[1] >= 16 && octets[1] <= 31)
}

export function getPublicHealthUrl(baseUrl) {
  if (typeof baseUrl !== 'string' || baseUrl.trim() === '') {
    throw new Error('EAH_MONITOR_BASE_URL is not configured.')
  }

  let parsed
  try {
    parsed = new URL(baseUrl)
  } catch {
    throw new Error('EAH_MONITOR_BASE_URL must be a valid HTTPS origin.')
  }

  const hostname = parsed.hostname.toLowerCase()
  if (
    parsed.protocol !== 'https:'
    || parsed.username
    || parsed.password
    || parsed.pathname !== '/'
    || parsed.search
    || parsed.hash
    || hostname === 'localhost'
    || hostname.endsWith('.localhost')
    || hostname.endsWith('.local')
    || hostname.endsWith('.internal')
    || hostname.startsWith('[')
    || hostname.includes(':')
    || isPrivateIpv4(hostname)
  ) {
    throw new Error('EAH_MONITOR_BASE_URL must be a public HTTPS origin without credentials or path/query data.')
  }

  return new URL('/api/healthz', parsed.origin).toString()
}

export async function checkPublicAvailability({
  baseUrl,
  fetchImpl = fetch,
  timeoutMs = TIMEOUT_MS,
} = {}) {
  const url = getPublicHealthUrl(baseUrl)
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)
  const startedAt = performance.now()

  try {
    let response
    try {
      response = await fetchImpl(url, {
        method: 'GET',
        cache: 'no-store',
        redirect: 'error',
        headers: { Accept: 'application/json' },
        signal: controller.signal,
      })
    } catch {
      throw new Error('EAH public health endpoint did not respond before the timeout or rejected the connection.')
    }

    if (response.status !== 200) {
      throw new Error('EAH public health endpoint returned HTTP ' + response.status + '.')
    }

    const contentType = response.headers?.get?.('content-type') ?? ''
    if (!contentType.toLowerCase().includes('application/json')) {
      throw new Error('EAH public health endpoint returned an unexpected content type.')
    }

    let body
    try {
      body = await response.json()
    } catch {
      throw new Error('EAH public health endpoint returned invalid JSON.')
    }

    if (!body || body.ok !== true || body.service !== 'eah' || body.kind !== 'liveness') {
      throw new Error('EAH public health endpoint returned an unexpected liveness payload.')
    }

    return {
      ok: true,
      status: 200,
      latencyMs: Math.max(0, Math.round(performance.now() - startedAt)),
    }
  } finally {
    clearTimeout(timer)
  }
}

async function main() {
  const result = await checkPublicAvailability({
    baseUrl: process.env.EAH_MONITOR_BASE_URL,
  })
  process.stdout.write(
    'EAH public availability: HTTP ' + result.status + ', ' + result.latencyMs + ' ms.\\n',
  )
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((error) => {
    process.stderr.write(
      '[eah-uptime-monitor] ' +
      (error instanceof Error ? error.message : 'Unknown monitoring failure.') +
      '\\n',
    )
    process.exitCode = 1
  })
}
