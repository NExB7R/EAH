import Link from 'next/link'
import styles from './home-wishes.module.css'

const WISHES = [
  { label: 'جعان وعايز آكل', q: 'مطعم', emoji: '🍽️' },
  { label: 'محتاج صيدلية', q: 'صيدلية', emoji: '💊' },
  { label: 'عايز حاجة توصلني', q: 'توصيل', emoji: '🛵' },
  { label: 'قعدة حلوة', q: 'كافيه', emoji: '☕' },
]

export default function HomeWishes() {
  return (
    <section className={styles.section} aria-labelledby="wishes-title">
      <h2 id="wishes-title" className={styles.title}>
        نفسك في إيه دلوقتي؟
      </h2>
      <ul className={styles.row}>
        {WISHES.map((wish) => (
          <li key={wish.q} className={styles.item}>
            <Link href={`/explore?q=${encodeURIComponent(wish.q)}`} className={styles.card}>
              <span className={styles.emoji} aria-hidden>
                {wish.emoji}
              </span>
              {wish.label}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
