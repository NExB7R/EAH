import { ImageResponse } from 'next/og'
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'

export const alt = 'EAH — اللي نفسك فيه؟'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

export default async function OG() {
  const wordmark = await readFile(join(process.cwd(), 'public/eah-word.webp'))
  const wordmarkSrc = `data:image/webp;base64,${wordmark.toString('base64')}`
  const font = await readFile(join(process.cwd(), 'public/fonts/Tajawal-Black.ttf'))

  return new ImageResponse(
    <div style={{
      width: '100%',
      height: '100%',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 4,
      background: 'radial-gradient(ellipse at 50% 38%, #2d1050 0%, #140824 48%, #07020D 100%)',
      fontFamily: 'Tajawal',
      padding: 54,
      position: 'relative',
    }}>
      <div style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        height: 5,
        background: 'linear-gradient(90deg, #8b43d0, #f1d38e, #8b43d0)',
      }} />
      <img src={wordmarkSrc} width={640} height={458} style={{ objectFit: 'contain', marginBottom: -18 }} />
      <div style={{
        fontSize: 48,
        fontWeight: 900,
        color: '#F4E4FF',
        textShadow: '0 2px 24px rgba(183,112,255,0.35)',
      }}>
        اللي نفسك فيه؟
      </div>
      <div style={{ marginTop: 12, fontSize: 26, color: '#E8C79A', fontWeight: 700 }}>
        من قلب شبين القناطر
      </div>
    </div>,
    {
      ...size,
      fonts: [{ name: 'Tajawal', data: font, weight: 900, style: 'normal' }],
    },
  )
}
