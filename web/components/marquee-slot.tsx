import Marquee from './marquee'
import { getMarqueeBusinesses } from '@/lib/data/marquee-businesses'

// ============================================================
// EAH — Marquee Slot (server)
//   - Async fetch + conditional render
//   - Used inside HomeHero wrapped in Suspense
//   - Renders when at least one eligible published activity is available
// ============================================================

export default async function MarqueeSlot() {
  const businesses = await getMarqueeBusinesses()
  if (businesses.length === 0) return null
  return <Marquee businesses={businesses} />
}
