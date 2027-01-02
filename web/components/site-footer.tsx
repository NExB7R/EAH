import Link from 'next/link'
import { shouldRenderPublicChrome } from '@/lib/navigation/public-chrome'
import SecondaryHero from './secondary-hero'
import Signature from './signature'
import PalestineHeart from './palestine-heart'
import {
  WhatsAppIcon,
  FacebookIcon,
  BroadcastIcon,
  TargetIcon,
  CrownGoldIcon,
  TrendingUpIcon,
  GiftIcon,
  LampIcon,
  MapPinIcon,
  StoreIcon,
  FileTextIcon,
  ShieldCheckIcon,
  CookieIcon,
  PhoneIcon,
  ArrowLeftIcon,
} from './icons'
import styles from './site-footer.module.css'
import { getAppTexts } from '@/lib/data/app-texts'
import { getPublicContactSettings } from '@/lib/data/site-settings'

const COLUMNS = [
  {
    key: 'customers',
    title: 'للمستخدمين',
    Icon: TargetIcon,
    links: [
      { href: '/', label: 'الرئيسية', Icon: TargetIcon },
      { href: '/explore', label: 'استكشف الأنشطة', Icon: MapPinIcon },
      { href: '/featured', label: 'المميزون', Icon: CrownGoldIcon },
      { href: '/trends', label: 'الترند', Icon: TrendingUpIcon },
      { href: '/offers', label: 'العروض', Icon: GiftIcon },
      { href: '/new', label: 'الأنشطة الجديدة', Icon: LampIcon },
      { href: '/nearby', label: 'قريب منك', Icon: MapPinIcon },
    ],
  },
  {
    key: 'merchants',
    title: 'لأصحاب الأنشطة',
    Icon: StoreIcon,
    links: [
      { href: '/merchant/apply', label: 'سجّل نشاطك', Icon: StoreIcon },
      { href: '/pricing', label: 'الباقات', Icon: FileTextIcon },
      { href: '/advertise', label: 'أعلن معانا', Icon: TrendingUpIcon },
    ],
  },
  {
    key: 'about',
    title: 'عن EAH',
    Icon: ShieldCheckIcon,
    links: [
      { href: '/about', label: 'مين إحنا', Icon: ShieldCheckIcon },
      { href: '/contact', label: 'تواصل معانا', Icon: PhoneIcon },
      { href: '/trust', label: 'معايير الثقة والتوثيق', Icon: ShieldCheckIcon },
      { href: '/faq', label: 'الأسئلة الشائعة', Icon: FileTextIcon },
      { href: '/help', label: 'مركز المساعدة', Icon: ShieldCheckIcon },
      { href: '/support-palestine', label: 'دعم فلسطين', Icon: MapPinIcon },
    ],
  },
  {
    key: 'legal',
    title: 'قانوني',
    Icon: FileTextIcon,
    links: [
      { href: '/terms', label: 'الشروط', Icon: FileTextIcon },
      { href: '/privacy', label: 'الخصوصية', Icon: ShieldCheckIcon },
      { href: '/cookies', label: 'الكوكيز', Icon: CookieIcon },
    ],
  },
]

export default async function SiteFooter() {
  if (!(await shouldRenderPublicChrome())) return null

  const [textsResult, contactsResult] = await Promise.allSettled([
    getAppTexts(),
    getPublicContactSettings(),
  ])
  if (textsResult.status === 'rejected') {
    console.error('[SiteFooter] copyright text unavailable:', textsResult.reason)
  }
  if (contactsResult.status === 'rejected') {
    console.error('[SiteFooter] public contact settings unavailable:', contactsResult.reason)
  }
  const texts =
    textsResult.status === 'fulfilled'
      ? textsResult.value
      : { footer_copyright: 'جميع الحقوق محفوظة © EAH' }
  const contacts =
    contactsResult.status === 'fulfilled'
      ? contactsResult.value
      : {
          enabled: false,
          whatsappChannelUrl: null,
          facebookUrl: null,
          supportWhatsappUrl: null,
        }

  // شيلنا كارت الإيميل — بس واتساب + فيسبوك + قناة واتساب
  const contactCards = [
    {
      key: 'whatsapp-channel',
      href: contacts.whatsappChannelUrl,
      title: 'قناة واتساب الرسمية',
      description: contacts.whatsappChannelUrl
        ? 'تحديثات المنصة والإعلانات'
        : 'سيتم التفعيل بعد اعتماد بيانات التواصل الرسمية',
      Icon: BroadcastIcon,
      tone: styles.channel,
      external: true,
    },
    {
      key: 'facebook',
      href: contacts.facebookUrl,
      title: 'صفحة EAH الرسمية',
      description: contacts.facebookUrl
        ? 'الأخبار والمحتوى المنشور'
        : 'سيتم التفعيل بعد اعتماد بيانات التواصل الرسمية',
      Icon: FacebookIcon,
      tone: styles.facebook,
      external: true,
    },
    {
      key: 'support-whatsapp',
      href: contacts.supportWhatsappUrl,
      title: 'تواصل مع الدعم',
      description: contacts.supportWhatsappUrl
        ? 'قناة التواصل المعتمدة للمنصة'
        : 'سيتم التفعيل بعد اعتماد بيانات التواصل الرسمية',
      Icon: WhatsAppIcon,
      tone: styles.whatsapp,
      external: true,
    },
  ]

  return (
    <footer className={styles.footer}>
      <div className={styles.glow} aria-hidden />

      <div className={styles.heroWrap}>
        <SecondaryHero showNav={false} compact />
      </div>

      <div className={styles.container}>
        {contacts.enabled && (
          <div className={styles.contacts} role="group" aria-label="قنوات التواصل الرسمية">
            {contactCards.map(({ key, href, title, description, Icon, tone, external }) => {
              const className = [styles.card, tone, !href && styles.disabledCard]
                .filter(Boolean)
                .join(' ')
              const content = (
                <>
                  <span className={styles.cardIcon}>
                    <Icon size={22} />
                  </span>
                  <span className={styles.cardBody}>
                    <strong className={styles.cardTitle}>{title}</strong>
                    <small className={styles.cardSub}>{description}</small>
                  </span>
                </>
              )

              return href ? (
                <a
                  key={key}
                  href={href}
                  target={external ? '_blank' : undefined}
                  rel={external ? 'noopener noreferrer' : undefined}
                  className={className}
                >
                  {content}
                  <ArrowLeftIcon size={14} className={styles.cardArrow} />
                </a>
              ) : (
                <div key={key} className={className} aria-disabled="true">
                  {content}
                  <span className={styles.disabledStatus}>قريبًا</span>
                </div>
              )
            })}
          </div>
        )}

        <nav className={styles.columns} aria-label="روابط الفوتر">
          {COLUMNS.map(({ key, title, Icon, links }) => (
            <div key={key} className={styles.col}>
              <h2 className={styles.colTitle}>
                <span className={styles.colIcon}>
                  <Icon size={14} />
                </span>
                <span>{title}</span>
              </h2>
              <ul className={styles.colList}>
                {links.map(({ href, label, Icon: LIcon }) => (
                  <li key={href}>
                    <Link href={href} className={styles.colLink}>
                      <LIcon size={12} />
                      <span>{label}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>

        <nav className={styles.mobileColumns} aria-label="روابط المنصة">
          <h2 className={styles.mobileNavTitle}>روابط المنصة</h2>
          {COLUMNS.map(({ key, title, Icon, links }) => (
            <details key={key} className={styles.mobileGroup}>
              <summary className={styles.mobileGroupSummary}>
                <span className={styles.mobileGroupIcon} aria-hidden="true">
                  <Icon size={16} />
                </span>
                <span className={styles.mobileGroupTitle}>{title}</span>
              </summary>
              <ul className={styles.colList}>
                {links.map(({ href, label, Icon: LIcon }) => (
                  <li key={href}>
                    <Link href={href} className={styles.colLink}>
                      <LIcon size={12} />
                      <span>{label}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </details>
          ))}
        </nav>
      </div>

      <div
        className={styles.brandBar}
        data-testid="footer-brand-band"
        aria-label="هوية EAH وحقوق النشر"
      >
        <div className={styles.brandInner}>
          <div className={styles.palestine}>
            <PalestineHeart />
          </div>
          <div className={styles.signature}>
            <Signature />
          </div>
          <div className={styles.bottom}>
            <p className={styles.copyright}>{texts.footer_copyright}</p>
          </div>
        </div>
      </div>
    </footer>
  )
}
