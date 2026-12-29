import LampArt from './lamp-art'
import styles from './hero-lamp.module.css'

type Props = { line1: string; line2: string }

/** الاسم والسلوجان والهوك طالعين من المصباح. اللمس يدخلهم فيه ويقلبه */
export default function HeroLamp({ line1, line2 }: Props) {
  return (
    <div className={styles.stage} tabIndex={0}>
      <div className={styles.words}>
        <span className={styles.name}>EAH</span>
        <span className={styles.slogan}>اللى نفسك فيه؟</span>
        <h1 className={styles.hook} elementtiming="hero-h1">
          <span>{line1}</span> <span>{line2}</span>
        </h1>
      </div>
      <svg className={styles.smoke} viewBox="0 0 60 100" aria-hidden="true">
        <path d="M20 100C-5 70 50 65 25 42C8 25 30 8 55 0C38 22 62 30 45 52C25 72 40 80 20 100Z" />
      </svg>
      <div className={styles.flip} aria-hidden="true">
        <div className={styles.face}>
          <LampArt />
        </div>
        <div className={`${styles.face} ${styles.back}`}>
          <LampArt />
          <span className={styles.engraved}>اللى نفسك فيه</span>
        </div>
      </div>
    </div>
  )
}
