import { todayIso } from '../lib/format'
import { setMockConfig } from './config'
import { cancelOrder, createOrder, getOrders } from './orders'
import type { CreateOrderRequest } from './types'

const request: CreateOrderRequest = {
  templeId: 'sabarimala',
  counterId: 'sb-pamba',
  devoteeName: 'Anil Kumar',
  phone: '98460 12345',
  collectionDate: todayIso(),
  lines: [
    { itemId: 'sb-aravana', quantity: 2 },
    { itemId: 'sb-appam', quantity: 1 },
  ],
}

describe('orders api', () => {
  it('creates a confirmed order with prices from the item list', async () => {
    const order = await createOrder(request)
    expect(order).toMatchObject({ status: 'confirmed', total: 250, phone: '9846012345', counterName: 'Pamba Counter' })
    expect(order.orderNumber).toBe('PRS-1051')
  })

  it('rejects inactive items and past dates', async () => {
    await expect(createOrder({ ...request, lines: [{ itemId: 'sb-kadumpayasam', quantity: 1 }] })).rejects.toThrow(
      'no longer available',
    )
    await expect(createOrder({ ...request, collectionDate: '2000-01-01' })).rejects.toThrow("can't be in the past")
  })

  it('pages around 50 seeded orders', async () => {
    const page = await getOrders({ page: 1, pageSize: 10 })
    expect(page.total).toBe(50)
    expect(page.orders).toHaveLength(10)
    expect(page.totalPages).toBe(5)
  })

  it('filters by status and phone digits', async () => {
    const cancelled = await getOrders({ status: 'cancelled', page: 1, pageSize: 50 })
    expect(cancelled.orders.every((order) => order.status === 'cancelled')).toBe(true)
    const created = await createOrder(request)
    const byPhone = await getOrders({ phone: '846012', page: 1, pageSize: 50 })
    expect(byPhone.orders.map((order) => order.id)).toContain(created.id)
  })

  it('cancels only confirmed orders', async () => {
    const created = await createOrder(request)
    await expect(cancelOrder(created.id)).resolves.toMatchObject({ status: 'cancelled' })
    await expect(cancelOrder(created.id)).rejects.toThrow('Only confirmed orders')
  })

  it('fails one resource without affecting others', async () => {
    setMockConfig('cancelOrder', { failureRate: 1 })
    await expect(cancelOrder('order-1001')).rejects.toMatchObject({ name: 'ApiError' })
    await expect(getOrders({ page: 1, pageSize: 10 })).resolves.toMatchObject({ total: 50 })
  })
})
