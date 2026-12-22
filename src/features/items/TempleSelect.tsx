import type { Temple } from '../../api/types'

export const TEMPLE_SELECT_ID = 'temple-select'

interface TempleSelectProps {
  temples: Temple[]
  value: string
  onChange: (templeId: string) => void
}

export function TempleSelect({ temples, value, onChange }: TempleSelectProps) {
  return (
    <label className="grid gap-1 font-semibold">
      Temple
      <select
        id={TEMPLE_SELECT_ID}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="min-h-11 rounded-lg border border-line bg-surface px-3 font-normal text-ink"
      >
        {temples.map((temple) => (
          <option key={temple.id} value={temple.id}>
            {temple.name}, {temple.location}
          </option>
        ))}
      </select>
    </label>
  )
}
