import { toIsoDate } from '../../lib/format'
import type { Counter, Order, OrderStatus, PrasadamItem, Temple } from '../types'

export const seedTemples: Temple[] = [
  { id: 'sabarimala', name: 'Sabarimala Sree Dharma Sastha Temple', location: 'Pathanamthitta' },
  { id: 'ettumanoor', name: 'Ettumanoor Mahadeva Temple', location: 'Kottayam' },
]

export const seedItems: PrasadamItem[] = [
  { id: 'sb-aravana', templeId: 'sabarimala', name: 'Aravana', price: 100, active: true },
  { id: 'sb-appam', templeId: 'sabarimala', name: 'Appam', price: 50, active: true },
  { id: 'sb-unniyappam', templeId: 'sabarimala', name: 'Unniyappam', price: 60, active: true },
  { id: 'sb-vibhuti', templeId: 'sabarimala', name: 'Vibhuti', price: 20, active: true },
  { id: 'sb-kalabham', templeId: 'sabarimala', name: 'Kalabham', price: 40, active: true },
  { id: 'sb-neyyabhishekam', templeId: 'sabarimala', name: 'Neyyabhishekam Ghee', price: 150, active: true },
  { id: 'sb-panchamrutham', templeId: 'sabarimala', name: 'Panchamrutham', price: 80, active: true },
  { id: 'sb-kadumpayasam', templeId: 'sabarimala', name: 'Kadumpayasam', price: 70, active: false },
  { id: 'sb-manjal', templeId: 'sabarimala', name: 'Manjal Prasadam', price: 30, active: false },
  { id: 'et-palpayasam', templeId: 'ettumanoor', name: 'Palpayasam', price: 90, active: true },
  { id: 'et-neyppayasam', templeId: 'ettumanoor', name: 'Neyppayasam', price: 80, active: true },
  { id: 'et-appam', templeId: 'ettumanoor', name: 'Appam', price: 50, active: true },
  { id: 'et-ada', templeId: 'ettumanoor', name: 'Ada', price: 40, active: true },
  { id: 'et-thrimadhuram', templeId: 'ettumanoor', name: 'Thrimadhuram', price: 60, active: true },
  { id: 'et-chandanam', templeId: 'ettumanoor', name: 'Chandanam', price: 25, active: true },
  { id: 'et-bhasmam', templeId: 'ettumanoor', name: 'Bhasmam', price: 20, active: true },
  { id: 'et-avil', templeId: 'ettumanoor', name: 'Avil Nivedyam', price: 45, active: true },
  { id: 'et-unniyappam', templeId: 'ettumanoor', name: 'Unniyappam', price: 60, active: false },
]

export const seedCounters: Counter[] = [
  { id: 'sb-sannidhanam', templeId: 'sabarimala', name: 'Sannidhanam Counter' },
  { id: 'sb-pamba', templeId: 'sabarimala', name: 'Pamba Counter' },
  { id: 'sb-nilakkal', templeId: 'sabarimala', name: 'Nilakkal Counter' },
  { id: 'et-east', templeId: 'ettumanoor', name: 'East Gate Counter' },
  { id: 'et-west', templeId: 'ettumanoor', name: 'West Gate Counter' },
]

const devoteeNames = [
  'Anil Kumar', 'Lakshmi Nair', 'Rajesh Menon', 'Sreeja Pillai', 'Vishnu Prasad',
  'Divya Varma', 'Hari Krishnan', 'Meera Das', 'Suresh Babu', 'Anjali Raj',
]

const statusCycle: OrderStatus[] = ['confirmed', 'confirmed', 'confirmed', 'collected', 'cancelled']

function addDays(base: Date, days: number) {
  const date = new Date(base)
  date.setDate(date.getDate() + days)
  return date
}

export function createSeedOrders(today = new Date()): Order[] {
  return Array.from({ length: 50 }, (_, index) => {
    const temple = seedTemples[index % seedTemples.length]
    const items = seedItems.filter((item) => item.templeId === temple.id && item.active)
    const counters = seedCounters.filter((counter) => counter.templeId === temple.id)
    const counter = counters[index % counters.length]
    const lines = [items[index % items.length], items[(index + 3) % items.length]].map((item, lineIndex) => ({
      itemId: item.id,
      name: item.name,
      unitPrice: item.price,
      quantity: ((index + lineIndex) % 3) + 1,
    }))
    const orderNumber = 1001 + index
    return {
      id: `order-${orderNumber}`,
      orderNumber: `PRS-${orderNumber}`,
      templeId: temple.id,
      templeName: temple.name,
      counterId: counter.id,
      counterName: counter.name,
      devoteeName: devoteeNames[index % devoteeNames.length],
      phone: `9${String(846000000 + index * 7919).padStart(9, '0')}`,
      collectionDate: toIsoDate(addDays(today, (index % 15) - 7)),
      lines,
      total: lines.reduce((sum, line) => sum + line.unitPrice * line.quantity, 0),
      status: statusCycle[index % statusCycle.length],
      createdAt: addDays(today, (index % 15) - 10).toISOString(),
    }
  })
}
