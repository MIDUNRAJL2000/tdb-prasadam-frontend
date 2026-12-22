import { useState } from 'react'
import { useSearchParams } from 'react-router'
import { Cart } from '../cart/Cart'
import { Skeleton } from '../../components/Skeleton'
import { StatusMessage } from '../../components/StatusMessage'
import { ItemSearch } from '../items/ItemSearch'
import { ItemsList } from '../items/ItemsList'
import { TempleSelect } from '../items/TempleSelect'
import { OrderForm } from './OrderForm'
import { clearConfirmation, loadConfirmation } from './confirmationStorage'
import { OrderConfirmation } from './OrderConfirmation'
import { useTemples } from '../items/useTemples'

export function OrderPage() {
  const [confirmation, setConfirmation] = useState(loadConfirmation)
  const [searchParams, setSearchParams] = useSearchParams()
  const templesQuery = useTemples()
  const search = searchParams.get('q') ?? ''
  const temples = templesQuery.data ?? []
  const templeId = temples.find((temple) => temple.id === searchParams.get('temple'))?.id ?? temples[0]?.id

  function updateParam(name: string, value: string) {
    setSearchParams(
      (current) => {
        const next = new URLSearchParams(current)
        if (value) next.set(name, value)
        else next.delete(name)
        return next
      },
      { replace: true },
    )
  }

  return (
    <section aria-labelledby="order-heading" className="grid gap-4">
      <h1 id="order-heading" className="text-2xl font-bold">
        Order prasadam
      </h1>
      {templesQuery.isPending && <Skeleton count={2} />}
      {templesQuery.isError && (
        <StatusMessage
          kind="error"
          title="Could not load temples"
          message={templesQuery.error.message}
          actionLabel="Try again"
          onAction={() => void templesQuery.refetch()}
        />
      )}
      {confirmation && (
        <OrderConfirmation
          order={confirmation}
          onPlaceAnother={() => {
            clearConfirmation()
            setConfirmation(null)
          }}
        />
      )}
      {!confirmation && templeId && (
        <>
          <div className="grid gap-3 sm:grid-cols-2">
            <TempleSelect temples={temples} value={templeId} onChange={(id) => updateParam('temple', id)} />
            <ItemSearch value={search} onChange={(query) => updateParam('q', query)} />
          </div>
          <div className="grid gap-4 lg:grid-cols-[2fr_1fr] lg:items-start">
            <ItemsList templeId={templeId} search={search} onClearSearch={() => updateParam('q', '')} />
            <div className="grid gap-4">
              <Cart templeId={templeId} />
              <OrderForm key={templeId} templeId={templeId} onPlaced={setConfirmation} />
            </div>
          </div>
        </>
      )}
    </section>
  )
}
