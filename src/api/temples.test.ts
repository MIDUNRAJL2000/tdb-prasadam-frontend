import { setMockConfig } from './config'
import { getCounters, getItems, getTemples } from './temples'

describe('temples api', () => {
  it('lists at least two temples', async () => {
    expect((await getTemples()).length).toBeGreaterThanOrEqual(2)
  })

  it('returns 8 to 10 items per temple including inactive ones', async () => {
    const items = await getItems('sabarimala')
    expect(items.length).toBeGreaterThanOrEqual(8)
    expect(items.length).toBeLessThanOrEqual(10)
    expect(items.some((item) => !item.active)).toBe(true)
  })

  it('returns only the counters of the temple', async () => {
    const counters = await getCounters('ettumanoor')
    expect(counters.length).toBeGreaterThanOrEqual(2)
    expect(counters.every((counter) => counter.templeId === 'ettumanoor')).toBe(true)
  })

  it('rejects with an ApiError when the resource fails', async () => {
    setMockConfig('items', { failureRate: 1 })
    await expect(getItems('sabarimala')).rejects.toMatchObject({ name: 'ApiError' })
    await expect(getTemples()).resolves.toHaveLength(2)
  })
})
