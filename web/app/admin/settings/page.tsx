import AccountPageHeader from '@/components/account-page-header'
import { APP_VERSION } from '@/lib/version'
import { SITE_URL } from '@/lib/site-config'
import { getSiteSettingsForAdmin } from '@/lib/data/site-settings'
import SettingsForm from './settings-form'
import SettingsSystemInfo from './settings-system-info'

export const dynamic = 'force-dynamic'

export default async function AdminSettingsPage() {
  const { settings: initial, updatedAt: lastUpdated } = await getSiteSettingsForAdmin()
  const env =
    process.env.VERCEL_ENV === 'preview' ||
    (process.env.NETLIFY === 'true' && process.env.CONTEXT !== 'production')
      ? 'Preview'
      : process.env.VERCEL_ENV === 'production' ||
          (process.env.NETLIFY === 'true' && process.env.CONTEXT === 'production')
        ? 'Production'
        : process.env.NODE_ENV === 'development'
          ? 'Development'
          : 'Local'

  return (
    <div>
      <AccountPageHeader
        title="الإعدادات"
        description="تحكم في إعدادات المنصة — التعديلات بتتسجل في سجل التدقيق"
      />
      <SettingsSystemInfo
        version={APP_VERSION}
        environment={env}
        lastUpdated={lastUpdated}
        siteUrl={SITE_URL}
      />
      <SettingsForm initial={initial} />
    </div>
  )
}
