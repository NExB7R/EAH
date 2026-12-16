import { NextResponse } from 'next/server'
import { requireAdmin } from '@/lib/auth/admin'
import { createServiceClient } from '@/lib/supabase/service'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const responseHeaders = { 'Cache-Control': 'private, no-store, max-age=0' }

// ═══════════════════════════════════════════════════════════
// EAH — Critical Error Pulse (poll every 30s)
// ═══════════════════════════════════════════════════════════

export async function GET() {
  const ctx = await requireAdmin()
  if (!ctx.ok) {
    return NextResponse.json({ error: 'غير مصرح' }, { status: 403, headers: responseHeaders })
  }

  let svc: ReturnType<typeof createServiceClient>
  try {
    svc = createServiceClient()
  } catch {
    return NextResponse.json(
      { error: 'تعذر التحقق من الأخطاء الحرجة' },
      { status: 503, headers: responseHeaders },
    )
  }

  const d1 = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()
  const { count, error } = await svc
    .from('system_errors')
    .select('id', { count: 'exact', head: true })
    .eq('severity', 'critical')
    .is('resolved_at', null)
    .gte('created_at', d1)

  if (error || count === null) {
    console.error('[critical-pulse] summary query failed:', error?.message ?? 'No count returned')
    return NextResponse.json(
      { error: 'تعذر التحقق من الأخطاء الحرجة' },
      { status: 503, headers: responseHeaders },
    )
  }

  return NextResponse.json({ critical: count }, { headers: responseHeaders })
}
