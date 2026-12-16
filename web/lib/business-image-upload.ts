export const BUSINESS_IMAGE_SOURCE_MAX_BYTES = 5 * 1024 * 1024
export const BUSINESS_IMAGE_UPLOAD_MAX_BYTES = 4 * 1024 * 1024
const TARGET_UPLOAD_BYTES = 3.75 * 1024 * 1024
const MAX_IMAGE_DIMENSION = 2048
const ALLOWED_IMAGE_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/avif',
])

const COMPRESSION_ATTEMPTS = [
  { maxDimension: 2048, quality: 0.86 },
  { maxDimension: 2048, quality: 0.78 },
  { maxDimension: 1800, quality: 0.76 },
  { maxDimension: 1600, quality: 0.72 },
  { maxDimension: 1400, quality: 0.68 },
]

/**
 * Keep the existing 5 MiB selection contract while ensuring the multipart
 * body stays safely below Vercel Functions' 4.5 MB request limit.
 *
 * Small images are passed through unchanged. Larger allowed raster images are
 * decoded and re-encoded as WebP, which also strips location/EXIF metadata.
 */
export async function prepareBusinessImageUpload(file: File): Promise<File> {
  if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
    throw new Error('صيغة الصورة غير مدعومة. استخدم JPG أو PNG أو WebP أو AVIF.')
  }

  if (file.size <= 0 || file.size > BUSINESS_IMAGE_SOURCE_MAX_BYTES) {
    throw new Error('حجم الصورة الأصلية يجب أن يكون أكبر من صفر ولا يتجاوز 5MB.')
  }

  if (file.size <= TARGET_UPLOAD_BYTES) return file

  if (typeof createImageBitmap !== 'function') {
    throw new Error('المتصفح لا يدعم تحسين الصور تلقائيًا. اختر صورة أصغر من 3.75MB.')
  }

  let bitmap: ImageBitmap | null = null
  const canvas = document.createElement('canvas')

  try {
    bitmap = await createImageBitmap(file)
    const context = canvas.getContext('2d', { alpha: true })
    if (!context) {
      throw new Error('تعذر تجهيز الصورة للرفع.')
    }

    const sourceMax = Math.max(bitmap.width, bitmap.height)
    if (sourceMax <= 0 || bitmap.width <= 0 || bitmap.height <= 0) {
      throw new Error('أبعاد الصورة غير صالحة.')
    }

    for (const attempt of COMPRESSION_ATTEMPTS) {
      const scale = Math.min(1, attempt.maxDimension / sourceMax)
      canvas.width = Math.max(1, Math.round(bitmap.width * scale))
      canvas.height = Math.max(1, Math.round(bitmap.height * scale))

      context.clearRect(0, 0, canvas.width, canvas.height)
      context.drawImage(bitmap, 0, 0, canvas.width, canvas.height)

      const blob = await new Promise<Blob | null>((resolve) => {
        canvas.toBlob(resolve, 'image/webp', attempt.quality)
      })

      if (!blob) {
        throw new Error('تعذر ضغط الصورة. جرّب صيغة JPG أو WebP.')
      }

      if (blob.type !== 'image/webp') {
        throw new Error('المتصفح لا يدعم تحويل الصورة إلى WebP بأمان.')
      }

      if (blob.size <= TARGET_UPLOAD_BYTES) {
        const name = file.name.replace(/\.[^/.]+$/, '') || 'business-image'
        return new File([blob], name + '.webp', {
          type: 'image/webp',
          lastModified: file.lastModified,
        })
      }
    }

    throw new Error('الصورة عالية الدقة. قلّل أبعادها أو اختر صورة أصغر.')
  } catch (error) {
    if (error instanceof Error) throw error
    throw new Error('تعذر تجهيز الصورة للرفع.')
  } finally {
    bitmap?.close()
    canvas.width = 0
    canvas.height = 0
  }
}
