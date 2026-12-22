import { Button } from '../../components/Button'
import { Card } from '../../components/Card'
import { Skeleton } from '../../components/Skeleton'
import { StatusMessage } from '../../components/StatusMessage'
import { formatRupees } from '../../lib/format'
import { TEMPLE_SELECT_ID } from './TempleSelect'
import { useCartStore } from '../cart/cartStore'
import { useItems } from './useItems'

interface ItemsListProps {
  templeId: string
  search: string
  onClearSearch: () => void
}

export function ItemsList({ templeId, search, onClearSearch }: ItemsListProps) {
  const itemsQuery = useItems(templeId)
  const addItem = useCartStore((state) => state.addItem)

  if (itemsQuery.isPending) return <Skeleton count={4} />
  if (itemsQuery.isError) {
    return (
      <StatusMessage
        kind="error"
        title="Could not load prasadam items"
        message={itemsQuery.error.message}
        actionLabel="Try again"
        onAction={() => void itemsQuery.refetch()}
      />
    )
  }

  const term = search.trim().toLowerCase()
  const items = itemsQuery.data.filter((item) => item.name.toLowerCase().includes(term))

  if (items.length === 0 && term === '') {
    return (
      <StatusMessage
        kind="empty"
        title="No prasadam available at this temple"
        message="Pick another temple to see its prasadam."
        actionLabel="Choose another temple"
        onAction={() => document.getElementById(TEMPLE_SELECT_ID)?.focus()}
      />
    )
  }

  if (items.length === 0) {
    return (
      <StatusMessage
        kind="empty"
        title="No prasadam matches your search"
        message={`Nothing found for "${search.trim()}".`}
        actionLabel="Clear search"
        onAction={onClearSearch}
      />
    )
  }

  return (
    <ul aria-label="Prasadam items" className="grid gap-3 sm:grid-cols-2">
      {items.map((item) => (
        <li key={item.id}>
          <Card className="flex flex-wrap items-center justify-between gap-3">
            <span className="font-semibold">{item.name}</span>
            <span className="text-brand font-bold">{formatRupees(item.price)}</span>
            <Button className="w-full" aria-label={`Add ${item.name} to cart`} onClick={() => addItem(item)}>
              Add to cart
            </Button>
          </Card>
        </li>
      ))}
    </ul>
  )
}
