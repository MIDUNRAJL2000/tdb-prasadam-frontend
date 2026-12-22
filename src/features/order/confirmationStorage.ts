import type { Order } from '../../api/types'

const confirmationKey = 'prasadam-order-confirmation'

export function loadConfirmation(): Order | null {
  try {
    return JSON.parse(sessionStorage.getItem(confirmationKey) ?? 'null') as Order | null
  } catch {
    return null
  }
}

export function saveConfirmation(order: Order) {
  sessionStorage.setItem(confirmationKey, JSON.stringify(order))
}

export function clearConfirmation() {
  sessionStorage.removeItem(confirmationKey)
}
