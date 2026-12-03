import Marquee from './marquee'
import { getMarqueeBusinesses } from '@/lib/data/marquee-businesses'

// ============================================================
// EAH — Marquee Slot (server)
//   - Async fetch + conditional render
//   - Rendered below the home categories inside HomeHero
//   - Renders nothing if fewer than 8 published businesses
// ============================================================

export default async function MarqueeSlot() {
  const businesses = await getMarqueeBusinesses()
  if (businesses.length < 8) return null
  return <Marquee businesses={businesses} />
}
