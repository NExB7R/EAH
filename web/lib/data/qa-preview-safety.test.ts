import { describe, expect, it } from 'vitest'
import { makeQaPreviewDetailReadOnly } from './qa-preview-safety'

describe('QA preview safety projection', () => {
  it('removes contact methods and disables every order/contact channel while preserving display data', () => {
    const preview = makeQaPreviewDetailReadOnly({
      business: {
        id: 'qa-business',
        name: 'نشاط تجريبي',
        accepts_orders: true,
        accepts_whatsapp_orders: true,
        accepts_online_orders: true,
        orders_enabled: true,
      },
      contacts: [{ method_type: 'facebook', value: 'https://example.invalid/test' }],
      contactOptions: [{ method_type: 'phone', value: '+12125550101' }],
      media: [{ id: 'media-1' }],
    })

    expect(preview.business).toMatchObject({
      id: 'qa-business',
      name: 'نشاط تجريبي',
      accepts_orders: false,
      accepts_whatsapp_orders: false,
      accepts_online_orders: false,
      orders_enabled: false,
    })
    expect(preview.contacts).toEqual([])
    expect(preview.contactOptions).toEqual([])
    expect(preview.media).toEqual([{ id: 'media-1' }])
  })
})
