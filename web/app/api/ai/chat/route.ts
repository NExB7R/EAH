import { NextResponse } from 'next/server'
import { z } from 'zod'
import { createClient } from '@/lib/supabase/server'
import { runAgent } from '@/lib/ai/agent'
import { Ratelimit } from '@upstash/ratelimit'
import { Redis } from '@upstash/redis'
import { getClientIp } from '@/lib/rate-limit'
import { hasPromptInjection } from '@/lib/ai/prompt-guard'

// ═══════════════════════════════════════════════════════════
// EAH — AI Chat API
//   • Auth-aware (user.id من الجلسة)
//   • Rate limited (10 / 10m / user)
//   • History validated (roles محددة، طول محدود، آخر 6)
// ═══════════════════════════════════════════════════════════

const schema = z.object({
  message: z
    .string()
    .min(1)
    .max(500)
    .transform((s) => s.trim()),
  history: z
    .array(
      z.object({
        role: z.enum(['user', 'assistant']),
        content: z.string().min(1).max(1500),
      }),
    )
    .max(6)
    .optional()
    .default([]),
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
    limiter: Ratelimit.slidingWindow(10, '10 m'),
    analytics: false,
    prefix: 'ai-chat',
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
    limiter: Ratelimit.slidingWindow(30, '10 m'),
    analytics: false,
    prefix: 'ai-chat-ip',
  })
  return ipLimiter
}

export async function POST(request: Request) {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    // AI generation has a cost, so an absent or unavailable limiter must not
    // silently allow unmetered requests.
    let rl: Ratelimit | null
    let ipRl: Ratelimit | null
    try {
      rl = getLimiter()
      ipRl = getIpLimiter()
    } catch {
      return NextResponse.json({ ok: false, error: 'المساعد غير متاح مؤقتًا' }, { status: 503 })
    }
    if (!rl || !ipRl) {
      return NextResponse.json({ ok: false, error: 'المساعد غير متاح مؤقتًا' }, { status: 503 })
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
          { ok: false, error: 'عدد كبير من الأسئلة — استنى شوية وجرب تاني' },
          { status: 429 },
        )
      }
    } catch {
      return NextResponse.json({ ok: false, error: 'المساعد غير متاح مؤقتًا' }, { status: 503 })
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

    const { message, history } = parsed.data

    // حماية ضد prompt injection
    if (hasPromptInjection(message)) {
      return NextResponse.json(
        {
          ok: true,
          reply: 'مش هينفع يا صاحبي 😅 أنا هنا أساعدك تكتشف أماكن قريبة منك. تحب تبدأ بإيه؟',
        },
        { status: 200 },
      )
    }

    // فلتر الـ history من أي حقن
    // History comes from the browser and can be forged. Reuse only prior
    // user messages; never treat client-supplied assistant/tool text as trusted.
    const safeHistory = history.filter(
      (entry) => entry.role === 'user' && !hasPromptInjection(entry.content),
    )

    const res = await runAgent(message, safeHistory)

    if (!res.ok) {
      console.error('[AI Chat API] agent failed:', res.error)
      return NextResponse.json(
        { ok: false, error: 'المساعد غير متاح مؤقتًا. حاول مرة أخرى.' },
        { status: 500 },
      )
    }
    return NextResponse.json(res)
  } catch (err) {
    console.error('[AI Chat API]', (err as Error).message)
    return NextResponse.json({ ok: false, error: 'حصلت مشكلة — جرب تاني' }, { status: 500 })
  }
}
