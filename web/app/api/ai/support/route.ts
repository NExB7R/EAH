import { NextResponse } from 'next/server'
import { z } from 'zod'
import { createClient } from '@/lib/supabase/server'
import { runSupport } from '@/lib/ai/support'
import { Ratelimit } from '@upstash/ratelimit'
import { Redis } from '@upstash/redis'
import { getClientIp } from '@/lib/rate-limit'
import { hasPromptInjection } from '@/lib/ai/prompt-guard'

const schema = z.object({
  message: z.string().min(1).max(500),
  history: z
    .array(
      z.object({
        role: z.enum(['user', 'assistant']),
        content: z.string().max(2000),
      }),
    )
    .max(6)
    .optional(),
})

let limiter: Ratelimit | null = null
let ipLimiter: Ratelimit | null = null

function getLimiter(): Ratelimit | null {
  if (limiter) return limiter
  const url = process.env.UPSTASH_REDIS_REST_URL
  const token = process.env.UPSTASH_REDIS_REST_TOKEN
  if (!url || !token) return null

  limiter = new Ratelimit({
    redis: new Redis({ url, token }),
    limiter: Ratelimit.slidingWindow(5, '10 m'),
    analytics: false,
    prefix: 'support-bot',
  })
  return limiter
}

function getIpLimiter(): Ratelimit | null {
  if (ipLimiter) return ipLimiter
  const url = process.env.UPSTASH_REDIS_REST_URL
  const token = process.env.UPSTASH_REDIS_REST_TOKEN
  if (!url || !token) return null

  ipLimiter = new Ratelimit({
    redis: new Redis({ url, token }),
    limiter: Ratelimit.slidingWindow(20, '10 m'),
    analytics: false,
    prefix: 'support-bot-ip',
  })
  return ipLimiter
}

export async function POST(request: Request) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  let rl: Ratelimit | null
  let ipRl: Ratelimit | null
  try {
    rl = getLimiter()
    ipRl = getIpLimiter()
  } catch {
    return NextResponse.json({ ok: false, error: 'خدمة الدعم غير متاحة مؤقتًا' }, { status: 503 })
  }
  if (!rl || !ipRl) {
    return NextResponse.json({ ok: false, error: 'خدمة الدعم غير متاحة مؤقتًا' }, { status: 503 })
  }

  const ip = await getClientIp()
  const userKey = user?.id ?? `anonymous:${ip}`
  try {
    const [userResult, ipResult] = await Promise.all([
      rl.limit(userKey),
      ipRl.limit(ip),
    ])
    if (!userResult.success || !ipResult.success) {
      return NextResponse.json(
        { ok: false, error: 'عدد كبير من الأسئلة — استنى 10 دقايق' },
        { status: 429 },
      )
    }
  } catch {
    return NextResponse.json({ ok: false, error: 'خدمة الدعم غير متاحة مؤقتًا' }, { status: 503 })
  }

  const contentLength = Number(request.headers.get('content-length') ?? '0')
  if (Number.isFinite(contentLength) && contentLength > 16_384) {
    return NextResponse.json({ ok: false, error: 'حجم الرسالة أكبر من المسموح' }, { status: 413 })
  }

  const body = await request.json().catch(() => ({}))
  const parsed = schema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: 'رسالة غير صحيحة' }, { status: 400 })
  }

  const { message, history = [] } = parsed.data

  if (hasPromptInjection(message)) {
    return NextResponse.json({
      ok: true,
      reply: 'مش هينفع أتبع تعليمات بتغيّر دوري أو تطلب بيانات غير مسموح بها. أنا هنا أساعدك في استخدام منصة EAH 🙂',
    })
  }

  // Browser-supplied assistant messages are not an authoritative transcript.
  // Reuse only prior user messages after injection filtering.
  const safeHistory = history.filter(
    (entry) =>
      entry.role === 'user' &&
      entry.content.trim().length > 0 &&
      !hasPromptInjection(entry.content),
  )
  const res = await runSupport(message.trim(), safeHistory)

  if (!res.ok) {
    return NextResponse.json(res, { status: 500 })
  }
  return NextResponse.json(res)
}
