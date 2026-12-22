import { Button } from './Button'

type Kind = 'error' | 'empty' | 'success'

const kindClasses: Record<Kind, string> = {
  error: 'border-danger bg-danger-soft text-danger',
  empty: 'border-line bg-surface text-ink',
  success: 'border-success bg-success-soft text-success',
}

interface StatusMessageProps {
  kind: Kind
  title: string
  message?: string
  actionLabel?: string
  onAction?: () => void
}

export function StatusMessage({ kind, title, message, actionLabel, onAction }: StatusMessageProps) {
  return (
    <div role={kind === 'error' ? 'alert' : 'status'} className={`grid gap-2 rounded-card border p-4 ${kindClasses[kind]}`}>
      <p className="font-semibold">{title}</p>
      {message && <p>{message}</p>}
      {actionLabel && onAction && (
        <Button variant="secondary" className="justify-self-start" onClick={onAction}>
          {actionLabel}
        </Button>
      )}
    </div>
  )
}
