interface ItemSearchProps {
  value: string
  onChange: (query: string) => void
}

export function ItemSearch({ value, onChange }: ItemSearchProps) {
  return (
    <label className="grid min-w-0 gap-1 font-semibold">
      Search prasadam
      <input
        type="search"
        name="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="e.g. Aravana"
        className="min-h-11 w-full min-w-0 rounded-lg border border-line bg-surface px-3 font-normal text-ink"
      />
    </label>
  )
}
