import { useEffect, useRef } from 'react'
import type { Order } from '../../api/types'
import { Button } from '../../components/Button'
import { Card } from '../../components/Card'
import { formatDate, formatRupees } from '../../lib/format'

interface OrderConfirmationProps {
  order: Order
  onPlaceAnother: () => void
}

export function OrderConfirmation({ order, onPlaceAnother }: OrderConfirmationProps) {
  const headingRef = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    headingRef.current?.focus()
  }, [])

  return (
    <Card role="region" aria-labelledby="confirmation-heading">
      <div role="status" className="grid gap-3">
        <h2 ref={headingRef} id="confirmation-heading" tabIndex={-1} className="text-xl font-bold text-success">
          Order placed
        </h2>
        <dl className="grid gap-2 sm:grid-cols-[auto_1fr] sm:gap-x-4">
          <dt className="font-semibold">Order number</dt>
          <dd>{order.orderNumber}</dd>
          <dt className="font-semibold">Collection counter</dt>
          <dd>{order.counterName}</dd>
          <dt className="font-semibold">Collection date</dt>
          <dd>{formatDate(order.collectionDate)}</dd>
          <dt className="font-semibold">Total</dt>
          <dd>{formatRupees(order.total)}</dd>
        </dl>
      </div>
      <Button className="mt-4" onClick={onPlaceAnother}>
        Place another order
      </Button>
    </Card>
  )
}
