import { useCallback } from 'react'
import { useSearchParams } from 'react-router'
import type { OrderStatus } from '../../api/types'

export const statusLabels: Record<OrderStatus, string> = {
  confirmed: 'Confirmed',
  collected: 'Collected',
  cancelled: 'Cancelled',
}

export type FilterName = 'date' | 'status' | 'phone'

function readStatus(value: string | null): OrderStatus | undefined {
  return value && value in statusLabels ? (value as OrderStatus) : undefined
}

function readPage(value: string | null) {
  const page = Number(value)
  return Number.isInteger(page) && page > 0 ? page : 1
}

export function useOrderFilters() {
  const [params, setParams] = useSearchParams()

  const update = useCallback(
    (changes: Record<string, string>) =>
      setParams(
        (current) => {
          const next = new URLSearchParams(current)
          Object.entries(changes).forEach(([key, value]) => (value ? next.set(key, value) : next.delete(key)))
          return next
        },
        { replace: true },
      ),
    [setParams],
  )

  const setFilter = useCallback((name: FilterName, value: string) => update({ [name]: value, page: '' }), [update])
  const setPage = useCallback((page: number) => update({ page: page > 1 ? String(page) : '' }), [update])
  const clearFilters = useCallback(() => setParams(new URLSearchParams(), { replace: true }), [setParams])

  return {
    date: params.get('date') ?? '',
    status: readStatus(params.get('status')),
    phone: params.get('phone') ?? '',
    page: readPage(params.get('page')),
    setFilter,
    setPage,
    clearFilters,
  }
}
