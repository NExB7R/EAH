// مصدر واحد لأقسام الإدارة: الشريط الجانبي ومركز التحكم
import {
  AlertIcon,
  BellIcon,
  BroadcastIcon,
  CheckCircleIcon,
  CrownGoldIcon,
  FileTextIcon,
  SettingsIcon,
  ShieldCheckIcon,
  SparklesIcon,
  StoreIcon,
  TagIcon,
  TrendingUpIcon,
  UserIcon,
} from '@/components/icons'

export const CONTROL_GROUPS = [
  {
    title: 'الأنشطة والمحتوى',
    items: [
      {
        href: '/admin/businesses/new',
        label: 'إضافة نشاط',
        desc: 'أنشئ صفحة نشاط جديدة',
        Icon: StoreIcon,
      },
      {
        href: '/admin/businesses?status=pending',
        label: 'مراجعة الأنشطة',
        desc: 'اعتماد أو استكمال البيانات',
        Icon: CheckCircleIcon,
      },
      {
        href: '/admin/business-types',
        label: 'التصنيفات',
        desc: 'أنواع الأنشطة والطلبات',
        Icon: TagIcon,
      },
      {
        href: '/admin/featured',
        label: 'المميزون',
        desc: 'ترتيب وإدارة الظهور المميز',
        Icon: CrownGoldIcon,
      },
    ],
  },
  {
    title: 'التشغيل والمتابعة',
    items: [
      {
        href: '/admin/orders',
        label: 'إدارة الطلبات',
        desc: 'تابع حالة الطلبات اليومية',
        Icon: FileTextIcon,
      },
      {
        href: '/admin/users',
        label: 'المستخدمون',
        desc: 'الحسابات والأدوار والحالة',
        Icon: UserIcon,
      },
      {
        href: '/admin/moderation',
        label: 'المراجعة والإشراف',
        desc: 'التقييمات والبلاغات',
        Icon: ShieldCheckIcon,
      },
    ],
  },
  {
    title: 'المواسم والتواصل',
    items: [
      {
        href: '/admin/settings#seasonal-editions',
        label: 'المواسم المصرية',
        desc: 'رمضان، العيد، الكريسماس، والمزيد',
        Icon: SparklesIcon,
      },
      {
        href: '/admin/announcements',
        label: 'الإعلانات',
        desc: 'البانرات ورسائل الواجهة',
        Icon: BroadcastIcon,
      },
      {
        href: '/admin/notifications',
        label: 'مركز الإشعارات',
        desc: 'رسائل المنصة وسجلها',
        Icon: BellIcon,
      },
    ],
  },
  {
    title: 'النظام والتحكم',
    items: [
      {
        href: '/admin/settings',
        label: 'إعدادات المنصة',
        desc: 'التواصل والتشغيل والمواسم',
        Icon: SettingsIcon,
      },
      {
        href: '/admin/studio',
        label: 'استوديو الميزات',
        desc: 'تفعيل الأقسام والنصوص',
        Icon: TrendingUpIcon,
      },
      {
        href: '/admin/health',
        label: 'صحة النظام',
        desc: 'المراقبة وجاهزية التشغيل',
        Icon: AlertIcon,
      },
    ],
  },
]
