import type { OrderFormInput } from './orderSchema'

const draftKey = 'prasadam-order-draft'

interface OrderDraft extends OrderFormInput {
  templeId: string
}

export function loadOrderDraft(templeId: string): OrderFormInput {
  const empty = { devoteeName: '', phone: '', counterId: '', collectionDate: '' }
  try {
    const draft = JSON.parse(localStorage.getItem(draftKey) ?? 'null') as OrderDraft | null
    if (!draft) return empty
    return {
      devoteeName: draft.devoteeName ?? '',
      phone: draft.phone ?? '',
      counterId: draft.templeId === templeId ? (draft.counterId ?? '') : '',
      collectionDate: draft.collectionDate ?? '',
    }
  } catch {
    return empty
  }
}

export function saveOrderDraft(templeId: string, values: OrderFormInput) {
  localStorage.setItem(draftKey, JSON.stringify({ ...values, templeId }))
}

export function clearOrderDraft() {
  localStorage.removeItem(draftKey)
}
