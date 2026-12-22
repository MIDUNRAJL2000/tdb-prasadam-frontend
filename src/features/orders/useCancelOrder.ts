import { useMutation, useQueryClient } from '@tanstack/react-query'
import { cancelOrder } from '../../api/orders'
import type { OrdersPage } from '../../api/types'

export function useCancelOrder() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: cancelOrder,
    onSuccess: (cancelled) => {
      queryClient.setQueriesData<OrdersPage>({ queryKey: ['orders'] }, (page) =>
        page && { ...page, orders: page.orders.map((order) => (order.id === cancelled.id ? cancelled : order)) },
      )
    },
  })
}
