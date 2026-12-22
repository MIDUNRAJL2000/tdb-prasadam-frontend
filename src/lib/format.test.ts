import { formatDate, formatRupees, toIsoDate } from './format'

describe('format', () => {
  it('formats whole rupees', () => {
    expect(formatRupees(250)).toBe('₹250')
  })

  it('formats an ISO date for display', () => {
    expect(formatDate('2026-12-22')).toBe('22 Dec 2026')
  })

  it('builds a local ISO date', () => {
    expect(toIsoDate(new Date(2026, 0, 5))).toBe('2026-01-05')
  })
})
