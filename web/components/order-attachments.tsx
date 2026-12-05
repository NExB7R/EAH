'use client'

import Image from 'next/image'
import type { OrderAttachmentPreview } from '@/lib/types/order-attachments'
import styles from './order-attachments.module.css'

type Props = {
  orderId: string
  attachments: OrderAttachmentPreview[]
}

export default function OrderAttachments({ orderId, attachments }: Props) {
  if (attachments.length === 0) return null

  return (
    <section className={styles.wrap} aria-label="مرفقات الطلب">
      <p className={styles.title}>مرفقات الطلب</p>
      <div className={styles.items}>
        {attachments.map((attachment, index) => {
          const src = `/api/orders/${encodeURIComponent(orderId)}/attachments/${index}`

          if (attachment.type === 'image') {
            return (
              <a
                key={index}
                className={styles.imageLink}
                href={src}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="فتح صورة مرفقة بالطلب"
              >
                <Image
                  src={src}
                  alt="صورة مرفقة بالطلب"
                  width={176}
                  height={128}
                  unoptimized
                  loading="lazy"
                  className={styles.image}
                />
              </a>
            )
          }

          return (
            <div key={index} className={styles.voice}>
              <div className={styles.voiceMeta}>
                <span>رسالة صوتية</span>
                <span>{Math.ceil(attachment.duration_sec)} ث</span>
              </div>
              <audio
                controls
                preload="none"
                src={src}
                className={styles.audio}
                aria-label="تشغيل الرسالة الصوتية للطلب"
              />
            </div>
          )
        })}
      </div>
    </section>
  )
}
