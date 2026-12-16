import { describe, expect, it } from 'vitest'
import { resolveSiteUrl } from './site-config'

describe('resolveSiteUrl', () => {
  it('uses the current Vercel deployment URL for Preview instead of Production origins', () => {
    expect(resolveSiteUrl({
      vercelEnv:'preview',
      nextPublicSiteUrl:'https://eah-sq.vercel.app',
      vercelProjectProductionUrl:'eah-sq.vercel.app',
      vercelUrl:'eah-git-main-123.vercel.app',
    })).toBe('https://eah-git-main-123.vercel.app')
  })

  it('does not fall back to a Production canonical URL when Preview URL is missing', () => {
    expect(resolveSiteUrl({
      vercelEnv:'preview',
      nextPublicSiteUrl:'https://eah-sq.vercel.app',
      vercelProjectProductionUrl:'eah-sq.vercel.app',
    })).toBe('http://localhost:3000')
  })

  it('keeps the configured canonical origin for Production', () => {
    expect(resolveSiteUrl({
      vercelEnv:'production',
      nextPublicSiteUrl:'https://eah.example',
      vercelProjectProductionUrl:'eah-sq.vercel.app',
      vercelUrl:'eah-production-123.vercel.app',
    })).toBe('https://eah.example')
  })

  it('keeps a provider-configured URL for Netlify branch deploys', () => {
    expect(resolveSiteUrl({
      nextPublicSiteUrl:'https://main--eah-app.netlify.app/',
      vercelUrl:'unused.vercel.app',
    })).toBe('https://main--eah-app.netlify.app')
  })
})
