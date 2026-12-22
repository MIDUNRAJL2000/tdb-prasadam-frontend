import { createSeedOrders, seedCounters, seedItems, seedTemples } from './data/seed'
import type { Counter, Order, PrasadamItem, Temple } from './types'

interface MockData {
  temples: Temple[]
  items: PrasadamItem[]
  counters: Counter[]
  orders: Order[]
}

function freshData(): MockData {
  return {
    temples: seedTemples.map((temple) => ({ ...temple })),
    items: seedItems.map((item) => ({ ...item })),
    counters: seedCounters.map((counter) => ({ ...counter })),
    orders: createSeedOrders(),
  }
}

export const db: MockData = freshData()

export function resetMockData() {
  Object.assign(db, freshData())
}
