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

export default async function CategoryChips() {
  const builtInCategories: CategoryItem[] = CHIPS.filter(
    (chip) => chip.group === 'types' && chip.action.type === 'filter' && chip.key !== 'misc',
  ).map((chip) => ({
    key: chip.key,
    label: chip.label,
    Icon: chip.Icon,
    href: `/explore?type=${encodeURIComponent(chip.action.value)}`,
  }))

  const builtInKeys = new Set(
    builtInCategories.map((category) =>
      category.label.trim().replace(/\s+/g, ' ').normalize('NFKC').toLocaleLowerCase('ar'),
    ),
  )
  const approvedTypes = await getApprovedHomeCustomBusinessTypes()
  const customCategories: CategoryItem[] = approvedTypes
    .filter((type) => !builtInKeys.has(type.key))
    .map((type) => ({
      key: `custom:${type.key}`,
      label: type.label,
      Icon: SparklesIcon,
      href: `/explore?customType=${encodeURIComponent(type.value)}`,
    }))
  const categories = [...builtInCategories, ...customCategories]

  return (
    <section className={styles.section} aria-label="تصنيفات الأنشطة">
      <div className={styles.inner}>
        <nav className={styles.slider} aria-label="تصنيفات الأنشطة">
          {categories.map((category) => (
            <Link
              key={category.key}
              href={category.href}
              className={styles.category}
              title={category.label}
              aria-label={`اكتشف أنشطة: ${category.label}`}
            >
              <span className={styles.iconWrap} aria-hidden="true">
                <category.Icon size={22} />
              </span>
              <span className={styles.label}>{category.label}</span>
            </Link>
          ))}
        </nav>
      </div>
    </section>
  )
}
