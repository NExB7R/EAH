import Marquee from './marquee'
import { getMarqueeBusinesses } from '@/lib/data/marquee-businesses'

// ============================================================
// EAH — Marquee Slot (server)
//   - Async fetch + conditional render
//   - Used inside HomeHero wrapped in Suspense
//   - Renders nothing if < 8 published businesses
// ============================================================

export default async function MarqueeSlot() {
  const businesses = await getMarqueeBusinesses()
  if (businesses.length < 8) return null
  return <Marquee businesses={businesses} />
}
