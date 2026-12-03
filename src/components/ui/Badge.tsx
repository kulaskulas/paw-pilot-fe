import type { ReactNode } from 'react'

export type BadgeVariant =
  | 'emerald'
  | 'solid-emerald'
  | 'amber'
  | 'slate'
  | 'indigo'

interface BadgeProps {
  variant?: BadgeVariant
  className?: string
  children: ReactNode
}

const VARIANT_CLASSES: Record<BadgeVariant, string> = {
  emerald: 'bg-emerald-50 text-emerald-700',
  'solid-emerald': 'bg-emerald-600 text-white',
  amber: 'bg-amber-50 text-amber-700',
  slate: 'bg-slate-100 text-slate-700',
  indigo: 'bg-indigo-50 text-indigo-700',
}

export function Badge({
  variant = 'slate',
  className = '',
  children,
}: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ${VARIANT_CLASSES[variant]} ${className}`.trim()}
    >
      {children}
    </span>
  )
}

