'use client'

import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import WmImage from './wm-image'
import {
  EyeIcon,
  HeartIcon,
  MessageCircleIcon,
  PhoneIcon,
  ShareIcon,
  StarIcon,
  StoreIcon,
  WhatsAppIcon,
} from './icons'
import type { MediaItem } from '@/lib/data/business-detail'
import type { BusinessType } from '@/lib/data/businesses'
import styles from './qa-business-interactions.module.css'

type Props = {
  businessName: string
  businessType: BusinessType
  gallery: MediaItem[]
  coverImageUrl: string | null
  logoImageUrl: string | null
}
type Photo = { id: string; src: string; alt: string; label: string }
type Review = {
  id: string
  name: string
  rating: number
  body: string
  date: string
  reply: string | null
}
type Comment = {
  id: string
  name: string
  body: string
  date: string
  likes: number
  replies: string[]
}

const PHOTOS: Record<BusinessType, Photo[]> = {
  restaurant: [
    {
      id: 'restaurant-qa-art',
      src: '/qa/eah-qa-restaurant.svg',
      alt: 'صورة توضيحية لمطعم اختباري',
      label: 'صورة توضيحية',
    },
  ],
  pharmacy: [
    {
      id: 'pharmacy-qa-art',
      src: '/qa/eah-qa-pharmacy.svg',
      alt: 'صورة توضيحية لصيدلية اختبارية',
      label: 'صورة توضيحية',
    },
  ],
  delivery_office: [
    {
      id: 'delivery-qa-art',
      src: '/qa/eah-qa-delivery.svg',
      alt: 'صورة توضيحية لخدمة توصيل اختبارية',
      label: 'صورة توضيحية',
    },
  ],
  misc: [
    {
      id: 'misc-qa-art',
      src: '/qa/eah-qa-misc.svg',
      alt: 'صورة توضيحية لنشاط اختباري',
      label: 'صورة توضيحية',
    },
  ],
}

const INITIAL_REVIEWS: Review[] = [
  {
    id: 'review-1',
    name: 'محمد ع.',
    rating: 5,
    body: 'التجربة كانت ممتازة، التعامل محترم والخدمة واضحة من أول تواصل.',
    date: 'منذ يومين',
    reply: 'شكرًا لمرورك. يسعدنا خدمتك مرة تانية.',
  },
  {
    id: 'review-2',
    name: 'سارة م.',
    rating: 4,
    body: 'مكان منظم والخدمة كويسة، والأسعار مناسبة مقارنة بالاختيارات المتاحة.',
    date: 'منذ 4 أيام',
    reply: null,
  },
  {
    id: 'review-3',
    name: 'أحمد س.',
    rating: 4,
    body: 'تجربة جيدة وسرعة استجابة مناسبة. أتمنى استمرار نفس المستوى.',
    date: 'منذ أسبوع',
    reply: null,
  },
]
const INITIAL_COMMENTS: Comment[] = [
  {
    id: 'comment-1',
    name: 'مستخدم تجريبي ١',
    body: 'هل الخدمة أو الطلب متاح خلال الفترة المسائية؟',
    date: 'منذ ساعة',
    likes: 3,
    replies: ['أيوه، دي معلومة تجريبية للرد من صاحب النشاط.'],
  },
  {
    id: 'comment-2',
    name: 'مستخدم تجريبي ٢',
    body: 'ياريت يتم إضافة صور أكتر وتحديث المواعيد باستمرار.',
    date: 'منذ 3 ساعات',
    likes: 1,
    replies: [],
  },
]
const FAKE_PHONE = '0100 XXX XXXX'
const FAKE_WHATSAPP = '0101 XXX XXXX'

function Stars({ value }: { value: number }) {
  return (
    <span className={styles.stars} aria-label={value + ' من 5 نجوم'}>
      {[1, 2, 3, 4, 5].map((star) => (
        <StarIcon
          key={star}
          size={14}
          className={star <= value ? styles.starFilled : styles.starEmpty}
        />
      ))}
    </span>
  )
}

export default function QaBusinessInteractions({
  businessName,
  businessType,
  gallery,
  coverImageUrl,
  logoImageUrl,
}: Props) {
  const photos = useMemo(() => {
    const actual: Photo[] = [
      ...(coverImageUrl
        ? [
            {
              id: 'qa-cover',
              src: coverImageUrl,
              alt: 'غلاف ' + businessName,
              label: 'غلاف النشاط',
            },
          ]
        : []),
      ...gallery.map((item) => ({
        id: item.id,
        src: item.storage_path,
        alt: item.alt_text?.trim() || businessName,
        label: 'صورة مضافة للنشاط',
      })),
      ...(logoImageUrl
        ? [{ id: 'qa-logo', src: logoImageUrl, alt: 'شعار ' + businessName, label: 'شعار النشاط' }]
        : []),
    ]
    const seen = new Set<string>()
    return [...actual, ...PHOTOS[businessType]]
      .filter((item) => {
        if (!item.src || seen.has(item.src)) return false
        seen.add(item.src)
        return true
      })
      .slice(0, 6)
  }, [businessName, businessType, gallery, coverImageUrl, logoImageUrl])

  const [reviews, setReviews] = useState(INITIAL_REVIEWS)
  const [comments, setComments] = useState(INITIAL_COMMENTS)
  const [rating, setRating] = useState(5)
  const [reviewText, setReviewText] = useState('')
  const [commentText, setCommentText] = useState('')
  const [replyFor, setReplyFor] = useState<string | null>(null)
  const [replyText, setReplyText] = useState('')
  const [liked, setLiked] = useState<string[]>([])
  const [saved, setSaved] = useState(false)
  const [following, setFollowing] = useState(false)
  const [orderOpen, setOrderOpen] = useState(false)
  const [quantity, setQuantity] = useState('1')
  const [orderNote, setOrderNote] = useState('')
  const [feedback, setFeedback] = useState<string | null>(null)
  const [activePhoto, setActivePhoto] = useState<Photo | null>(null)
  const lightboxCloseRef = useRef<HTMLButtonElement | null>(null)

  useEffect(() => {
    if (!activePhoto) return
    const previouslyFocused =
      document.activeElement instanceof HTMLElement ? document.activeElement : null
    lightboxCloseRef.current?.focus()

    const handleLightboxKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setActivePhoto(null)
      } else if (event.key === 'Tab') {
        // The close button is the only focusable control inside this dialog.
        event.preventDefault()
        lightboxCloseRef.current?.focus()
      }
    }

    window.addEventListener('keydown', handleLightboxKeyDown)
    return () => {
      window.removeEventListener('keydown', handleLightboxKeyDown)
      previouslyFocused?.focus()
    }
  }, [activePhoto])

  const average = reviews.reduce((sum, item) => sum + item.rating, 0) / Math.max(reviews.length, 1)

  function simulateContact(channel: 'phone' | 'whatsapp') {
    setFeedback(
      channel === 'phone'
        ? 'نجحت محاكاة زر الاتصال. لم يتم فتح تطبيق الهاتف أو إجراء مكالمة.'
        : 'نجحت محاكاة زر واتساب. لم يتم فتح واتساب أو إرسال أي رسالة.',
    )
  }

  function addReview(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const body = reviewText.trim()
    if (body.length < 10) {
      setFeedback('اكتب 10 أحرف على الأقل لاختبار إرسال التقييم.')
      return
    }
    setReviews((current) => [
      {
        id: 'review-local-' + (current.length + 1),
        name: 'مستخدم المعاينة',
        rating,
        body,
        date: 'الآن — محلي',
        reply: null,
      },
      ...current,
    ])
    setReviewText('')
    setRating(5)
    setFeedback('تمت إضافة تقييم تجريبي لهذه المعاينة فقط.')
  }

  function addComment(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const body = commentText.trim()
    if (body.length < 2) {
      setFeedback('اكتب تعليقًا قصيرًا لاختبار النشر.')
      return
    }
    setComments((current) => [
      {
        id: 'comment-local-' + (current.length + 1),
        name: 'مستخدم المعاينة',
        body,
        date: 'الآن — محلي',
        likes: 0,
        replies: [],
      },
      ...current,
    ])
    setCommentText('')
    setFeedback('تمت إضافة تعليق تجريبي لهذه المعاينة فقط.')
  }

  function addReply(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const body = replyText.trim()
    if (!replyFor || body.length < 2) {
      setFeedback('اكتب ردًا لاختبار النقاش.')
      return
    }
    setComments((current) =>
      current.map((item) =>
        item.id === replyFor ? { ...item, replies: [...item.replies, body] } : item,
      ),
    )
    setReplyFor(null)
    setReplyText('')
    setFeedback('تمت إضافة الرد التجريبي محليًا.')
  }

  function submitOrder(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setOrderOpen(false)
    setOrderNote('')
    setFeedback('تم اختبار نموذج الطلب — لم يتم إنشاء طلب أو خصم أي مبلغ.')
  }

  return (
    <section className={styles.wrap} aria-labelledby="qa-interactions-title">
      <header className={styles.header}>
        <div>
          <span className={styles.eyebrow}>بيئة اختبار محلية</span>
          <h2 className={styles.title} id="qa-interactions-title">
            اختبر صفحة النشاط بالكامل
          </h2>
          <p className={styles.subtitle}>
            كل الأرقام والأسماء والتقييمات هنا أمثلة تجريبية. الأزرار تحاكي السلوك ولا تتواصل مع
            أشخاص حقيقيين.
          </p>
        </div>
        <span className={styles.localBadge}>محاكاة فقط</span>
      </header>

      <section className={styles.panel} aria-labelledby="qa-photos-title">
        <div className={styles.sectionHeading}>
          <div>
            <h3 id="qa-photos-title">صور النشاط</h3>
            <p>صور النشاط الحالية + صور نموذجية حسب نوعه.</p>
          </div>
          <span className={styles.count}>{photos.length} صور</span>
        </div>
        <div className={styles.photos}>
          {photos.map((photo) => (
            <button
              key={photo.id}
              type="button"
              className={styles.photoButton}
              onClick={() => setActivePhoto(photo)}
              aria-label={'عرض ' + photo.label}
            >
              <span className={styles.photoFrame}>
                <WmImage
                  src={photo.src}
                  alt={photo.alt}
                  fill
                  sizes="(max-width: 600px) 45vw, 260px"
                  noWatermark
                />
              </span>
              <span className={styles.photoLabel}>{photo.label}</span>
            </button>
          ))}
        </div>
      </section>

      <section className={styles.panel} aria-labelledby="qa-contact-title">
        <div className={styles.sectionHeading}>
          <div>
            <h3 id="qa-contact-title">أرقام ووسائل التواصل التجريبية</h3>
            <p>أرقام شكلية لا ترتبط بروابط اتصال أو واتساب.</p>
          </div>
          <span className={styles.count}>غير حقيقية</span>
        </div>
        <div className={styles.contactGrid}>
          <article className={styles.contactCard}>
            <span className={styles.contactIcon}>
              <PhoneIcon size={19} />
            </span>
            <div className={styles.contactInfo}>
              <span>رقم الاتصال التجريبي</span>
              <strong dir="ltr">{FAKE_PHONE}</strong>
            </div>
            <button
              type="button"
              className={styles.contactButton}
              onClick={() => simulateContact('phone')}
            >
              محاكاة اتصال
            </button>
          </article>
          <article className={styles.contactCard}>
            <span className={styles.contactIcon}>
              <WhatsAppIcon size={19} />
            </span>
            <div className={styles.contactInfo}>
              <span>رقم واتساب التجريبي</span>
              <strong dir="ltr">{FAKE_WHATSAPP}</strong>
            </div>
            <button
              type="button"
              className={styles.contactButton}
              onClick={() => simulateContact('whatsapp')}
            >
              محاكاة واتساب
            </button>
          </article>
        </div>
        <div className={styles.actionGrid}>
          <button
            type="button"
            className={saved ? styles.actionActive : styles.actionButton}
            aria-pressed={saved}
            onClick={() => {
              setSaved((value) => !value)
              setFeedback(
                saved ? 'تم إلغاء حفظ النشاط التجريبي.' : 'تم حفظ النشاط تجريبيًا داخل المعاينة.',
              )
            }}
          >
            <HeartIcon size={16} />
            {saved ? 'تم الحفظ' : 'حفظ النشاط'}
          </button>
          <button
            type="button"
            className={following ? styles.actionActive : styles.actionButton}
            aria-pressed={following}
            onClick={() => {
              setFollowing((value) => !value)
              setFeedback(
                following ? 'تم إلغاء متابعة النشاط التجريبي.' : 'أنت تتابع النشاط تجريبيًا الآن.',
              )
            }}
          >
            <EyeIcon size={16} />
            {following ? 'تتابعه' : 'متابعة النشاط'}
          </button>
          <button
            type="button"
            className={styles.actionButton}
            onClick={() => setFeedback('تم اختبار المشاركة. لم يتم فتح تطبيق خارجي أو إرسال رابط.')}
          >
            <ShareIcon size={16} />
            مشاركة
          </button>
          <button
            type="button"
            className={styles.actionPrimary}
            onClick={() => setOrderOpen((value) => !value)}
            aria-expanded={orderOpen}
          >
            <StoreIcon size={16} />
            تجربة الطلب
          </button>
        </div>
        {orderOpen && (
          <form className={styles.inlineForm} onSubmit={submitOrder}>
            <label>
              الكمية التجريبية
              <input
                aria-label="الكمية التجريبية"
                type="number"
                min="1"
                max="20"
                value={quantity}
                onChange={(event) => setQuantity(event.target.value)}
                required
              />
            </label>
            <label>
              ملاحظة الطلب
              <input
                aria-label="ملاحظة الطلب"
                value={orderNote}
                onChange={(event) => setOrderNote(event.target.value)}
                maxLength={120}
                placeholder="مثال: بدون إضافات"
              />
            </label>
            <button type="submit" className={styles.submitButton}>
              تأكيد الطلب التجريبي
            </button>
          </form>
        )}
        {feedback && (
          <p className={styles.feedback} role="status">
            {feedback}
          </p>
        )}
      </section>

      <section className={styles.panel} aria-labelledby="qa-reviews-title">
        <div className={styles.sectionHeading}>
          <div>
            <h3 id="qa-reviews-title">التقييمات والردود</h3>
            <p>تقييمات نموذجية وتجربة نموذج التقييم محليًا.</p>
          </div>
          <span className={styles.count}>{reviews.length} تقييمات</span>
        </div>
        <div className={styles.ratingSummary}>
          <strong>{average.toFixed(1)}</strong>
          <div>
            <Stars value={Math.round(average)} />
            <span>من 5 — بيانات تجريبية</span>
          </div>
          <div className={styles.ratingTrack}>
            <span style={{ width: (average / 5) * 100 + '%' }} />
          </div>
        </div>
        <form className={styles.form} onSubmit={addReview}>
          <h4>جرّب إضافة تقييم</h4>
          <div className={styles.ratingPicker} role="group" aria-label="اختيار التقييم">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                className={star <= rating ? styles.pickerStarActive : styles.pickerStar}
                aria-label={'تقييم ' + star + ' نجوم'}
                aria-pressed={rating === star}
                onClick={() => setRating(star)}
              >
                <StarIcon size={20} />
              </button>
            ))}
          </div>
          <label className={styles.fieldLabel} htmlFor="qa-review-text">
            اكتب تقييمًا تجريبيًا
          </label>
          <textarea
            id="qa-review-text"
            value={reviewText}
            onChange={(event) => setReviewText(event.target.value)}
            maxLength={500}
            minLength={10}
            rows={3}
            placeholder="اكتب تجربتك هنا..."
          />
          <button type="submit" className={styles.submitButton}>
            إرسال تقييم تجريبي
          </button>
        </form>
        <div className={styles.reviewList}>
          {reviews.map((review) => (
            <article className={styles.reviewCard} key={review.id}>
              <div className={styles.reviewHead}>
                <span className={styles.avatar}>{review.name.charAt(0)}</span>
                <div className={styles.reviewer}>
                  <strong>{review.name}</strong>
                  <span>{review.date} · تجريبي</span>
                </div>
                <Stars value={review.rating} />
              </div>
              <p>{review.body}</p>
              {review.reply ? (
                <div className={styles.merchantReply}>
                  <strong>رد صاحب النشاط التجريبي</strong>
                  <span>{review.reply}</span>
                </div>
              ) : (
                <button
                  type="button"
                  className={styles.textAction}
                  onClick={() =>
                    setReviews((current) =>
                      current.map((item) =>
                        item.id === review.id
                          ? {
                              ...item,
                              reply: 'شكرًا على تقييمك. تم اختبار رد صاحب النشاط داخل المعاينة فقط.',
                            }
                          : item,
                      ),
                    )
                  }
                >
                  تجربة رد صاحب النشاط
                </button>
              )}
            </article>
          ))}
        </div>
      </section>

      <section className={styles.panel} aria-labelledby="qa-comments-title">
        <div className={styles.sectionHeading}>
          <div>
            <h3 id="qa-comments-title">التعليقات والنقاش</h3>
            <p>جرّب إضافة تعليق، والإعجاب به، والرد عليه.</p>
          </div>
          <span className={styles.count}>{comments.length} تعليقات</span>
        </div>
        <form className={styles.form} onSubmit={addComment}>
          <label className={styles.fieldLabel} htmlFor="qa-comment-text">
            اكتب تعليقًا تجريبيًا
          </label>
          <textarea
            id="qa-comment-text"
            value={commentText}
            onChange={(event) => setCommentText(event.target.value)}
            maxLength={500}
            rows={3}
            placeholder="اسأل أو اكتب ملاحظتك..."
          />
          <button type="submit" className={styles.submitButton}>
            نشر تعليق تجريبي
          </button>
        </form>
        <div className={styles.commentList}>
          {comments.map((comment) => {
            const isLiked = liked.includes(comment.id)
            return (
              <article className={styles.commentCard} key={comment.id}>
                <div className={styles.commentHead}>
                  <span className={styles.avatar}>{comment.name.charAt(0)}</span>
                  <div className={styles.reviewer}>
                    <strong>{comment.name}</strong>
                    <span>{comment.date} · تجريبي</span>
                  </div>
                </div>
                <p>{comment.body}</p>
                <div className={styles.commentActions}>
                  <button
                    type="button"
                    className={isLiked ? styles.textActionActive : styles.textAction}
                    aria-pressed={isLiked}
                    onClick={() =>
                      setLiked((current) =>
                        isLiked
                          ? current.filter((id) => id !== comment.id)
                          : [...current, comment.id],
                      )
                    }
                  >
                    <HeartIcon size={14} />
                    {comment.likes + (isLiked ? 1 : 0)} إعجاب
                  </button>
                  <button
                    type="button"
                    className={styles.textAction}
                    onClick={() => {
                      setReplyFor(replyFor === comment.id ? null : comment.id)
                      setReplyText('')
                    }}
                  >
                    <MessageCircleIcon size={14} />
                    رد
                  </button>
                </div>
                {comment.replies.length > 0 && (
                  <div className={styles.replies}>
                    {comment.replies.map((reply, index) => (
                      <p key={comment.id + '-reply-' + index}>
                        <strong>رد تجريبي</strong>
                        {reply}
                      </p>
                    ))}
                  </div>
                )}
                {replyFor === comment.id && (
                  <form className={styles.replyForm} onSubmit={addReply}>
                    <label className={styles.fieldLabel} htmlFor={'qa-reply-' + comment.id}>
                      اكتب ردًا تجريبيًا
                    </label>
                    <textarea
                      id={'qa-reply-' + comment.id}
                      value={replyText}
                      onChange={(event) => setReplyText(event.target.value)}
                      rows={2}
                      maxLength={300}
                    />
                    <button type="submit" className={styles.submitButton}>
                      إرسال الرد التجريبي
                    </button>
                  </form>
                )}
              </article>
            )
          })}
        </div>
      </section>

      {activePhoto && (
        <div
          className={styles.lightbox}
          role="dialog"
          aria-modal="true"
          aria-label="عرض صورة تجريبية"
          onClick={() => setActivePhoto(null)}
        >
          <button
            ref={lightboxCloseRef}
            type="button"
            className={styles.lightboxClose}
            onClick={() => setActivePhoto(null)}
            aria-label="إغلاق الصورة"
          >
            ×
          </button>
          <div className={styles.lightboxImage} onClick={(event) => event.stopPropagation()}>
            <WmImage src={activePhoto.src} alt={activePhoto.alt} fill sizes="90vw" noWatermark />
          </div>
        </div>
      )}
    </section>
  )
}
