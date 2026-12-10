type QaPreviewBusinessActions = {
  accepts_orders: boolean
  accepts_whatsapp_orders: boolean
  accepts_online_orders?: boolean
  orders_enabled: boolean
}

type QaPreviewBusinessWithDisabledActions<TBusiness extends QaPreviewBusinessActions> =
  Omit<TBusiness, keyof QaPreviewBusinessActions> & QaPreviewBusinessActions

export function disableQaPreviewBusinessActions<
  TBusiness extends QaPreviewBusinessActions,
>(
  business: TBusiness,
): QaPreviewBusinessWithDisabledActions<TBusiness> {
  return {
    ...business,
    accepts_orders: false,
    accepts_whatsapp_orders: false,
    accepts_online_orders: false,
    orders_enabled: false,
  }
}

export function makeQaPreviewDetailReadOnly<
  TBusiness extends QaPreviewBusinessActions,
  TDetail extends {
    business: TBusiness
    contacts: unknown[]
    contactOptions: unknown[]
  },
>(
  detail: TDetail,
): Omit<TDetail, 'business' | 'contacts' | 'contactOptions'> & {
  business: QaPreviewBusinessWithDisabledActions<TBusiness>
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
