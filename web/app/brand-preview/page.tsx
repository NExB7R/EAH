import type { Metadata } from 'next'
import BrandPreviewClient from '@/components/brand-preview-client'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'معاينة هوية EAH',
  description: 'معاينة داخلية للشعار الكامل وأيقونة الفانوس وحركة الهوية.',
  robots: {
    index: false,
    follow: false,
    noarchive: true,
  },
}

export default function BrandPreviewPage() {
  return <BrandPreviewClient />
}
