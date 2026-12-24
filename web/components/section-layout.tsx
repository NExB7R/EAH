import type { ComponentType } from 'react'
import Link from 'next/link'
import SecondaryHero from './secondary-hero'
import type { SectionTone } from './section-title'
import type { CardTone } from './business-card'
import { TargetIcon } from './icons'
import LoadMoreGrid from './load-more'
import type { PublicBusiness } from '@/lib/data'
import styles from './section-layout.module.css'

type IconComp = ComponentType<{ size?: number; className?: string }>

type Props = {
  activeKey: string
  title: string
  Icon: IconComp
  tone: SectionTone
  businesses: PublicBusiness[]
  pageSize?: number
  unavailable?: boolean
  emptyTitle?: string
  emptyDescription?: string
  qaPreview?: boolean
}

export default function SectionLayout({
  activeKey,
  title,
  Icon,
  tone,
  businesses,
  pageSize = 10,
  unavailable = false,
  emptyTitle = 'لسه مفيش حاجة هنا',
  emptyDescription = 'هنعرض المحتوى هنا بمجرد توفره.',
  qaPreview = false,
}: Props) {
  const cardTone: CardTone =
    tone === 'gold'
      ? 'gold'
      : tone === 'orange'
        ? 'orange'
        : tone === 'teal'
          ? 'teal'
          : tone === 'pink'
            ? 'pink'
            : tone === 'blue'
              ? 'blue'
              : 'purple'

  return (
    <main className={styles.page}>
      <SecondaryHero
        activeKey={activeKey}
        title={title}
        Icon={Icon}
        tone={tone}
        count={businesses.length}
      />

      <div className={styles.content}>
        {unavailable ? (
          <div className={styles.empty} role="alert">
            <div className={styles.emptyIcon}>
              <TargetIcon size={44} />
            </div>
            <h2 className={styles.emptyTitle}>تعذّر تحميل القسم</h2>
            <p className={styles.emptyText}>
              حصلت مشكلة مؤقتة أثناء تحميل البيانات. جرّب تاني أو راجع مركز المساعدة.
            </p>
            <Link href="/help" className={styles.emptyBtn}>
              مركز المساعدة
            </Link>
          </div>
        ) : businesses.length > 0 ? (
          <LoadMoreGrid businesses={businesses} tone={cardTone} pageSize={pageSize} qaPreview={qaPreview} />
        ) : (
          <div className={styles.empty}>
            <div className={styles.emptyIcon}>
              <TargetIcon size={44} />
            </div>
            <h2 className={styles.emptyTitle}>{emptyTitle}</h2>
            <p className={styles.emptyText}>{emptyDescription}</p>
            <Link href="/explore" className={styles.emptyBtn}>
              اكتشف كل حاجة
            </Link>
          </div>
        )}
      </div>
    </main>
  )
}
