import { NextResponse } from 'next/server'
import { computeLaunchReadiness } from '@/lib/data/launch-readiness'

export const dynamic = 'force-dynamic'
export const maxDuration = 30

const responseHeaders = { 'Cache-Control': 'private, no-store, max-age=0' }

export async function GET() {
  try {
    const result = await computeLaunchReadiness()
    return NextResponse.json(result, { headers: responseHeaders })
  } catch {
    return NextResponse.json(
      { error: 'تعذر حساب جاهزية الإطلاق حاليًا' },
      { status: 503, headers: responseHeaders },
    )
  }
}
