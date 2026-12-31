import { NextResponse } from 'next/server'
import { runHealthChecks } from '@/lib/data/health-checks'
import { getRecentHealthCheckRuns } from '@/lib/data/health-check-history'

export const dynamic = 'force-dynamic'
export const maxDuration = 30

const responseHeaders = { 'Cache-Control': 'private, no-store, max-age=0' }

export async function GET() {
  try {
    const result = await runHealthChecks()
    const history = await getRecentHealthCheckRuns(8)
    return NextResponse.json(
      {
        ...result,
        recentRuns: history.items,
        historyAvailable: history.available,
      },
      { headers: responseHeaders },
    )
  } catch {
    return NextResponse.json(
      { error: 'تعذر تشغيل الفحوصات حاليًا' },
      { status: 503, headers: responseHeaders },
    )
  }
}
