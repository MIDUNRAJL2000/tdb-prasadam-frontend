import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { OrderLine, PrasadamItem } from '../../api/types'

export const MAX_QUANTITY = 20

interface CartState {
  carts: Record<string, OrderLine[]>
  addItem: (item: PrasadamItem) => void
  changeQuantity: (templeId: string, itemId: string, delta: number) => void
  removeLine: (templeId: string, itemId: string) => void
  clearCart: (templeId: string) => void
}

const noLines: OrderLine[] = []

function clampQuantity(quantity: number) {
  return Math.min(MAX_QUANTITY, Math.max(1, quantity))
}

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      carts: {},
      addItem: (item) =>
        set(({ carts }) => {
          const lines = carts[item.templeId] ?? noLines
          const existing = lines.find((line) => line.itemId === item.id)
          const next = existing
            ? lines.map((line) =>
                line.itemId === item.id ? { ...line, quantity: clampQuantity(line.quantity + 1) } : line,
              )
            : [...lines, { itemId: item.id, name: item.name, unitPrice: item.price, quantity: 1 }]
          return { carts: { ...carts, [item.templeId]: next } }
        }),
      changeQuantity: (templeId, itemId, delta) =>
        set(({ carts }) => ({
          carts: {
            ...carts,
            [templeId]: (carts[templeId] ?? noLines).map((line) =>
              line.itemId === itemId ? { ...line, quantity: clampQuantity(line.quantity + delta) } : line,
            ),
          },
        })),
      removeLine: (templeId, itemId) =>
        set(({ carts }) => ({
          carts: { ...carts, [templeId]: (carts[templeId] ?? noLines).filter((line) => line.itemId !== itemId) },
        })),
      clearCart: (templeId) => set(({ carts }) => ({ carts: { ...carts, [templeId]: noLines } })),
    }),
    { name: 'prasadam-cart', partialize: ({ carts }) => ({ carts }) },
  ),
)

export function useCartLines(templeId: string) {
  return useCartStore((state) => state.carts[templeId] ?? noLines)
}

export function cartTotal(lines: OrderLine[]) {
  return lines.reduce((total, line) => total + line.unitPrice * line.quantity, 0)
}
