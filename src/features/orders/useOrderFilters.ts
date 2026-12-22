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

  const update = (changes: Record<string, string>) =>
    setParams(
      (current) => {
        const next = new URLSearchParams(current)
        Object.entries(changes).forEach(([key, value]) => (value ? next.set(key, value) : next.delete(key)))
        return next
      },
      { replace: true },
    )

  return {
    date: params.get('date') ?? '',
    status: readStatus(params.get('status')),
    phone: params.get('phone') ?? '',
    page: readPage(params.get('page')),
    setFilter: (name: FilterName, value: string) => update({ [name]: value, page: '' }),
    setPage: (page: number) => update({ page: page > 1 ? String(page) : '' }),
    clearFilters: () => setParams(new URLSearchParams(), { replace: true }),
  }
}
