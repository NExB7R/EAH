import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

function wantsJson(request: Request): boolean {
  return request.headers.get('accept')?.includes('application/json') ?? false
}

function logoutFailure(request: Request, json: boolean): NextResponse {
  if (json) {
    return NextResponse.json(
      { ok: false },
      { status: 503, headers: { 'Cache-Control': 'private, no-store' } },
    )
  }

  return NextResponse.redirect(new URL('/merchant/settings?logout=error', request.url), 303)
}

// POST /auth/logout — end the current Supabase session.
export async function POST(request: Request) {
  const json = wantsJson(request)

  try {
    const supabase = await createClient()
    const { error } = await supabase.auth.signOut()

    if (error) {
      console.error('[auth] sign-out failed:', error.message)
      return logoutFailure(request, json)
    }

    if (json) {
      return NextResponse.json(
        { ok: true },
        { headers: { 'Cache-Control': 'private, no-store' } },
      )
    }

    return NextResponse.redirect(new URL('/', request.url), 303)
  } catch (error) {
    console.error(
      '[auth] sign-out request failed:',
      error instanceof Error ? error.message : 'unknown error',
    )
    return logoutFailure(request, json)
  }
}
