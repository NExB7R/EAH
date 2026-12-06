import Link from 'next/link'
import { SparklesIcon } from '@/components/icons'
import { CHIPS, type Chip } from '@/lib/chips-config'
import { getApprovedHomeCustomBusinessTypes } from '@/lib/data/businesses'
import styles from './category-chips.module.css'

type CategoryItem = {
  key: string
  label: string
  Icon: Chip['Icon']
  href: string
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

function getShortcutHref(chip: Chip): string {
  const destinations: Record<string, string> = {
    offers: '/offers',
    trending: '/trends',
    recommend: '/suggest',
    open: '/explore?open=1',
    'online-orders': '/explore?online=1',
    nearby: '/nearby',
  }

  return destinations[chip.key] ?? '/explore'
}

function getShortcuts(group: Chip['group']): CategoryItem[] {
  return CHIPS.filter((chip) => chip.group === group).map((chip) => ({
    key: chip.key,
    label: chip.label,
    Icon: chip.Icon,
    href: getShortcutHref(chip),
  }))
}

function normalizeLabel(value: string): string {
  return value.trim().replace(/\s+/g, ' ').normalize('NFKC').toLocaleLowerCase('ar')
}

function CategoryCards({
  categories,
  compact = false,
}: {
  categories: CategoryItem[]
  compact?: boolean
}) {
  return (
    <div className={compact ? styles.customGrid : styles.categoryGrid}>
      {categories.map((category) => (
        <Link
          key={category.key}
          href={category.href}
          className={compact ? styles.customCategory : styles.category}
          title={category.label}
          aria-label={`اكتشف أنشطة: ${category.label}`}
        >
          <span className={styles.iconWrap} aria-hidden="true">
            <category.Icon size={21} />
          </span>
          <span className={styles.label}>{category.label}</span>
          {!compact && <span className={styles.categoryHint}>اكتشف الأنشطة</span>}
        </Link>
      ))}
    </div>
  )
}

function ShortcutGroup({
  title,
  label,
  items,
}: {
  title: string
  label: string
  items: CategoryItem[]
}) {
  return (
    <section className={styles.shortcutGroup} aria-label={label}>
      <h3 className={styles.shortcutTitle}>{title}</h3>
      <nav className={styles.shortcutNav} aria-label={label}>
        {items.map(({ key, label: itemLabel, Icon, href }) => (
          <Link key={key} href={href} className={styles.shortcutLink}>
            <Icon size={16} />
            <span>{itemLabel}</span>
          </Link>
        ))}
      </nav>
    </section>
  )
}

function CategoryNav({ customCategories = [] }: { customCategories?: CategoryItem[] }) {
  return (
    <section className={styles.section} aria-label="التصنيفات واختصارات التصفح">
      <div className={styles.inner}>
        <section className={styles.group} aria-labelledby="home-primary-categories">
          <div className={styles.groupHeading}>
            <div>
              <span className={styles.eyebrow}>اختار المجال</span>
              <h2 className={styles.groupTitle} id="home-primary-categories">
                تصنيفات الأنشطة
              </h2>
            </div>
            <Link href="/explore" className={styles.allLink}>
              كل الأنشطة
            </Link>
          </div>
          <nav aria-label="تصنيفات الأنشطة">
            <CategoryCards categories={getPrimaryCategories()} />
          </nav>
        </section>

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
              <CategoryCards categories={customCategories} compact />
            </nav>
          </section>
        )}

        <div className={styles.shortcutGroups}>
          <ShortcutGroup
            title="تصفية سريعة"
            label="فلاتر الأنشطة"
            items={getShortcuts('features')}
          />
          <ShortcutGroup
            title="اكتشف أكثر"
            label="أقسام الاكتشاف"
            items={getShortcuts('discovery')}
          />
        </div>
      </div>
    </section>
  )
}

/** Keep all core categories and discovery links visible while custom types load. */
export function CategoryChipsFallback() {
  return <CategoryNav />
}

export default async function CategoryChips() {
  const builtInKeys = new Set(getPrimaryCategories().map((category) => normalizeLabel(category.label)))
  let approvedTypes: Awaited<ReturnType<typeof getApprovedHomeCustomBusinessTypes>> = []

  try {
    approvedTypes = await getApprovedHomeCustomBusinessTypes()
  } catch {
    // Keep primary discovery navigation available when optional custom data is unavailable.
    return <CategoryNav />
  }

  const customCategories: CategoryItem[] = approvedTypes
    .filter((type) => !builtInKeys.has(type.key))
    .map((type) => ({
      key: `custom:${type.key}`,
      label: type.label,
      Icon: SparklesIcon,
      href: `/explore?customType=${encodeURIComponent(type.value)}`,
    }))

  return <CategoryNav customCategories={customCategories} />
}
