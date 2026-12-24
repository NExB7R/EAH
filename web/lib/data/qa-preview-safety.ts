type QaPreviewBusinessActions = {
  accepts_orders: boolean
  accepts_whatsapp_orders: boolean
  accepts_online_orders?: boolean
  orders_enabled: boolean
}

export function disableQaPreviewBusinessActions<
  TBusiness extends QaPreviewBusinessActions,
>(business: TBusiness): TBusiness {
  return {
    ...business,
    accepts_orders: false,
    accepts_whatsapp_orders: false,
    accepts_online_orders: false,
    orders_enabled: false,
  } as TBusiness
}

export function makeQaPreviewDetailReadOnly<
  TDetail extends {
    business: QaPreviewBusinessActions
    contacts: unknown[]
    contactOptions: unknown[]
  },
>(
  detail: TDetail,
): Omit<TDetail, 'business' | 'contacts' | 'contactOptions'> & {
  business: TDetail['business']
  contacts: []
  contactOptions: []
} {
  return {
    ...detail,
    business: disableQaPreviewBusinessActions(detail.business),
    contacts: [],
    contactOptions: [],
  }
}
