function toOrigin(value: string | undefined): string | null {
  if (!value?.trim()) return null
  try {
    const candidate = value.includes('://') ? value : 'https://' + value
    return new URL(candidate).origin
  } catch {
    return null
  }
}

export type SiteUrlEnvironment = {
  vercelEnv?: string
  nextPublicSiteUrl?: string
  vercelProjectProductionUrl?: string
  vercelUrl?: string
}

export function resolveSiteUrl(environment: SiteUrlEnvironment): string {
  if (environment.vercelEnv === 'preview') {
    return toOrigin(environment.vercelUrl) ?? 'http://localhost:3000'
  }
  return (
    toOrigin(environment.nextPublicSiteUrl) ??
    toOrigin(environment.vercelProjectProductionUrl) ??
    toOrigin(environment.vercelUrl) ??
    'http://localhost:3000'
  )
}

export const SITE_URL = resolveSiteUrl({
  vercelEnv: process.env.VERCEL_ENV,
  nextPublicSiteUrl: process.env.NEXT_PUBLIC_SITE_URL,
  vercelProjectProductionUrl: process.env.VERCEL_PROJECT_PRODUCTION_URL,
  vercelUrl: process.env.VERCEL_URL,
})
