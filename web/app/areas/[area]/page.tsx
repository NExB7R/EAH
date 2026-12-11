import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { MapPinIcon } from '@/components/icons'
import SecondaryHero from '@/components/secondary-hero'
import LoadMoreGrid from '@/components/load-more'
import sectionStyles from '@/components/section-layout.module.css'
import { getPublishedBusinessesByArea, getPublishedBusinessCount } from '@/lib/data/businesses'
import { getBusinessTypeLabel } from '@/lib/business-type-label'
import {
  isIndexableAreaDirectory,
  MIN_INDEXABLE_AREA_BUSINESSES,
  PHASE_ONE_LOCAL_SEO_AREAS,
} from '@/lib/seo/area-directory'
import { normalizeSeoDescription } from '@/lib/seo/business-schema'
import { SITE_URL } from '@/lib/site-config'

export const dynamic = 'force-dynamic'

type Props = {
  params: Promise<{ area: string }>
}

function areaUrl(area: string): string {
  return `${SITE_URL}/areas/${encodeURIComponent(area)}`
}

function areaDescription(area: string, count: number): string {
  return normalizeSeoDescription(
    `اكتشف ${count} نشاطًا وخدمة محلية منشورة في ${area}، وتعرّف على المطاعم والصيدليات والخدمات المتاحة من خلال دليل EAH المحلي.`,
  )
}

async function getIndexableAreaCount(area: string): Promise<number | null> {
  if (!PHASE_ONE_LOCAL_SEO_AREAS.includes(area as (typeof PHASE_ONE_LOCAL_SEO_AREAS)[number])) return null

  const [count, sample] = await Promise.all([
    getPublishedBusinessCount({ area }),
    getPublishedBusinessesByArea(area, MIN_INDEXABLE_AREA_BUSINESSES),
  ])

  return isIndexableAreaDirectory(area, count, PHASE_ONE_LOCAL_SEO_AREAS) && sample.length >= MIN_INDEXABLE_AREA_BUSINESSES
    ? count
    : null
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { area } = await params
  const count = await getIndexableAreaCount(area)

  if (count === null) {
    return {
      title: 'دليل المنطقة',
      robots: { index: false, follow: true },
    }
  }

  const canonical = areaUrl(area)
  const description = areaDescription(area, count)
  const title = `أنشطة وخدمات في ${area}`

  return {
    title,
    description,
    alternates: { canonical },
    openGraph: {
      type: 'website',
      locale: 'ar_EG',
      siteName: 'EAH',
      url: canonical,
      title,
      description,
      images: [{ url: `${SITE_URL}/opengraph-image`, width: 1200, height: 630, alt: 'EAH' }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [`${SITE_URL}/opengraph-image`],
    },
  }
}

export default async function AreaDirectoryPage({ params }: Props) {
  const { area } = await params
  const [count, businesses] = await Promise.all([
    getIndexableAreaCount(area),
    PHASE_ONE_LOCAL_SEO_AREAS.includes(area as (typeof PHASE_ONE_LOCAL_SEO_AREAS)[number])
      ? getPublishedBusinessesByArea(area, 200)
      : Promise.resolve([]),
  ])

  if (count === null) notFound()

  // Never turn a failed catalogue query into an empty, indexable locality landing page.
  if (businesses.length < MIN_INDEXABLE_AREA_BUSINESSES) {
    return (
      <main className={sectionStyles.page}>
        <SecondaryHero activeKey="discover" title={`أنشطة ${area}`} Icon={MapPinIcon} tone="purple" />
        <div className={sectionStyles.content}>
          <section className={sectionStyles.empty} role="alert">
            <h2>تعذّر تحميل أنشطة المنطقة</h2>
            <p>حصلت مشكلة مؤقتة أثناء تحميل الدليل. حاول إعادة التحميل أو تواصل مع مركز المساعدة.</p>
            <Link href="/help">مركز المساعدة</Link>
          </section>
        </div>
      </main>
    )
  }

  const categories = [...new Set(businesses.map((business) => getBusinessTypeLabel(business)))]
  const categorySummary = categories.length > 0 ? categories.slice(0, 5).join('، ') : 'أنشطة وخدمات محلية'

  return (
    <main className={sectionStyles.page}>
      <SecondaryHero
        activeKey="discover"
        title={`أنشطة ${area}`}
        Icon={MapPinIcon}
        tone="purple"
        count={count}
      />
      <div className={sectionStyles.content}>
        <section aria-label={`دليل الأنشطة في ${area}`} className={sectionStyles.counter}>
          <p>{areaDescription(area, count)}</p>
          <p>التصنيفات المتاحة حاليًا: {categorySummary}.</p>
          <p>نعرض الأنشطة المنشورة فقط، وتُفتح صفحة كل نشاط لمعرفة تفاصيله ووسائل التواصل المتاحة.</p>
        </section>
        <LoadMoreGrid businesses={businesses} tone="purple" pageSize={10} />
      </div>
    </main>
  )
}
