import type { Metadata } from 'next'
import { buildPublicPageSocialMetadata } from '@/lib/seo/static-page-metadata'
import Link from 'next/link'
import SecondaryHero from '@/components/secondary-hero'
import PalestineHeart from '@/components/palestine-heart'
import {
  HeartIcon,
  GlobeIcon,
  TargetIcon,
  ShieldCheckIcon,
  SparklesIcon,
  CrownGoldIcon,
  ClockIcon,
  CheckCircleIcon,
} from '@/components/icons'
import styles from './support-palestine.module.css'

export const metadata: Metadata = {
  title: 'فلسطين في القلب',
  description: 'موقف EAH الداعم لفلسطين ومبادئ الشفافية في أي مساهمات مالية مستقبلية.',
  ...buildPublicPageSocialMetadata(
    '/support-palestine',
    'فلسطين في القلب',
    'موقف EAH الداعم لفلسطين ومبادئ الشفافية في أي مساهمات مالية مستقبلية.',
  ),
}

export const revalidate = 86400

const COMMITMENTS = [
  {
    Icon: ClockIcon,
    value: 'قيد الاعتماد',
    label: 'نسبة الدعم المالي',
    desc: 'لم يتم اعتماد نسبة مالية نهائية معلنة أو ربطها بإيرادات الباقات حتى الآن.',
  },
  {
    Icon: TargetIcon,
    value: 'قيد التأسيس',
    label: 'آلية التحويل',
    desc: 'لن نحتسب أي مساهمة من إعلان أو اشتراك قبل اعتماد طريقة الحساب والتحويل.',
  },
  {
    Icon: GlobeIcon,
    value: 'غير منشور',
    label: 'تقارير التحويلات',
    desc: 'لا توجد حاليًا تقارير تحويل منشورة داخل المنصة يمكن التحقق منها.',
  },
  {
    Icon: ShieldCheckIcon,
    value: 'مبدأ ثابت',
    label: 'الشفافية',
    desc: 'لن نعلن نسبة أو مبلغًا أو جهة مستفيدة قبل وجود مستندات واضحة يمكن مراجعتها.',
  },
]

const PRINCIPLES = [
  {
    Icon: HeartIcon,
    title: 'منصة فلسطينية الهوى',
    body: 'EAH مش بس بشعار — القضية جزء من هوية المنصة. فلسطين في القلب، في كل صفحة، في كل تفصيلة.',
  },
  {
    Icon: SparklesIcon,
    title: 'مصرية الجذور',
    body: 'من قلب شبين القناطر — وبنفتخر إننا بنقدم حاجة لأهلنا في فلسطين من قلب مصر.',
  },
  {
    Icon: ShieldCheckIcon,
    title: 'صفر شعارات فاضية',
    body: 'مفيش كلام عن الدعم بدون فعل. مش هنعلن نسبة أو جهة مستفيدة أو تحويلًا قبل ما يكون معتمدًا وموثقًا وقابلًا للتحقق.',
  },
]

type SupplierSource = { label: string; url: string }
type SupplierEntry = {
  name: string
  status: string
  role: string
  reason: string
  interim: string
  target: string
  sources?: SupplierSource[]
}

const SUPPLY_CHAIN: SupplierEntry[] = [
  {
    name: 'Cloudinary',
    status: 'استبدال مطلوب · P0',
    role: 'رفع صور الأنشطة والحسابات ومعالجتها',
    reason:
      'الكيان القانوني Cloudinary Ltd مسجل في إسرائيل وفق سجل LEI؛ لذلك لا نعتبره موردًا متوافقًا.',
    interim: 'يستمر مؤقتًا فقط حتى نقل الصور والروابط القديمة دون كسر صفحات الأنشطة أو الحسابات.',
    target:
      'المرشحان الفنيان قيد التقييم: Garage أخف للصغير/المتوسط (AGPLv3)، أو SeaweedFS بواجهة S3 أوسع وترخيص Apache-2.0. لا نعتمد أيًا منهما قبل اختبار التشغيل والنسخ الاحتياطي وتدقيق الخادم ومركز البيانات. نستبعد MinIO OSS القديم لأنه أُرشف ولم يعد يتلقى إصلاحات أمنية؛ خط AIStor النشط تجاري الترخيص.',
    sources: [
      {
        label: 'سجل Cloudinary القانوني (LEI)',
        url: 'https://lei.bloomberg.com/leis/view/254900QBWWT6EU7FCN71',
      },
      { label: 'Garage — تخزين S3 ذاتي (AGPLv3)', url: 'https://github.com/deuxfleurs-org/garage' },
      { label: 'SeaweedFS — S3 ذاتي (Apache-2.0)', url: 'https://github.com/seaweedfs/seaweedfs' },
      { label: 'MinIO OSS — مستودع مؤرشف', url: 'https://github.com/minio/minio' },
      { label: 'MinIO — حالة الترخيص والصيانة', url: 'https://www.min.io/pricing' },
    ],
  },
  {
    name: 'GitHub / Microsoft',
    status: 'استخدام انتقالي مؤقت · P1',
    role: 'المستودع وسجل Git وعمليات CI',
    reason:
      'GitHub مملوك لـMicrosoft؛ وتدعو BDS للتخارج من Microsoft وشركاتها التابعة والانتقال بعيدًا عن خدماتها المؤسسية متى أمكن. لم أجد GitHub مذكورًا كهدف مستقل بالاسم. مستودع EAH عام بلا رخصة معلنة حاليًا.',
    interim:
      'نستخدم GitHub حاليًا فقط لاستمرار التطوير وسجل الكود وفحوص الأمان. لا نشتري إضافات جديدة ولا نغير ترخيص المستودع أو ننقله قبل تجهيز بديل آمن وقرارك بشأن حقوق الاستخدام.',
    target:
      'Codeberg بعد اعتماد رخصة حرة مناسبة وتجربة Woodpecker CI (طلب تفعيل يدوي وموارد محدودة)؛ وإلا Forgejo ذاتي الاستضافة مع Runner ونسخ احتياطي.',
    sources: [
      {
        label: 'بيان BDS عن شركات التقنية وGoogle وMicrosoft',
        url: 'https://www.bdsmovement.net/news/palestinians-call-increased-pressure-tech-companies-powering-israel%E2%80%99s-occupation-and-gaza',
      },
      { label: 'موقف BDS من Microsoft', url: 'https://www.bdsmovement.net/microsoft' },
      {
        label: 'Microsoft أكملت الاستحواذ على GitHub',
        url: 'https://blogs.microsoft.com/blog/2018/10/26/microsoft-completes-github-acquisition/',
      },
      {
        label: 'Codeberg: شروط الرخصة',
        url: 'https://docs.codeberg.org/getting-started/licensing/',
      },
      { label: 'Codeberg: CI وWoodpecker', url: 'https://docs.codeberg.org/ci/' },
    ],
  },
  {
    name: 'Vercel',
    status: 'مراجعة وقرار انتقال · P1',
    role: 'إعدادات استضافة Next.js والتحليلات',
    reason:
      'لم نعثر في المصادر الرسمية التي راجعناها على تصنيف BDS رسمي لـVercel؛ توجد حملة مدنية تطالب بالانتقال، وهي ليست تصنيف BDS.',
    interim: 'لا ننشئ إنفاقًا جديدًا قبل القرار، ولا نعدّ عدم ظهور الاسم في قائمة دليلًا على الاعتماد.',
    target:
      'تشغيل Next.js خارج المنصة في حاوية Node على استضافة مستقلة يتم تدقيقها، مع CI ونسخ احتياطي وRollback.',
    sources: [
      {
        label: 'حملة مدنية تدعو للانتقال من Vercel (ليست تصنيف BDS)',
        url: 'https://techforpalestine.org/vercel',
      },
    ],
  },
  {
    name: 'Google / Alphabet',
    status: 'تكاملات موجودة · مراجعة واستبدال مستقبلي',
    role: 'Gemini المباشر، نموذج Gemini الافتراضي في OpenRouter، رابط Google Maps الاختياري، واسم Google Authenticator ضمن شرح TOTP',
    reason:
      'في بيان BDS المنشور في 2 مارس 2026، صُنفت Google صراحةً كـ Pressure Target / Divestment على خلفية Project Nimbus؛ وهذا يختلف عن تصنيف أهداف المقاطعة الاستهلاكية ذات الأولوية. هذا يبرر دراسة الاستبدال لاحقًا، لا حذف تكاملات أو تعطيل ميزات الآن.',
    interim:
      'التكاملات ظلت موجودة أو أُعيدت إلى الكود: موجه AI يحتوي Gemini وOpenRouter كخيارات مشروطة بالمفاتيح؛ رابط Google Maps الاختياري حُفظ في نموذج الأدمن وصفحة النشاط، ومعاينة الإحداثيات عبر OpenStreetMap متاحة بجانبه. Google Authenticator مجرد تطبيق متوافق مع TOTP ولا يستدعي Google API. لا يتم حذف مفتاح أو حقل أو ميزة تلقائيًا.',
    target:
      'في مرحلة لاحقة يمكن دراسة مزود AI مباشر تمت مراجعته أو نموذج مفتوح مستضاف ذاتيًا بدل Gemini/OpenRouter، وتحويل روابط Google Maps تدريجيًا إلى إحداثيات وروابط OSM بعد التحقق من كل السجلات. لا حاجة لاستبدال TOTP؛ المعيار يعمل مع تطبيقات مصادقة متعددة. لا يوجد ربط نشط بـGoogle Business Profile أو Search Console أو Google Vision.',
    sources: [
      {
        label: 'BDS: Google ضمن أهداف الضغط التقنية',
        url: 'https://bdsmovement.net/news/palestinians-call-increased-pressure-tech-companies-powering-israel%E2%80%99s-occupation-and-gaza',
      },
    ],
  },
  {
    name: 'OpenStreetMap / OSMF',
    status: 'استخدام حالي مكمل · تدقيق الخدمة مفتوح',
    role: 'معاينة الإحداثيات وفتح رابط OSM بجانب Google Maps الاختياري',
    reason:
      'مؤسسة OpenStreetMap Foundation غير ربحية ومقرها القانوني إنجلترا وويلز، وبيانات الخرائط مفتوحة. لكن خوادم الخرائط العامة ممولة بالتبرعات ولا تقدم SLA؛ وسلسلة التوزيع/CDN تحتاج مراجعة منفصلة، لذلك لا نعتبر الخدمة معتمدة تلقائيًا.',
    interim:
      'نستخدم معاينة محدودة ورابطًا مبنيًا من الإحداثيات فقط؛ لا تنزيل خرائط أو تخزين مسبق واسع. يجب الالتزام بنسبة المصدر وسياسة التخزين المؤقت واستخدام الخدمة.',
    target:
      'إما مزود خرائط مشتق من OSM بعد تدقيق الكيان والملكية والاستضافة والـCDN، أو استضافة طبقات خرائط ذاتيًا بعد حساب الموارد والتكلفة. بيانات OSM المفتوحة لا تعني أن كل مزود بلا ارتباطات.',
    sources: [
      {
        label: 'OpenStreetMap Foundation: مؤسسة غير ربحية',
        url: 'https://osmfoundation.org/wiki/FAQ',
      },
      {
        label: 'سياسة استخدام خوادم خرائط OSM',
        url: 'https://operations.osmfoundation.org/policies/tiles/',
      },
      {
        label: 'خوادم الخرائط وسلسلة CDN',
        url: 'https://wiki.openstreetmap.org/wiki/Servers/Tile_Rendering',
      },
    ],
  },
  {
    name: 'Web Push على Chrome / FCM',
    status: 'اعتماد غير مباشر قائم · قرار مستقبلي فقط',
    role: 'تسليم إشعارات المتصفح لمستخدمي Chrome',
    reason:
      'توثيق Chrome الرسمي يؤكد أن خدمة Web Push في Chrome هي Google Firebase Cloud Messaging، حتى دون Firebase SDK داخل EAH. كود EAH يستخدم معيار Web Push/VAPID وعنوان الاشتراك الذي يقدمه المتصفح.',
    interim:
      'السلوك الحالي مستمر: EAH يسجل اشتراك المتصفح ويرسل إليه عبر web-push؛ لا يحظر fcm.googleapis.com ولا يعطل إشعارات Chrome. إشعارات الحساب داخل المنصة مستمرة كذلك.',
    target:
      'إذا قرر المالك لاحقًا منع مرور Push عبر Google، فالخيار الواقعي هو تعطيل Web Push على Chrome مع إبقاء إشعارات الحساب داخل المنصة، وليس محاولة تبديل FCM من داخل EAH. لا يُنفذ هذا التغيير قبل قرار منتج واختبار أثره.',
    sources: [
      {
        label: 'Chrome: مزود Web Push المدمج هو FCM',
        url: 'https://developer.chrome.com/docs/extensions/how-to/integrate/web-push',
      },
    ],
  },
  {
    name: 'Groq وCerebras',
    status: 'مراجعة المورد مفتوحة · لا اعتماد نهائي',
    role: 'مزودا النماذج المباشران للمساعد وتحويل الصوت',
    reason:
      'لم يظهر اسما Groq أو Cerebras كهدفين مستقلين في مصادر BDS الرسمية التي راجعناها؛ وهذا لا يثبت خلوهما من أي علاقة أو عقد مع إسرائيل. Groq تفصح عن Google Analytics على مواقعها، دون دليل أن طلبات API تمر به. Cerebras أعلنت شراكة لإتاحة بنيتها لجهات أمريكية حكومية ودفاعية عبر Tradewinds؛ لا يثبت المصدر وجود عقد إسرائيلي. العقود والعملاء والمعالجون الفرعيون لم تُراجع بالكامل.',
    interim:
      'Groq وCerebras مساران مباشران إضافيان في الموجه الحالي إلى جانب Gemini وOpenRouter. جرد Vercel project-level لم يجد مفاتيح Groq/Cerebras، ولم يجد GEMINI_API_KEY؛ بينما OPENROUTER_API_KEY كان موجودًا في البيئات الثلاث في الجرد السابق. لا تُقرأ قيم الأسرار ولا تُحذف.',
    target:
      'راجع كل مزود وعقده ومعالجيه الفرعيين ومكان البيانات والاحتفاظ والتدريب، ثم اختر بديلًا واحدًا عند الانتقال. لا تعطل المساعد أو مزوداته قبل وجود بديل مجرّب يحافظ على الأدوات والردود والـfallback.',
    sources: [
      {
        label: 'Groq — سياسة الخصوصية واستخدام Google Analytics على المواقع',
        url: 'https://groq.com/privacy-policy',
      },
      {
        label: 'Cerebras — شراكة Carahsoft وTradewinds لجهات الدفاع الأمريكية (10 سبتمبر 2025)',
        url: 'https://www.cerebras.ai/press-release/cerebras-partners-with-carahsoft-and-joins-department-of-defense-s-tradewinds-solutions',
      },
      {
        label: 'BDS — بيان أهداف التقنية وGoogle وMicrosoft',
        url: 'https://www.bdsmovement.net/news/palestinians-call-increased-pressure-tech-companies-powering-israel%E2%80%99s-occupation-and-gaza',
      },
    ],
  },
  {
    name: 'خدمات البنية الأساسية الأخرى',
    status: 'مراجعة مفتوحة',
    role: 'Supabase وCloudflare Turnstile وUpstash وOpen-Meteo',
    reason:
      'هذه الخدمات تشغّل قاعدة البيانات والمصادقة والحماية والحد من الطلبات والطقس؛ لم يكتمل فحص العقود والكيانات والمعالجين الفرعيين.',
    interim:
      'تبقى ضمن التشغيل الحالي فقط إلى أن يكتمل التدقيق أو يصبح النقل آمنًا، ولا نصفها بأنها معتمدة.',
    target:
      'نقيّم بدائل ذاتية الاستضافة أو موردين مستقلين بعد مراجعة قانونية وتقنية وخصوصية لكل بديل.',
  },
]

const DESTINATIONS = [
  'سيتم الإعلان عن الجهات المستفيدة بعد مراجعة اعتمادها والتحقق من قنوات الاستلام الرسمية.',
]

export default function SupportPalestinePage() {
  return (
    <main className={styles.page}>
      <SecondaryHero title="فلسطين في القلب" activeKey="support-palestine" tone="gold" />

      <div className={styles.container}>
        {/* Hero الوطني */}
        <section className={styles.hero}>
          <div className={styles.heroGlow} aria-hidden />
          <div className={styles.heroFlag}>
            <PalestineHeart />
          </div>
          <h1 className={styles.heroTitle}>
            <span className={styles.titleLine}>فلسطين</span>
            <span className={styles.titleAccent}>في القلب</span>
          </h1>
          <p className={styles.heroText}>
            EAH مش بس منصة اكتشاف — هي منصة ليها موقف. نلتزم بالتضامن والمقاطعة المسؤولة، وأي مساهمة
            مالية لا تُعلن إلا بعد اعتماد آليتها والجهة المستفيدة ونشر ما يثبت التنفيذ.
          </p>
        </section>

        {/* الأرقام */}
        <section className={styles.commitSection}>
          <header className={styles.sectionHead}>
            <span className={styles.sectionBadge}>
              <TargetIcon size={12} />
              التزام بالأرقام
            </span>
            <h2 className={styles.sectionTitle}>كيف بنساعد؟</h2>
          </header>

          <div className={styles.commitGrid}>
            {COMMITMENTS.map((c) => (
              <article key={c.label} className={styles.commitCard}>
                <span className={styles.commitIcon}>
                  <c.Icon size={22} />
                </span>
                <span className={styles.commitValue}>{c.value}</span>
                <span className={styles.commitLabel}>{c.label}</span>
                <p className={styles.commitDesc}>{c.desc}</p>
              </article>
            ))}
          </div>
        </section>

        {/* المبادئ */}
        <section className={styles.principlesSection}>
          <header className={styles.sectionHead}>
            <span className={`${styles.sectionBadge} ${styles.badgePurple}`}>
              <ShieldCheckIcon size={12} />
              موقفنا
            </span>
            <h2 className={styles.sectionTitle}>ليه EAH مش منصة عادية</h2>
          </header>

          <div className={styles.principlesGrid}>
            {PRINCIPLES.map((p) => (
              <article key={p.title} className={styles.principleCard}>
                <span className={styles.principleIcon}>
                  <p.Icon size={20} />
                </span>
                <h3 className={styles.principleTitle}>{p.title}</h3>
                <p className={styles.principleBody}>{p.body}</p>
              </article>
            ))}
          </div>
        </section>

        {/* سياسة المقاطعة والتوريد */}
        <section className={styles.supplySection}>
          <header className={styles.sectionHead}>
            <span className={styles.sectionBadge}>
              <ShieldCheckIcon size={12} />
              التزام المقاطعة
            </span>
            <h2 className={styles.sectionTitle}>موردون مؤقتون وخطة الانتقال</h2>
          </header>

          <p className={styles.supplyIntro}>
            مش هنخفي اعتمادًا ضروريًا ولا هنعلن توافقًا غير مثبت. بنوضح هنا إيه اللي مستمر مؤقتًا، وليه،
            وإيه البنية اللي هننتقل لها بعد اختبار البديل والتأكد من عدم تعطيل المنصة.
          </p>

          <div className={styles.supplierGrid}>
            {SUPPLY_CHAIN.map((supplier) => (
              <article key={supplier.name} className={styles.supplierCard}>
                <div className={styles.supplierHeader}>
                  <h3 className={styles.supplierTitle}>{supplier.name}</h3>
                  <span className={styles.supplierStatus}>{supplier.status}</span>
                </div>
                <p className={styles.supplierRole}>{supplier.role}</p>
                <div className={styles.supplierDetails}>
                  <div>
                    <strong>سبب التصنيف</strong>
                    <p>{supplier.reason}</p>
                  </div>
                  <div>
                    <strong>الوضع المؤقت</strong>
                    <p>{supplier.interim}</p>
                  </div>
                  <div>
                    <strong>خطة التغيير</strong>
                    <p>{supplier.target}</p>
                  </div>
                </div>
                {supplier.sources && supplier.sources.length > 0 && (
                  <div className={styles.supplierSources}>
                    <strong>مصادر للمراجعة</strong>
                    <ul>
                      {supplier.sources.map((source) => (
                        <li key={source.url}>
                          <a href={source.url} target="_blank" rel="noopener noreferrer">
                            {source.label}
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </article>
            ))}
          </div>

          <p className={styles.supplyNote}>
            تصنيف «مراجعة مفتوحة» لا يعني أن المورد خالٍ من الارتباطات. ووجود بديل تقني لا يجعله
            معتمدًا تلقائيًا؛ نفحص الشركة المضيفة والملكية والعقود والبيانات قبل الانتقال.
          </p>
        </section>

        {/* الوجهات */}
        <section className={styles.destSection}>
          <header className={styles.sectionHead}>
            <span className={styles.sectionBadge}>
              <GlobeIcon size={12} />
              الوجهات
            </span>
            <h2 className={styles.sectionTitle}>المبالغ بتروح فين؟</h2>
          </header>

          <ul className={styles.destList}>
            {DESTINATIONS.map((d) => (
              <li key={d} className={styles.destItem}>
                <CheckCircleIcon size={14} />
                <span>{d}</span>
              </li>
            ))}
          </ul>

          <p className={styles.destNote}>
            لا توجد حتى الآن قائمة منشورة بجهات مستفيدة محددة أو مستندات تحويل منشورة على هذه
            الصفحة. أي تحديث مالي سيظهر هنا بعد اعتماده وتنفيذه وإرفاق ما يثبت ذلك مع حماية البيانات
            الحساسة.
          </p>
        </section>

        {/* CTA */}
        <section className={styles.cta}>
          <div className={styles.ctaGlow} aria-hidden />
          <span className={styles.ctaIcon}>
            <HeartIcon size={28} />
          </span>
          <h2 className={styles.ctaTitle}>عايز تساهم معانا؟</h2>
          <p className={styles.ctaText}>
            القضية جزء من هوية EAH. وبالنسبة لأي مساهمة مالية، هنعلن النسبة وآلية الحساب والجهة
            المستفيدة بعد اعتمادها، وهننشر ما يثبت التحويل الفعلي قبل احتسابه ضمن التزام معلن.
          </p>
          <div className={styles.ctaRow}>
            <Link href="/pricing" className={styles.btnPrimary}>
              <CrownGoldIcon size={16} />
              <span>شوف الباقات</span>
            </Link>
            <Link href="/contact" className={styles.btnGhost}>
              تواصل معانا
            </Link>
          </div>
        </section>

        {/* الخاتمة */}
        <section className={styles.footer}>
          <p className={styles.footerLine}>
            من قلب شبين القناطر <span className={styles.heart}>·</span> لفلسطين الحرة
          </p>
        </section>
      </div>
    </main>
  )
}
