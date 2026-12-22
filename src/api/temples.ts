import { db } from './db'
import { simulateNetwork } from './network'
import type { Counter, PrasadamItem, Temple } from './types'

export async function getTemples(): Promise<Temple[]> {
  await simulateNetwork('temples')
  return db.temples.map((temple) => ({ ...temple }))
}

export async function getItems(templeId: string): Promise<PrasadamItem[]> {
  await simulateNetwork('items')
  return db.items.filter((item) => item.templeId === templeId).map((item) => ({ ...item }))
}

export async function getCounters(templeId: string): Promise<Counter[]> {
  await simulateNetwork('counters')
  return db.counters.filter((counter) => counter.templeId === templeId).map((counter) => ({ ...counter }))
}
