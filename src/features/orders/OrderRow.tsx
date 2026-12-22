import { useState } from 'react'
import type { Order } from '../../api/types'
import { Button } from '../../components/Button'
import { Card } from '../../components/Card'
import { formatDate, formatRupees } from '../../lib/format'
import { useCancelOrder } from './useCancelOrder'
import { statusLabels } from './useOrderFilters'

export function OrderRow({ order }: { order: Order }) {
  const [confirming, setConfirming] = useState(false)
  const cancel = useCancelOrder()

  const confirmCancel = () => {
    if (cancel.isPending) return
    cancel.mutate(order.id, { onSuccess: () => setConfirming(false) })
  }

  return (
    <li>
      <Card className="grid gap-2">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-bold break-words">{order.devoteeName}</h2>
          <p className="font-semibold">{statusLabels[order.status]}</p>
        </div>
        <p className="text-muted">
          {order.orderNumber} · Collect on {formatDate(order.collectionDate)} · {order.phone}
        </p>
        <ul aria-label={`Items for ${order.orderNumber}`} className="flex flex-wrap gap-x-4">
          {order.lines.map((line) => (
            <li key={line.itemId}>
              {line.name} x {line.quantity}
            </li>
          ))}
        </ul>
        <p className="font-semibold">Total {formatRupees(order.total)}</p>
        {cancel.isError && (
          <p role="alert" className="text-danger">
            Could not cancel this order. {cancel.error.message}
          </p>
        )}
        {order.status === 'confirmed' &&
          (confirming ? (
            <div className="flex flex-wrap gap-2">
              <Button variant="danger" disabled={cancel.isPending} onClick={confirmCancel}>
                {cancel.isPending ? 'Cancelling...' : 'Yes, cancel order'}
              </Button>
              <Button variant="secondary" disabled={cancel.isPending} onClick={() => setConfirming(false)}>
                Keep order
              </Button>
            </div>
          ) : (
            <Button variant="secondary" className="justify-self-start" onClick={() => setConfirming(true)}>
              Cancel order
            </Button>
          ))}
      </Card>
    </li>
  )
}
