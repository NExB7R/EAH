const UNSUPPORTED_PERCENTAGE =
  /[0-9٠-٩۰-۹]+(?:[.,٫][0-9٠-٩۰-۹]+)?\s*(?:%|٪|بالمية|بالمئة|في\s+المية|في\s+المئة)/iu

const PAID_VERIFICATION_CLAIM =
  /(?:(?:اشتراك|الاشتراك|الباقة|مدفوع|المميز).{0,40}(?:يمنح|يضمن|يوفر|يعطي|يحقق|يؤهل).{0,40}(?:التوثيق|موثّق|موثق|موثقة)|(?:التوثيق|موثّق|موثق|موثقة).{0,40}(?:مشروط|يتطلب|يشترط|يحتاج).{0,40}(?:اشتراك|الاشتراك|الباقة|مدفوع|المميز))/iu

const REVIEW_INCENTIVE_CLAIM =
  /(?:(?:اطلب|اكتب|اعمل|قدّم).{0,30}(?:تقييم|التقييم).{0,35}(?:خصم|نقاط|مكافأة|هدية)|(?:خصم|نقاط|مكافأة|هدية).{0,35}(?:مقابل|نظير).{0,20}(?:تقييم|التقييم))/iu

/** Reject narrative output that turns advice into unsupported commercial claims. */
export function isNarrativeCopySafe(value: string): boolean {
  const text = value.normalize('NFKC').replace(/\s+/g, ' ').trim()
  if (!text) return false

  return (
    !UNSUPPORTED_PERCENTAGE.test(text) &&
    !PAID_VERIFICATION_CLAIM.test(text) &&
    !REVIEW_INCENTIVE_CLAIM.test(text)
  )
}
