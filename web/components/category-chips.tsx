import Link from 'next/link'
import { SparklesIcon, StoreIcon } from '@/components/icons'
import { CHIPS, type Chip } from '@/lib/chips-config'
import { getApprovedHomeCustomBusinessTypes } from '@/lib/data/businesses'
import styles from './category-chips.module.css'

type CategoryItem = {
  key: string
  label: string
  Icon: Chip['Icon']
  href: string
  emphasis?: boolean
}

function getPrimaryCategories(): CategoryItem[] {
  return CHIPS.filter((chip) => chip.group === 'types' && chip.action.type === 'filter').map(
    (chip) => ({
      key: chip.key,
      label: chip.label,
      Icon: chip.Icon,
      href: `/explore?type=${encodeURIComponent(chip.action.value)}`,
    }),
  )
}

function normalizeLabel(value: string): string {
  return value.trim().replace(/\s+/g, ' ').normalize('NFKC').toLocaleLowerCase('ar')
}

function CategoryCards({
  categories,
  compact = false,
  qaPreview = false,
}: {
  categories: CategoryItem[]
  compact?: boolean
  qaPreview?: boolean
}) {
  return (
    <div className={compact ? styles.customGrid : styles.categoryGrid}>
      {categories.map((category) => (
        <Link
          key={category.key}
          href={
            qaPreview
              ? `${category.href}${category.href.includes('?') ? '&' : '?'}qaPreview=1`
              : category.href
          }
          className={[
            compact ? styles.customCategory : styles.category,
            category.emphasis ? styles.allCategory : '',
          ]
            .filter(Boolean)
            .join(' ')}
          title={category.label}
          aria-label={category.label}
        >
          <span className={styles.iconWrap} aria-hidden="true">
            <category.Icon size={21} />
          </span>
          <span className={styles.label}>{category.label}</span>
        </Link>
      ))}
    </div>
  )
}

function CategoryNav({
  customCategories = [],
  qaPreview = false,
}: {
  customCategories?: CategoryItem[]
  qaPreview?: boolean
}) {
  const categories: CategoryItem[] = [
    ...getPrimaryCategories(),
    {
      key: 'all',
      label: 'كل الأنشطة',
      Icon: StoreIcon,
      href: '/explore',
      emphasis: true,
    },
  ]

  return (
    <section className={styles.section} aria-label="التصنيفات الرئيسية">
      <div className={styles.inner}>
        <nav aria-label="تصنيفات الأنشطة">
          <h2 className={styles.srOnly}>تصنيفات الأنشطة</h2>
          <CategoryCards categories={categories} qaPreview={qaPreview} />
        </nav>

        {customCategories.length > 0 && (
          <section className={styles.customGroup} aria-labelledby="home-custom-categories">
            <div className={styles.groupHeading}>
              <div>
                <span className={styles.eyebrow}>داخل تصنيف أنشطة أخرى</span>
                <h3 className={styles.groupTitle} id="home-custom-categories">
                  أنواع فرعية معتمدة
                </h3>
              </div>
            </div>
            <p className={styles.groupDescription}>
              تظهر الأنواع الفرعية بعد اعتمادها إداريًا ونشر نشاط واحد منها على الأقل.
            </p>
            <nav aria-label="الأنواع المعتمدة ضمن أنشطة أخرى">
              <CategoryCards categories={customCategories} compact qaPreview={qaPreview} />
            </nav>
          </section>
        )}
      </div>
    </section>
  )
}

/** Keep all core categories visible while optional custom types load. */
export function CategoryChipsFallback({ qaPreview = false }: { qaPreview?: boolean }) {
  return <CategoryNav qaPreview={qaPreview} />
}

export default async function CategoryChips({ qaPreview = false }: { qaPreview?: boolean }) {
  const builtInKeys = new Set(getPrimaryCategories().map((category) => normalizeLabel(category.label)))
  let approvedTypes: Awaited<ReturnType<typeof getApprovedHomeCustomBusinessTypes>> = []

  try {
    approvedTypes = await getApprovedHomeCustomBusinessTypes()
  } catch {
    // Keep primary discovery navigation available when optional custom data is unavailable.
    return <CategoryNav qaPreview={qaPreview} />
  }

  const customCategories: CategoryItem[] = approvedTypes
    .filter((type) => !builtInKeys.has(normalizeLabel(type.key)))
    .map((type) => ({
      key: `custom:${type.key}`,
      label: type.label,
      Icon: SparklesIcon,
      href: `/explore?customType=${encodeURIComponent(type.value)}`,
    }))

  return <CategoryNav customCategories={customCategories} qaPreview={qaPreview} />
}
