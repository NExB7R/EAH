import Marquee from './marquee'
import { getMarqueeBusinesses } from '@/lib/data/marquee-businesses'

// ============================================================
// EAH — Marquee Slot (server)
//   - Async fetch + conditional render
//   - Used inside HomeHero wrapped in Suspense
//   - Renders when at least one eligible published activity is available
// ============================================================

export default async function MarqueeSlot() {
  const businesses = await getMarqueeBusinesses().catch((error) => {
    console.error(
      '[marquee-slot] optional home marquee unavailable:',
      error instanceof Error ? error.message : 'unknown error',
    )
    return []
  })

  if (businesses.length === 0) return null
  return <Marquee businesses={businesses} />
}
