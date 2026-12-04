import type { Metadata } from 'next'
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
  CheckCircleIcon,
} from '@/components/icons'
import styles from './support-palestine.module.css'

export const metadata: Metadata = {
  title: 'فلسطين في القلب',
  description: 'موقف EAH الداعم لفلسطين ومبادئ الشفافية في أي مساهمات مالية مستقبلية.',
}

export const revalidate = 86400

const COMMITMENTS = [
  {
    Icon: CrownGoldIcon,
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
    reason: 'الكيان القانوني Cloudinary Ltd مسجل في إسرائيل وفق سجل LEI؛ لذلك لا نعتبره موردًا متوافقًا.',
    interim: 'يستمر مؤقتًا فقط حتى نقل الصور والروابط القديمة دون كسر صفحات الأنشطة أو الحسابات.',
    target: 'تخزين كائنات ذاتي الاستضافة ومعالجة صور ذاتية على خادم ومضيف يتم تدقيقهما قبل التعاقد.',
  },
  {
    name: 'GitHub / Microsoft',
    status: 'انتقال مخطط · P1',
    role: 'المستودع وسجل Git وعمليات CI',
    reason: 'Microsoft استحوذت على GitHub؛ وBDS تصنف Microsoft ضمن أهداف الضغط وتدعو للتخارج منها ومن الشركات التابعة.',
    interim: 'نستخدم المستودع الحالي لاستمرار التطوير وفحوص الأمان دون شراء إضافات أو اشتراكات جديدة أثناء التخطيط.',
    target: 'Codeberg إذا كانت رخصة المشروع وسياسات النشر والـCI مناسبة؛ وإلا Forgejo مستضاف ذاتيًا مع Runner ونسخ احتياطي.',
  },
  {
    name: 'Vercel',
    status: 'مراجعة وقرار انتقال · P1',
    role: 'إعدادات استضافة Next.js والتحليلات',
    reason: 'لم نعثر في المصادر الرسمية التي راجعناها على تصنيف BDS رسمي لـVercel؛ توجد حملة مدنية تطالب بالانتقال، وهي ليست تصنيف BDS.',
    interim: 'لا ننشئ إنفاقًا جديدًا قبل القرار، ولا نعدّ عدم ظهور الاسم في قائمة دليلًا على الاعتماد.',
    target: 'تشغيل Next.js خارج المنصة في حاوية Node على استضافة مستقلة يتم تدقيقها، مع CI ونسخ احتياطي وRollback.',
  },
  {
    name: 'Google / Alphabet',
    status: 'أزيلت تكاملات AI والخرائط',
    role: 'Gemini وOpenRouter وGoogle Maps',
    reason: 'BDS تصنف Google ضمن أهداف الضغط المرتبطة بمشروع Nimbus؛ لذلك أزلنا المسارات التي لم تكن ضرورية.',
    interim: 'حُذف Gemini وOpenRouter من مسار المساعد، وأزيل حقل Google Maps، وأصبحت إرشادات 2FA عامة لتطبيقات TOTP.',
    target: 'Groq وCerebras مباشرة للمساعد مع استمرار تدقيقهما، وOpenStreetMap للخرائط من الإحداثيات. لا نعتمد Google Business Profile أو Search Console.',
  },
  {
    name: 'خدمات أساسية أخرى',
    status: 'مراجعة مفتوحة',
    role: 'Supabase وCloudflare وUpstash وGroq وCerebras وOpen-Meteo',
    reason: 'هذه الخدمات تشغّل قاعدة البيانات والمصادقة والحماية والحد من الطلبات والذكاء الاصطناعي والطقس؛ لم يكتمل فحص العقود والكيانات والمعالجين الفرعيين.',
    interim: 'تبقى ضمن التشغيل الحالي فقط إلى أن يكتمل التدقيق أو يصبح النقل آمنًا، ولا نصفها بأنها معتمدة.',
    target: 'نقيّم بدائل ذاتية الاستضافة أو موردين مستقلين بعد مراجعة قانونية وتقنية وخصوصية لكل بديل.',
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
            EAH مش بس منصة اكتشاف — هي منصة ليها موقف. نلتزم بالتضامن والمقاطعة المسؤولة،
            وأي مساهمة مالية لا تُعلن إلا بعد اعتماد آليتها والجهة المستفيدة ونشر ما يثبت التنفيذ.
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
            مش هنخفي اعتمادًا ضروريًا ولا هنعلن توافقًا غير مثبت. بنوضح هنا إيه اللي مستمر مؤقتًا،
            وليه، وإيه البنية اللي هننتقل لها بعد اختبار البديل والتأكد من عدم تعطيل المنصة.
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
            لا توجد حتى الآن قائمة منشورة بجهات مستفيدة محددة أو مستندات تحويل منشورة على هذه الصفحة.
            أي تحديث مالي سيظهر هنا بعد اعتماده وتنفيذه وإرفاق ما يثبت ذلك مع حماية البيانات الحساسة.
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
