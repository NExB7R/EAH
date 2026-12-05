import { NextResponse } from 'next/server'
import { runHealthChecks } from '@/lib/data/health-checks'

export const dynamic = 'force-dynamic'
export const maxDuration = 30

const responseHeaders = { 'Cache-Control': 'private, no-store, max-age=0' }

export async function GET() {
  try {
    const result = await runHealthChecks()
    return NextResponse.json(result, { headers: responseHeaders })
  } catch {
    return NextResponse.json(
      { error: 'تعذر تشغيل الفحوصات حاليًا' },
      { status: 503, headers: responseHeaders },
    )
  }
}
