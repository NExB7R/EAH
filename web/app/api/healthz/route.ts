import { NextResponse } from 'next/server'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const headers = {
  'Cache-Control': 'no-store, max-age=0',
  'X-Content-Type-Options': 'nosniff',
}

export function GET() {
  // Public liveness only: no database, Auth, Storage, provider or secret checks.
  return NextResponse.json(
    { ok: true, service: 'eah', kind: 'liveness' },
    { headers },
  )
}

export function HEAD() {
  return new Response(null, { status: 200, headers })
}
