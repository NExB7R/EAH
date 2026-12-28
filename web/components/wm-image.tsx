'use client'

import { useState } from 'react'
import Image, { type ImageProps } from 'next/image'
import Watermark from './watermark'
import styles from './wm-image.module.css'
import { getPublicCloudinaryImageUrl } from '@/lib/cloudinary-image-url'

// ═══════════════════════════════════════════════════════════
// EAH — Watermarked Image
// next/image + watermark + fallback
// ⚠️ URLs خارجية غير موثوقة → unoptimized (تجنب 502 من Vercel)
// ═══════════════════════════════════════════════════════════

const TRUSTED_HOSTS = ['supabase.co', 'res.cloudinary.com']

function isTrusted(src: ImageProps['src']): boolean {
  if (typeof src !== 'string') return false
  if (src.startsWith('/') && !src.startsWith('//')) return true

  try {
    const url = new URL(src)
    if (url.protocol !== 'https:' || url.username || url.password) return false
    return TRUSTED_HOSTS.some(
      (host) => url.hostname === host || url.hostname.endsWith('.' + host),
    )
  } catch {
    return false
  }
}

type WmImageProps = ImageProps & {
  noWatermark?: boolean
  /** Target Cloudinary delivery width in CSS-independent source pixels. */
  cloudinaryWidth?: number
}

export default function WmImage({
  noWatermark = false,
  cloudinaryWidth = 1200,
  className,
  alt = '',
  src,
  ...props
}: WmImageProps) {
  const [failed, setFailed] = useState(false)

  if (failed) {
    return (
      <div
        className={`${className ?? ''} ${styles.failed} ${props.fill ? styles.failedFill : ''}`}
        aria-hidden
      />
    )
  }

  const trusted = isTrusted(src)
  const optimizedSrc =
    typeof src === 'string' ? (getPublicCloudinaryImageUrl(src, cloudinaryWidth) ?? src) : src

  const img = (
    <Image
      className={className}
      alt={alt}
      unoptimized={!trusted}
      onError={() => setFailed(true)}
      {...props}
      src={optimizedSrc}
    />
  )

  if (noWatermark) return img

  return <Watermark fill={Boolean(props.fill)}>{img}</Watermark>
}
