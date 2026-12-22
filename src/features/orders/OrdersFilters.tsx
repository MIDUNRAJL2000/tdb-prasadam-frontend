import { useEffect, useState } from 'react'
import { Button } from '../../components/Button'
import type { OrderStatus } from '../../api/types'
import { statusLabels, type FilterName } from './useOrderFilters'

const PHONE_DEBOUNCE_MS = 300

interface OrdersFiltersProps {
  date: string
  status?: OrderStatus
  phone: string
  onChange: (name: FilterName, value: string) => void
  onClear: () => void
}

const fieldClass = 'min-h-11 w-full min-w-0 rounded-lg border border-line bg-surface px-3 text-ink'

export function OrdersFilters({ date, status, phone, onChange, onClear }: OrdersFiltersProps) {
  const [phoneInput, setPhoneInput] = useState(phone)
  const [syncedPhone, setSyncedPhone] = useState(phone)

  if (phone !== syncedPhone) {
    setSyncedPhone(phone)
    setPhoneInput(phone)
  }

  useEffect(() => {
    if (phoneInput === phone) return
    const timer = setTimeout(() => onChange('phone', phoneInput), PHONE_DEBOUNCE_MS)
    return () => clearTimeout(timer)
  }, [phoneInput, phone, onChange])

  const clear = () => {
    setPhoneInput('')
    onClear()
  }

  return (
    <form role="search" aria-label="Filter orders" className="grid gap-3 sm:grid-cols-[1fr_1fr_1fr_auto] sm:items-end" onSubmit={(event) => event.preventDefault()}>
      <label className="grid min-w-0 gap-1 font-semibold">
        Collection date
        <input type="date" name="date" className={fieldClass} value={date} onChange={(event) => onChange('date', event.target.value)} />
      </label>
      <label className="grid min-w-0 gap-1 font-semibold">
        Status
        <select name="status" className={fieldClass} value={status ?? ''} onChange={(event) => onChange('status', event.target.value)}>
          <option value="">All</option>
          {Object.entries(statusLabels).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </label>
      <label className="grid min-w-0 gap-1 font-semibold">
        Phone number
        <input type="search" name="phone" inputMode="numeric" className={fieldClass} value={phoneInput} onChange={(event) => setPhoneInput(event.target.value)} />
      </label>
      <Button variant="secondary" onClick={clear}>
        Clear filters
      </Button>
    </form>
  )
}
