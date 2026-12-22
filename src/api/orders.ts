import { todayIso } from '../lib/format'
import { db } from './db'
import { ApiError, simulateNetwork } from './network'
import type { CreateOrderRequest, Order, OrderLine, OrdersPage, OrdersQuery } from './types'

const MAX_QUANTITY = 20

function copyOrder(order: Order): Order {
  return { ...order, lines: order.lines.map((line) => ({ ...line })) }
}

function buildLines(request: CreateOrderRequest): OrderLine[] {
  if (request.lines.length === 0) throw new ApiError('Add at least one item to the order.')
  return request.lines.map(({ itemId, quantity }) => {
    const item = db.items.find((candidate) => candidate.id === itemId && candidate.templeId === request.templeId)
    if (!item || !item.active) throw new ApiError('One of the items is no longer available.')
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > MAX_QUANTITY) {
      throw new ApiError(`Quantity must be between 1 and ${MAX_QUANTITY}.`)
    }
    return { itemId, name: item.name, unitPrice: item.price, quantity }
  })
}

function nextOrderNumber() {
  const highest = Math.max(1000, ...db.orders.map((order) => Number(order.orderNumber.replace('PRS-', ''))))
  return highest + 1
}

export async function createOrder(request: CreateOrderRequest): Promise<Order> {
  await simulateNetwork('createOrder')
  const temple = db.temples.find((candidate) => candidate.id === request.templeId)
  if (!temple) throw new ApiError('Temple not found.')
  const counter = db.counters.find((candidate) => candidate.id === request.counterId && candidate.templeId === temple.id)
  if (!counter) throw new ApiError('Choose a collection counter of this temple.')
  if (request.collectionDate < todayIso()) throw new ApiError("Collection date can't be in the past.")
  const lines = buildLines(request)
  const number = nextOrderNumber()
  const order: Order = {
    id: `order-${number}`,
    orderNumber: `PRS-${number}`,
    templeId: temple.id,
    templeName: temple.name,
    counterId: counter.id,
    counterName: counter.name,
    devoteeName: request.devoteeName.trim(),
    phone: request.phone.replace(/\s/g, ''),
    collectionDate: request.collectionDate,
    lines,
    total: lines.reduce((sum, line) => sum + line.unitPrice * line.quantity, 0),
    status: 'confirmed',
    createdAt: new Date().toISOString(),
  }
  db.orders.push(order)
  return copyOrder(order)
}

function matchesQuery(order: Order, query: OrdersQuery) {
  const phoneDigits = query.phone?.replace(/\D/g, '') ?? ''
  return (
    (!query.collectionDate || order.collectionDate === query.collectionDate) &&
    (!query.status || order.status === query.status) &&
    (!phoneDigits || order.phone.includes(phoneDigits))
  )
}

function newestFirst(a: Order, b: Order) {
  return b.collectionDate.localeCompare(a.collectionDate) || b.orderNumber.localeCompare(a.orderNumber)
}

export async function getOrders(query: OrdersQuery): Promise<OrdersPage> {
  await simulateNetwork('orders')
  const matching = db.orders.filter((order) => matchesQuery(order, query)).sort(newestFirst)
  const start = (query.page - 1) * query.pageSize
  return {
    orders: matching.slice(start, start + query.pageSize).map(copyOrder),
    total: matching.length,
    page: query.page,
    pageSize: query.pageSize,
    totalPages: Math.max(1, Math.ceil(matching.length / query.pageSize)),
  }
}

export async function cancelOrder(orderId: string): Promise<Order> {
  await simulateNetwork('cancelOrder')
  const order = db.orders.find((candidate) => candidate.id === orderId)
  if (!order) throw new ApiError('Order not found.')
  if (order.status !== 'confirmed') throw new ApiError('Only confirmed orders can be cancelled.')
  order.status = 'cancelled'
  return copyOrder(order)
}
