import type { OrderLine } from '../../api/types'
import { Button } from '../../components/Button'
import { formatRupees } from '../../lib/format'
import { MAX_QUANTITY, useCartStore } from './cartStore'

interface CartLineProps {
  templeId: string
  line: OrderLine
}

export function CartLine({ templeId, line }: CartLineProps) {
  const changeQuantity = useCartStore((state) => state.changeQuantity)
  const removeLine = useCartStore((state) => state.removeLine)

  return (
    <li className="grid gap-2 border-b border-line py-3 last:border-b-0">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <span className="font-semibold">{line.name}</span>
        <span className="text-sm">{formatRupees(line.unitPrice)} each</span>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Button
            variant="secondary"
            aria-label={`Decrease quantity of ${line.name}`}
            disabled={line.quantity <= 1}
            onClick={() => changeQuantity(templeId, line.itemId, -1)}
          >
            −
          </Button>
          <output aria-label={`Quantity of ${line.name}`} className="min-w-6 text-center font-semibold">
            {line.quantity}
          </output>
          <Button
            variant="secondary"
            aria-label={`Increase quantity of ${line.name}`}
            disabled={line.quantity >= MAX_QUANTITY}
            onClick={() => changeQuantity(templeId, line.itemId, 1)}
          >
            +
          </Button>
        </div>
        <span aria-label={`Line total for ${line.name}`} className="font-bold">
          {formatRupees(line.unitPrice * line.quantity)}
        </span>
        <Button variant="secondary" onClick={() => removeLine(templeId, line.itemId)}>
          Remove {line.name}
        </Button>
      </div>
    </li>
  )
}
