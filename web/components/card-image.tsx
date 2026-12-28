'use client'

import { useState } from 'react'
import Image from 'next/image'
import styles from './business-card.module.css'
import { getPublicCloudinaryImageUrl } from '@/lib/cloudinary-image-url'

type Props = {
  logoUrl: string | null
  coverUrl: string | null
  alt: string
  initial: string
}

/**
 * The cover is the card's primary image. The logo is a small brand marker,
 * never a replacement for a real cover photo. When the cover is missing or
 * fails to load, fall back to the logo and then the activity initial.
 */
export default function CardImage({ logoUrl, coverUrl, alt, initial }: Props) {
  const [failedLogoUrl, setFailedLogoUrl] = useState<string | null>(null)
  const [failedCoverUrl, setFailedCoverUrl] = useState<string | null>(null)

  const showCover = Boolean(coverUrl && coverUrl !== failedCoverUrl)
  const showLogo = Boolean(logoUrl && logoUrl !== failedLogoUrl)

  if (showCover) {
    return (
      <>
        <Image
          src={getPublicCloudinaryImageUrl(coverUrl, 720) ?? coverUrl!}
          alt={alt}
          fill
          loading="lazy"
          sizes="auto, (max-width: 400px) 200px, (max-width: 640px) 220px, 280px"
          className={styles.cover}
          onError={() => setFailedCoverUrl(coverUrl)}
        />
        {showLogo && (
          <span className={styles.logoBadge} aria-hidden="true">
            <Image
              src={getPublicCloudinaryImageUrl(logoUrl, 128) ?? logoUrl!}
              alt=""
              fill
              sizes="44px"
              className={styles.logoBadgeImg}
              onError={() => setFailedLogoUrl(logoUrl)}
            />
          </span>
        )}
      </>
    )
  }

  if (showLogo) {
    return (
      <Image
        src={getPublicCloudinaryImageUrl(logoUrl, 560) ?? logoUrl!}
        alt={alt}
        fill
        loading="lazy"
        sizes="auto, (max-width: 400px) 200px, (max-width: 640px) 220px, 280px"
        className={styles.logo}
        onError={() => setFailedLogoUrl(logoUrl)}
      />
    )
  }

  return (
    <div className={styles.placeholder} aria-hidden>
      <span className={styles.placeholderBrand}>EAH</span>
      <span className={styles.placeholderInitial}>{initial}</span>
      <span className={styles.placeholderCaption}>نشاط على EAH</span>
    </div>
  )
}
