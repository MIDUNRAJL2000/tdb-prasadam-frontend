import { useEffect } from 'react'
import { Skeleton } from '../../components/Skeleton'
import { StatusMessage } from '../../components/StatusMessage'
import { OrderRow } from './OrderRow'
import { OrdersFilters } from './OrdersFilters'
import { Pagination } from './Pagination'
import { useOrderFilters } from './useOrderFilters'
import { useOrders } from './useOrders'

const PAGE_SIZE = 10

export function OrdersPage() {
  const { date, status, phone, page, setFilter, setPage, clearFilters } = useOrderFilters()
  const orders = useOrders({ collectionDate: date || undefined, status, phone: phone || undefined, page, pageSize: PAGE_SIZE })
  const totalPages = orders.data?.totalPages

  useEffect(() => {
    if (totalPages !== undefined && page > totalPages) setPage(totalPages)
  }, [page, totalPages, setPage])

  return (
    <section aria-labelledby="orders-heading" className="grid gap-4">
      <h1 id="orders-heading" className="text-2xl font-bold">
        Orders
      </h1>
      <OrdersFilters date={date} status={status} phone={phone} onChange={setFilter} onClear={clearFilters} />
      {orders.isPending ? (
        <Skeleton count={4} label="Loading orders" />
      ) : orders.isError ? (
        <StatusMessage kind="error" title="Could not load orders" message={orders.error.message} actionLabel="Try again" onAction={() => orders.refetch()} />
      ) : orders.data.orders.length === 0 ? (
        <StatusMessage kind="empty" title="No orders match these filters" actionLabel="Clear filters" onAction={clearFilters} />
      ) : (
        <>
          <ul aria-label="Orders" aria-busy={orders.isFetching} className="grid gap-3">
            {orders.data.orders.map((order) => (
              <OrderRow key={order.id} order={order} />
            ))}
          </ul>
          <Pagination page={orders.data.page} totalPages={orders.data.totalPages} onPageChange={setPage} />
        </>
      )}
    </section>
  )
}
