import Image from 'next/image'
import styles from './hero-brand.module.css'

/** اللوجو طالع من المصباح. اللمس يسحب الدخان جواه، والمصباح يكبر ويتقلب */
export default function HeroBrand({ line1, line2 }: { line1: string; line2: string }) {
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
        <div className={styles.lamp} aria-hidden="true">
          <Image
            className={styles.lampArt}
            src="/eah-crown.webp"
            alt=""
            width={480}
            height={365}
            sizes="(max-width: 640px) 76vw, 340px"
          />
          <span className={styles.engraved}>
            <span>{line1}</span>
            <span>{line2}</span>
          </span>
        </div>
      </div>
      <p className={styles.slogan}>اللى نفسك فيه؟</p>
    </div>
  )
}
