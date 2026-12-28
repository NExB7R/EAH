import type { Metadata, Viewport } from 'next'
import { Suspense } from 'react'
import { headers } from 'next/headers'
import { shouldRenderPublicChrome } from '@/lib/navigation/public-chrome'
import { tajawal, cairo, greatVibes } from './_fonts'
import FloatingCapsule from '@/components/floating-capsule'
import MobileAppNavigation from '@/components/mobile-app-navigation'
import InstallPrompt from '@/components/install-prompt'
import ReviewReminder from '@/components/review-reminder'
import SignupPrompt from '@/components/signup-prompt'
import ScrollToTop from '@/components/scroll-to-top'
import SiteFooter from '@/components/site-footer'
import SiteChromeGate from '@/components/site-chrome-gate'
import LiveStatsBar from '@/components/live-stats-bar'
import AiWidget from '@/components/ai-widget'
import AnnouncementsBanner from '@/components/announcements-banner'
import OfflineBadge from '@/components/offline-badge'
import SwRegister from '@/components/sw-register'
import Analytics from './analytics'
import { getUserSession } from '@/lib/data/user'
import { GeoProvider } from '@/lib/contexts/geo-context'
import { DEFAULT_FLAGS, getFeatureFlags } from '@/lib/features'
import { getActiveAnnouncements } from '@/lib/data/announcements'
import { getAllLiveStats } from '@/lib/data/live-stats'
import { SITE_URL } from '@/lib/site-config'
import { isPublicSearchIndexingEnabled } from '@/lib/seo/public-indexing'
import { getPublicContactSettings } from '@/lib/data/site-settings'
import { canPreviewQaHomepage } from '@/lib/data/published-business-pool'
import './globals.css'
import './theme.css'

export const dynamic = 'force-dynamic'

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? ''
const PUBLIC_INDEXING_ENABLED = isPublicSearchIndexingEnabled()
const searchVerification: NonNullable<Metadata['verification']> = {
  ...(process.env.GOOGLE_SITE_VERIFICATION?.trim()
    ? { google: process.env.GOOGLE_SITE_VERIFICATION.trim() }
    : {}),
  ...(process.env.BING_SITE_VERIFICATION?.trim()
    ? { other: { 'msvalidate.01': process.env.BING_SITE_VERIFICATION.trim() } }
    : {}),
}

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'EAH اللى نفسك فيه ؟',
    template: '%s في EAH',
  },
  description: 'دليلك للأماكن والخدمات اللي حواليك من قلب شبين القناطر',
  manifest: '/manifest.webmanifest',
  robots: PUBLIC_INDEXING_ENABLED ? { index: true, follow: true } : { index: false, follow: false },
  ...(Object.keys(searchVerification).length > 0 ? { verification: searchVerification } : {}),
  appleWebApp: {
    capable: true,
    title: 'EAH',
    statusBarStyle: 'black-translucent',
  },
  icons: {
    apple: [
      {
        url: '/icon-192.png',
        sizes: '192x192',
        type: 'image/png',
      },
    ],
  },
  openGraph: {
    type: 'website',
    locale: 'ar_EG',
    url: SITE_URL,
    siteName: 'EAH',
    title: 'EAH اللى نفسك فيه ؟',
    description: 'دليلك للأماكن والخدمات اللي حواليك من قلب شبين القناطر',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'EAH اللى نفسك فيه ؟',
    description: 'دليلك للأماكن والخدمات اللي حواليك من قلب شبين القناطر',
  },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#07020D',
  viewportFit: 'cover',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="ar"
      dir="rtl"
      suppressHydrationWarning
      className={`${tajawal.variable} ${cairo.variable} ${greatVibes.variable}`}
    >
      <body>
        {SUPABASE_URL && (
          <>
            <link rel="preconnect" href={SUPABASE_URL} crossOrigin="anonymous" />
            <link rel="dns-prefetch" href={SUPABASE_URL} />
          </>
        )}
        <GeoProvider>
          <Suspense fallback={null}>
            <TopBar />
          </Suspense>
          {children}
          <Suspense fallback={null}>
            <SiteChromeGate scope="mobile">
              <BottomBar />
            </SiteChromeGate>
          </Suspense>
          <SiteChromeGate scope="siteFooter">
            <SiteFooter />
          </SiteChromeGate>
          <Suspense fallback={null}>
            <MobileAppNavigationSlot />
          </Suspense>
          <SiteChromeGate>
            <InstallPrompt />
          </SiteChromeGate>
          <SiteChromeGate>
            <ReviewReminder />
          </SiteChromeGate>
          <SiteChromeGate>
            <ScrollToTop />
          </SiteChromeGate>
          <OfflineBadge />
          <SwRegister />
          {process.env.VERCEL === '1' && <Analytics />}
        </GeoProvider>
      </body>
    </html>
  )
}

async function TopBar() {
  if (!(await shouldRenderPublicChrome())) return null

  const [session, flags, contactLinks] = await Promise.all([
    getUserSession().catch((error) => {
      console.error(
        '[layout] optional session lookup failed:',
        error instanceof Error ? error.message : 'unknown error',
      )
      return null
    }),
    getFeatureFlags().catch((error) => {
      console.error(
        '[layout] feature settings unavailable:',
        error instanceof Error ? error.message : 'unknown error',
      )
      return DEFAULT_FLAGS
    }),
    getPublicContactSettings().catch((error) => {
      console.error(
        '[layout] public contact settings unavailable:',
        error instanceof Error ? error.message : 'unknown error',
      )
      return {
        enabled: false,
        supportWhatsappUrl: null,
        whatsappChannelUrl: null,
        facebookUrl: null,
        instagramUrl: null,
        telegramUrl: null,
        tiktokUrl: null,
      }
    }),
  ])
  const requestHeaders = await headers()
  const qaPreviewAvailable = canPreviewQaHomepage(
    true,
    session?.role ?? null,
    SITE_URL,
    requestHeaders.get('host'),
  )
  return (
    <SiteChromeGate>
      <FloatingCapsule
        session={session}
        contactLinks={contactLinks}
        siteUrl={SITE_URL}
        qaPreviewAvailable={qaPreviewAvailable}
      />
      {flags.announcements_enabled && (
        <Suspense fallback={null}>
          <AnnouncementsSlot />
        </Suspense>
      )}
      {!session && <SignupPrompt />}
      {flags.ai_agent_enabled && <AiWidget />}
    </SiteChromeGate>
  )
}

async function AnnouncementsSlot() {
  const announcements = await getActiveAnnouncements().catch((error) => {
    console.error(
      '[layout] optional announcements unavailable:',
      error instanceof Error ? error.message : 'unknown error',
    )
    return []
  })

  if (announcements.length === 0) return null
  return <AnnouncementsBanner announcements={announcements} />
}

async function MobileAppNavigationSlot() {
  if (!(await shouldRenderPublicChrome())) return null
  const [session, flags] = await Promise.all([
    getUserSession().catch(() => null),
    getFeatureFlags().catch(() => DEFAULT_FLAGS),
  ])
  return (
    <SiteChromeGate scope="mobile">
      <MobileAppNavigation session={session} aiEnabled={flags.ai_agent_enabled} />
    </SiteChromeGate>
  )
}

async function BottomBar() {
  if (!(await shouldRenderPublicChrome())) return null

  const flags = await getFeatureFlags()
  if (!flags.live_stats_enabled) return null
  const stats = await getAllLiveStats().catch((error) => {
    console.error(
      '[layout] optional live statistics unavailable:',
      error instanceof Error ? error.message : 'unknown error',
    )
    return null
  })

  if (!stats) return null
  return <LiveStatsBar stats={stats} />
}
