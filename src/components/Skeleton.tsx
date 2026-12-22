interface SkeletonProps {
  count?: number
  label?: string
}

export function Skeleton({ count = 3, label = 'Loading' }: SkeletonProps) {
  return (
    <div role="status" aria-label={label} className="grid gap-3">
      {Array.from({ length: count }, (_, index) => (
        <div key={index} aria-hidden="true" className="h-16 animate-pulse rounded-card bg-brand-soft" />
      ))}
    </div>
  )
}
