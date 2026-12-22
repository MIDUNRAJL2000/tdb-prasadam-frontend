import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { getOrders } from '../../api/orders'
import type { OrdersQuery } from '../../api/types'

export function useOrders(query: OrdersQuery) {
  return useQuery({
    queryKey: ['orders', query],
    queryFn: () => getOrders(query),
    placeholderData: keepPreviousData,
    retry: false,
  })
}
