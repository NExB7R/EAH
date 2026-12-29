import type { Metadata } from 'next'
import BrandPreviewClient from '@/components/brand-preview-client'
import { DEFAULT_TEXTS } from '@/lib/app-texts'
import { getAppTexts } from '@/lib/data/app-texts'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'معاينة هوية EAH المتحركة',
  description: 'معاينة داخلية لاتجاهات شعار EAH والمصباح وحركة الهوية.',
  robots: {
    index: false,
    follow: false,
    noarchive: true,
  },
}

export default async function BrandPreviewPage() {
  const texts = await getAppTexts().catch(() => DEFAULT_TEXTS)
  return <BrandPreviewClient texts={texts} />
}
