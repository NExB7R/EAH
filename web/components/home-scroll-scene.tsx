import type { ReactNode } from 'react'
import styles from './home-scroll-scene.module.css'

export type HomeScrollSceneVariant =
  | 'hero'
  | 'nearby'
  | 'featured'
  | 'trending'
  | 'offers'
  | 'new'
  | 'suggested'
  | 'worlds'

type Props = {
  variant: HomeScrollSceneVariant
  children: ReactNode
}

export default function HomeScrollScene({ variant, children }: Props) {
  return (
    <div className={styles.scene + ' ' + styles[variant]} data-eah-scroll-scene={variant}>
      {children}
    </div>
  )
}
