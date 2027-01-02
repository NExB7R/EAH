import type { Metadata } from 'next'
import { buildPublicPageSocialMetadata } from '@/lib/seo/static-page-metadata'
import SecondaryHero from '@/components/secondary-hero'
import {
  CheckCircleIcon,
  SparklesIcon,
  LampIcon,
  TrendingUpIcon,
  StoreIcon,
  TargetIcon,
} from '@/components/icons'
import styles from './roadmap.module.css'

export const metadata: Metadata = {
  title: 'خطتنا',
  description: 'اللي خلص، اللي جاي، والرؤية الطويلة',
  ...buildPublicPageSocialMetadata('/roadmap', 'خطتنا', 'اللي خلص، اللي جاي، والرؤية الطويلة'),
}

export const revalidate = 3600

type Item = {
  title: string
  body: string
  status: 'done' | 'current' | 'next' | 'future'
}

const PHASES: {
  key: string
  title: string
  Icon: React.ComponentType<{ size?: number }>
  items: Item[]
}[] = [
  {
    key: 'v1',
    title: 'الأساس الحالي — قيد الاستكمال',
    Icon: CheckCircleIcon,
    items: [
      {
        title: 'الاكتشاف والبحث',
        body: 'الواجهة والبحث والفلاتر موجودة؛ لا توجد أنشطة عامة غير تجريبية في المعاينة الحالية.',
        status: 'current',
      },
      {
        title: 'صفحة النشاط',
        body: 'مكونات الصور والفروع والمنيو والموقع موجودة؛ بيانات الصور والفروع والمواقع والمنيو تحتاج استكمالًا واختبارًا.',
        status: 'current',
      },
      {
        title: 'مساحة المستخدم',
        body: 'صفحات الحساب والمفضلات والطلبات والنقاط موجودة؛ لا يوجد حساب مستخدم حقيقي أو رحلة مستخدم مكتملة للاختبار بعد.',
        status: 'current',
      },
      {
        title: 'لوحة إدارة النشاط',
        body: 'لوحة الإدارة والعروض والطلبات والتحليلات موجودة؛ لا يوجد حساب فعلي لصاحب نشاط أو نشاط مرتبط به لاختبار الرحلة.',
        status: 'current',
      },
      {
        title: 'إدارة الأدمن',
        body: 'مسارات الإدارة الأساسية موجودة؛ دورة إنشاء النشاط وربط المالك والصور والنشر تحتاج اختبارًا كاملًا على بيانات QA معزولة.',
        status: 'current',
      },
      {
        title: 'التقييمات والتعليقات',
        body: 'مسارات القراءة والكتابة والمراجعة موجودة؛ الجداول الحية لا تحتوي تقييمات أو تعليقات، واختبارات الصلاحيات تحتاج QA مستقلة.',
        status: 'current',
      },
      {
        title: 'التثبيت والإشعارات',
        body: 'أساس PWA وWeb Push موجود؛ لا توجد اشتراكات Push أو رحلة إشعار فعلية مثبتة حتى الآن.',
        status: 'current',
      },
    ],
  },
  {
    key: 'v1.5',
    title: 'إغلاق النواقص قبل اعتماد الإصدار الأول',
    Icon: SparklesIcon,
    items: [
      {
        title: 'رحلة النشاط من الإنشاء إلى الظهور',
        body: 'إنشاء بلا مالك أو ربط مالك اختياري، حفظ الصور والبيانات، النشر، ثم ظهوره في البحث والصفحة العامة.',
        status: 'current',
      },
      {
        title: 'اختبار الأدوار الثلاثة',
        body: 'الزائر والمستخدم وصاحب النشاط المرتبط بنشاط وصاحب النشاط غير المرتبط بنشاط والحساب المقيد، مع فحص الوصول المباشر والصلاحيات.',
        status: 'current',
      },
      {
        title: 'استرجاع الحساب',
        body: 'استعادة كلمة السر عبر الهاتف غير متاحة آليًا حاليًا؛ يلزم اعتماد قناة تحقق وتنفيذها واختبارها.',
        status: 'current',
      },
      {
        title: 'حقوق الحساب والخصوصية',
        body: 'مسار حذف الحساب وتنزيل نسخة كاملة من البيانات ومصفوفة الاحتفاظ والحذف لم تكتمل بعد.',
        status: 'current',
      },
      {
        title: 'الحملات وقياس الإعلانات',
        body: 'المسار القديم للإعلانات موجود؛ إدارة الحملات الجديدة وقياس الظهور والنقرات والتقارير غير متكاملة بعد.',
        status: 'current',
      },
      {
        title: 'المراجعة البصرية واختبار المتصفح',
        body: 'لقطات فعلية للموبايل والتابلت والديسكتوب، واختبار حالات التحميل والفراغ والخطأ والنجاح على نسخة منشورة.',
        status: 'current',
      },
    ],
  },
  {
    key: 'v2',
    title: 'مرحلة النمو — بعد إثبات التشغيل',
    Icon: LampIcon,
    items: [
      {
        title: 'الدفع الإلكتروني والفواتير',
        body: 'اختيار مزود الدفع واعتماد دورة التحصيل والإلغاء والاسترداد والفواتير.',
        status: 'next',
      },
      {
        title: 'تطبيق موبايل أصلي',
        body: 'تطبيقات iOS وAndroid بعد استقرار تجربة PWA والرحلات الأساسية.',
        status: 'next',
      },
      {
        title: 'تشغيل السائقين والتوصيل',
        body: 'إدارة السائقين والتوزيع والتسليم بعد اعتماد نموذج التشغيل.',
        status: 'future',
      },
      {
        title: 'التتبع المباشر',
        body: 'تتبع الطلبات والتوصيل في الوقت الفعلي بعد اكتمال دورة الطلب.',
        status: 'future',
      },
    ],
  },
  {
    key: 'v3',
    title: 'الرؤية طويلة المدى',
    Icon: TrendingUpIcon,
    items: [
      {
        title: 'التوسع الجغرافي',
        body: 'القليوبية ثم الدلتا بعد ثبات التشغيل في النطاق الأول.',
        status: 'future',
      },
      {
        title: 'مساعد ذكي متكامل',
        body: 'توصيات متقدمة وكشف احتيال؛ أي إجراء يغيّر بيانات يحتاج صلاحية وتأكيدًا وسجل تدقيق.',
        status: 'future',
      },
      {
        title: 'منظومة الشركاء',
        body: 'نموذج شراكة وخدمات إضافية للأنشطة بعد ثبوت احتياج السوق.',
        status: 'future',
      },
      {
        title: 'التوسع إلى آلاف الأنشطة',
        body: 'نمو تدريجي مبني على بيانات استخدام حقيقية ومؤشرات تشغيل مستقرة.',
        status: 'future',
      },
    ],
  },
]

const STATUS_META = {
  done: { label: 'خلص', cls: 'done' },
  current: { label: 'قيد التنفيذ', cls: 'current' },
  next: { label: 'قريب', cls: 'next' },
  future: { label: 'مستقبل', cls: 'future' },
}

export default function RoadmapPage() {
  return (
    <main className={styles.page}>
      <SecondaryHero title="خطتنا" activeKey="roadmap" />

      <div className={styles.container}>
        <section className={styles.hero}>
          <div className={styles.heroBadge}>
            <TargetIcon size={14} />
            <span>بنشتغل خطوة بخطوة</span>
          </div>
          <h1 className={styles.heroTitle}>الطريق لـ EAH الكامل</h1>
          <p className={styles.heroText}>
            من نسخة تجريبية لـ منصة اكتشاف محلية كاملة. كل إصدار يبنى على اللي قبله.
          </p>
        </section>

        <div className={styles.timeline}>
          {PHASES.map((phase, idx) => (
            <section key={phase.key} className={styles.phase}>
              <div className={styles.phaseHead}>
                <span className={styles.phaseNum}>{String(idx + 1).padStart(2, '0')}</span>
                <span className={styles.phaseIcon}>
                  <phase.Icon size={20} />
                </span>
                <h2 className={styles.phaseTitle}>{phase.title}</h2>
              </div>

              <div className={styles.items}>
                {phase.items.map((item) => {
                  const meta = STATUS_META[item.status]
                  return (
                    <article key={item.title} className={styles.item}>
                      <div className={styles.itemHead}>
                        <h3 className={styles.itemTitle}>{item.title}</h3>
                        <span className={`${styles.badge} ${styles[meta.cls]}`}>{meta.label}</span>
                      </div>
                      <p className={styles.itemBody}>{item.body}</p>
                    </article>
                  )
                })}
              </div>
            </section>
          ))}
        </div>

        <section className={styles.cta}>
          <StoreIcon size={26} />
          <h2 className={styles.ctaTitle}>عايز تكون جزء من الرحلة؟</h2>
          <p className={styles.ctaText}>سجّل نشاطك مجاناً، أو كلمنا لو عندك فكرة نضيفها للخطة.</p>
          <div className={styles.ctaRow}>
            <a href="/merchant/apply" className={styles.btnPrimary}>
              سجّل نشاطك
            </a>
            <a href="/contact" className={styles.btnGhost}>
              ابعتلنا فكرة
            </a>
          </div>
        </section>
      </div>
    </main>
  )
}
