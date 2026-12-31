import { NextResponse } from 'next/server'
import { requireAdmin } from '@/lib/auth/admin'

export const dynamic = 'force-dynamic'

const responseHeaders = { 'Cache-Control': 'private, no-store, max-age=0' }

/**
 * Kept as a compatibility endpoint for stale clients.
 * Health repairs are advisory only until a reversible dry-run and audit gate
 * are available. This endpoint intentionally performs no database writes.
 */
export async function POST() {
  const access = await requireAdmin()
  if (!access.ok) {
    return NextResponse.json(
      { ok: false, error: 'غير مصرح' },
      { status: 403, headers: responseHeaders },
    )
  }

  return NextResponse.json(
    {
      ok: false,
      error: 'الإصلاحات التلقائية متوقفة لحماية بيانات المنصة. استخدم الخطوات المقترحة لمراجعة المشكلة.',
    },
    { status: 410, headers: responseHeaders },
  )
}
