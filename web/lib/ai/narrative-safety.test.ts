import { describe, expect, it } from 'vitest'
import { isNarrativeCopySafe } from './narrative-safety'

describe('AI narrative evidence guard', () => {
  it('rejects unsupported percentage claims, including Arabic numerals', () => {
    expect(isNarrativeCopySafe('الصور بتزود المبيعات 60%.')).toBe(false)
    expect(isNarrativeCopySafe('التوثيق بيرفع الثقة ٤٠٪')).toBe(false)
    expect(isNarrativeCopySafe('واتساب بيفضله 70 بالمية من المستخدمين.')).toBe(false)
  })

  it('rejects claims that paid plans grant verification', () => {
    expect(isNarrativeCopySafe('اشتراك المميز يضمن لك التوثيق.')).toBe(false)
    expect(isNarrativeCopySafe('التوثيق مشروط بالاشتراك المدفوع.')).toBe(false)
  })

  it('rejects incentives offered in exchange for reviews', () => {
    expect(isNarrativeCopySafe('اطلب تقييمًا واحصل على خصم.')).toBe(false)
    expect(isNarrativeCopySafe('خصم مقابل التقييم.')).toBe(false)
  })

  it('accepts a concise summary based on observed platform data', () => {
    expect(
      isNarrativeCopySafe('الزيارات أعلى من الفترة السابقة. راجع سرعة الرد على الطلبات.'),
    ).toBe(true)
  })

  it('rejects empty narrative output', () => {
    expect(isNarrativeCopySafe('   ')).toBe(false)
  })
})
