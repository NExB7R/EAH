import type { Metadata } from 'next'
import { SearchIcon } from '@/components/icons'
import SecondaryHero from '@/components/secondary-hero'
import FindByPhone from '@/components/find-by-phone'
import styles from './find.module.css'

export const metadata: Metadata = {
  title: 'ابحث برقم',
  description: 'تحقق من تسجيل رقم في EAH',
  robots: { index: false, follow: true },
}

export default function FindPage() {
  return (
    <>
      <SecondaryHero title="ابحث برقم" Icon={SearchIcon} tone="gold" showNav={false} />
      <main className={styles.wrap}>
        <FindByPhone />
      </main>
    </>
  )
}
