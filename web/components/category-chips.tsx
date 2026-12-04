'use client'

import Link from 'next/link'
import { CHIPS } from '@/lib/chips-config'
import styles from './category-chips.module.css'

// Home categories are business types only. Discovery and feature filters stay separate.
export default function CategoryChips() {
  // Keep every configured public type except the generic "misc" label on the home strip.
  // The misc type remains available to the Explore filters and existing records.
  const categories = CHIPS.filter(
    (chip) =>
      chip.group === 'types' && chip.action.type === 'filter' && chip.key !== 'misc',
  )

  return (
    <section className={styles.section} aria-label="تصنيفات الأنشطة">
      <div className={styles.inner}>
          <nav className={styles.slider} aria-label="تصنيفات الأنشطة">
          {categories.map((chip) => (
            <Link
              key={chip.key}
              href={`/explore?type=${encodeURIComponent(chip.action.value)}`}
              className={styles.category}
            >
              <span className={styles.iconWrap} aria-hidden="true">
                <chip.Icon size={22} />
              </span>
              <span className={styles.label}>{chip.label}</span>
            </Link>
          ))}
        </nav>
      </div>
    </section>
  )
}
