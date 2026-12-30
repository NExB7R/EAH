import Image from 'next/image'
import styles from './hero-brand.module.css'

/** اللوجو طالع من المصباح. اللمس يسحب الدخان جواه، والمصباح يكبر ويتقلب */
export default function HeroBrand() {
  return (
    <div className={styles.brand}>
      <div className={styles.stage} tabIndex={0} role="img" aria-label="EAH اللى نفسك فيه">
        <Image
          className={styles.smoke}
          src="/eah-word.webp"
          alt=""
          width={640}
          height={458}
          sizes="(max-width: 640px) 92vw, 430px"
          priority
        />
        <Image
          className={styles.lamp}
          src="/eah-crown.webp"
          alt=""
          width={480}
          height={365}
          sizes="(max-width: 640px) 64vw, 300px"
        />
      </div>
      <p className={styles.slogan}>اللى نفسك فيه؟</p>
    </div>
  )
}
