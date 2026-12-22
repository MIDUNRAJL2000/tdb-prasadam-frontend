import { Card } from '../../components/Card'
import { formatRupees } from '../../lib/format'
import { CartLine } from './CartLine'
import { cartTotal, useCartLines } from './cartStore'

interface CartProps {
  templeId: string
}

export function Cart({ templeId }: CartProps) {
  const lines = useCartLines(templeId)

  return (
    <Card aria-labelledby="cart-heading" role="region" className="grid gap-2">
      <h2 id="cart-heading" className="text-xl font-bold">
        Your cart
      </h2>
      {lines.length === 0 ? (
        <p>Your cart is empty. Add prasadam from the list.</p>
      ) : (
        <>
          <ul aria-label="Cart lines">
            {lines.map((line) => (
              <CartLine key={line.itemId} templeId={templeId} line={line} />
            ))}
          </ul>
          <p className="flex justify-between text-lg font-bold">
            <span>Total</span>
            <output aria-label="Cart total">{formatRupees(cartTotal(lines))}</output>
          </p>
        </>
      )}
    </Card>
  )
}
