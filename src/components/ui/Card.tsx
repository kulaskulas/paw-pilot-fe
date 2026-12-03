import type { HTMLAttributes, ReactNode } from 'react'

export type CardPadding = 'none' | 'sm' | 'md' | 'lg'
export type CardTone = 'default' | 'amber'

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  padding?: CardPadding
  tone?: CardTone
  children: ReactNode
}

const PADDING_CLASSES: Record<CardPadding, string> = {
  none: '',
  sm: 'p-4',
  md: 'p-5',
  lg: 'p-6 sm:p-8',
}

const TONE_CLASSES: Record<CardTone, string> = {
  default: 'border-slate-200',
  amber: 'border-amber-200/80',
}

export function Card({
  padding = 'md',
  tone = 'default',
  className = '',
  children,
  ...props
}: CardProps) {
  return (
    <div
      className={`rounded-2xl border bg-white shadow-xs ${TONE_CLASSES[tone]} ${PADDING_CLASSES[padding]} ${className}`.trim()}
      {...props}
    >
      {children}
    </div>
  )
}

