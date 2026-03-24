import { type HTMLAttributes } from 'react'
import { cn } from '@/lib/utils'

interface ProgressProps extends HTMLAttributes<HTMLDivElement> {
  value: number
  max?: number
}

export function Progress({ value, max = 100, className, ...props }: ProgressProps) {
  const pct = Math.min(Math.max((value / max) * 100, 0), 100)
  return (
    <div
      role="progressbar"
      aria-valuenow={value}
      aria-valuemax={max}
      aria-valuemin={0}
      className={cn('h-2 w-full rounded-full bg-rose-100 overflow-hidden', className)}
      {...props}
    >
      <div
        className="h-full rounded-full bg-rose-500 transition-all duration-500"
        style={{ width: `${pct}%` }}
      />
    </div>
  )
}
