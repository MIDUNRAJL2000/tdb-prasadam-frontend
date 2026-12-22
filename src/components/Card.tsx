import type { HTMLAttributes } from 'react'

export function Card({ className = '', ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={`min-w-0 rounded-card bg-surface p-4 shadow-card ${className}`} {...props} />
}
