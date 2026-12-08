export type AvatarSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl'
export type AvatarShape = 'circle' | 'rounded'

interface AvatarProps {
  name: string
  src?: string | null
  size?: AvatarSize
  shape?: AvatarShape
  colorClass?: string
  className?: string
}

const SIZE_CLASSES: Record<AvatarSize, string> = {
  xs: 'h-6 w-6 text-xs',
  sm: 'h-8 w-8 text-xs',
  md: 'h-10 w-10 text-sm',
  lg: 'h-16 w-16 text-2xl',
  xl: 'h-24 w-24 text-3xl',
}

const SHAPE_CLASSES: Record<AvatarShape, string> = {
  circle: 'rounded-full',
  rounded: 'rounded-2xl',
}

export function Avatar({
  name,
  src,
  size = 'md',
  shape = 'circle',
  colorClass = 'bg-emerald-600 text-white',
  className = '',
}: AvatarProps) {
  const initial = (name.trim().charAt(0) || '?').toUpperCase()

  return (
    <div
      className={`flex shrink-0 items-center justify-center overflow-hidden font-bold ${SIZE_CLASSES[size]} ${SHAPE_CLASSES[shape]} ${colorClass} ${className}`.trim()}
      aria-hidden={!src}
    >
      {src ? (
        <img src={src} alt={name} className="h-full w-full object-cover" />
      ) : (
        initial
      )}
    </div>
  )
}
