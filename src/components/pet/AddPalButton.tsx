import { Check, Clock, Loader2, UserCheck, UserPlus } from 'lucide-react'
import type { PalStatus } from '../../types/pet'

export type { PalStatus }

interface AddPalButtonProps {
  status: PalStatus
  onClick: () => void
  size?: 'sm' | 'md'
  isLoading?: boolean
}

export function AddPalButton({
  status,
  onClick,
  size = 'md',
  isLoading = false,
}: AddPalButtonProps) {
  const sizeClasses =
    size === 'sm' ? 'px-2.5 py-1.5 text-xs gap-1' : 'px-4 py-2 text-sm gap-1.5'
  const iconSize = size === 'sm' ? 'h-3.5 w-3.5' : 'h-4 w-4'

  if (status === 'connected') {
    return (
      <button
        type="button"
        disabled
        className={`inline-flex items-center justify-center rounded-lg border border-emerald-200 bg-emerald-50 font-semibold text-emerald-700 ${sizeClasses}`}
      >
        <Check className={iconSize} />
        Pals
      </button>
    )
  }

  if (status === 'requested') {
    return (
      <button
        type="button"
        disabled
        className={`inline-flex items-center justify-center rounded-lg border border-amber-200 bg-amber-50 font-semibold text-amber-700 ${sizeClasses}`}
      >
        <Clock className={iconSize} />
        Requested
      </button>
    )
  }

  if (status === 'incoming') {
    return (
      <button
        type="button"
        onClick={onClick}
        disabled={isLoading}
        className={`inline-flex items-center justify-center rounded-lg bg-emerald-600 font-semibold text-white shadow-xs transition hover:bg-emerald-700 active:bg-emerald-800 disabled:cursor-wait cursor-pointer ${sizeClasses}`}
      >
        {isLoading ? (
          <Loader2 className={`${iconSize} animate-spin`} />
        ) : (
          <UserCheck className={iconSize} />
        )}
        {isLoading ? 'Confirming...' : 'Confirm'}
      </button>
    )
  }

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={isLoading}
      className={`inline-flex items-center justify-center rounded-lg bg-amber-500 font-semibold text-white shadow-xs transition hover:bg-amber-600 active:bg-amber-700 disabled:cursor-wait disabled:opacity-70 cursor-pointer ${sizeClasses}`}
    >
      {isLoading ? (
        <Loader2 className={`${iconSize} animate-spin`} />
      ) : (
        <UserPlus className={iconSize} />
      )}
      {isLoading ? 'Sending...' : 'Add Pal'}
    </button>
  )
}
