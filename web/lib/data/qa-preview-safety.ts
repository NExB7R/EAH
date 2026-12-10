type QaPreviewBusinessActions = {
  accepts_orders: boolean
  accepts_whatsapp_orders: boolean
  accepts_online_orders?: boolean
  orders_enabled: boolean
}

type QaPreviewDetailInput<TBusiness extends QaPreviewBusinessActions> = {
  business: TBusiness
  contacts: unknown[]
  contactOptions: unknown[]
}

export function disableQaPreviewBusinessActions<TBusiness extends QaPreviewBusinessActions>(
  business: TBusiness,
) {
  return {
    ...business,
    accepts_orders: false,
    accepts_whatsapp_orders: false,
    accepts_online_orders: false,
    orders_enabled: false,
  }
}

export function makeQaPreviewDetailReadOnly<TBusiness extends QaPreviewBusinessActions>(
  detail: QaPreviewDetailInput<TBusiness> & Record<string, unknown>,
) {
  return {
    ...detail,
    business: disableQaPreviewBusinessActions(detail.business),
    contacts: [],
    contactOptions: [],
  }
}
