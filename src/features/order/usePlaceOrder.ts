import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useRef } from 'react'
import { createOrder } from '../../api/orders'
import type { CreateOrderRequest, Order } from '../../api/types'
import { useCartStore } from '../cart/cartStore'
import { saveConfirmation } from './confirmationStorage'
import { clearOrderDraft } from './orderDraft'
import type { OrderFormValues } from './orderSchema'

export function usePlaceOrder(templeId: string, onPlaced: (order: Order) => void) {
  const queryClient = useQueryClient()
  const clearCart = useCartStore((state) => state.clearCart)
  const placing = useRef(false)
  const mutation = useMutation({
    mutationFn: (request: CreateOrderRequest) => createOrder(request),
    retry: false,
    onSuccess: (order) => {
      clearCart(templeId)
      clearOrderDraft()
      saveConfirmation(order)
      void queryClient.invalidateQueries({ queryKey: ['orders'] })
      onPlaced(order)
    },
    onSettled: () => {
      placing.current = false
    },
  })

  function placeOrder(values: OrderFormValues) {
    if (placing.current) return
    placing.current = true
    const lines = useCartStore.getState().carts[templeId] ?? []
    mutation.mutate({ templeId, ...values, lines: lines.map(({ itemId, quantity }) => ({ itemId, quantity })) })
  }

  return { placeOrder, isPending: mutation.isPending, error: mutation.error }
}
