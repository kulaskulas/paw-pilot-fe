import type { ReactNode } from 'react'

export type AlertVariant = 'error' | 'success' | 'info'

interface AlertProps {
  variant?: AlertVariant
  className?: string
  children: ReactNode
}

const VARIANT_CLASSES: Record<AlertVariant, string> = {
  error: 'border-red-200 bg-red-50 text-red-700',
  success: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  info: 'border-amber-200 bg-amber-50 text-amber-800',
}

export function Alert({
  variant = 'error',
  className = '',
  children,
}: AlertProps) {
  return (
    <div
      role={variant === 'error' ? 'alert' : 'status'}
      className={`rounded-lg border px-4 py-3 text-sm ${VARIANT_CLASSES[variant]} ${className}`.trim()}
    >
      {children}
    </div>
  )
}

