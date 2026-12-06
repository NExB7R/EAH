'use server'

import { requireMerchantBusiness } from '@/lib/auth/merchant'
import QRCode from 'qrcode'
import { SITE_URL } from '@/lib/site-config'

export type QrResult = { ok: true; dataUrl: string } | { ok: false; error: string }

export async function generateBusinessQr(slug: string): Promise<QrResult> {
  const ctx = await requireMerchantBusiness()
  if (!ctx.ok || ctx.biz.slug !== slug) {
    return { ok: false, error: ctx.ok ? 'غير مصرح' : ctx.error }
  }

  const url = `${SITE_URL}/businesses/${slug}`

  try {
    const dataUrl = await QRCode.toDataURL(url, {
      errorCorrectionLevel: 'H',
      margin: 2,
      width: 1024,
      color: {
        dark: '#07020D',
        light: '#F5D9A7',
      },
    })
    return { ok: true, dataUrl }
  } catch {
    return { ok: false, error: 'فشل توليد الكود' }
  }
}
