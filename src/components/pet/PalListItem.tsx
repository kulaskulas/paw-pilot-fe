import { Link } from 'react-router'
import type { SearchablePal } from '../../types/pet'
import { Avatar } from '../ui'
import { AddPalButton } from './AddPalButton'

interface PalListItemProps {
  pal: SearchablePal
  onAddPal: (palId: number) => void
  onSelectPalLink?: () => void
  isLoading?: boolean
  isDismissing?: boolean
  avatarSize?: 'sm' | 'md'
}

export function PalListItem({
  pal,
  onAddPal,
  onSelectPalLink,
  isLoading = false,
  isDismissing = false,
  avatarSize = 'sm',
}: PalListItemProps) {
  return (
    <li
      className={`flex items-center justify-between gap-2.5 overflow-hidden transition-all duration-300 ease-out ${
        isDismissing
          ? 'pointer-events-none max-h-0 translate-x-4 opacity-0'
          : 'max-h-20 translate-x-0 opacity-100'
      }`}
    >
      <Link
        to={`/pals/${pal.id}`}
        onClick={onSelectPalLink}
        className="group flex min-w-0 flex-1 items-center gap-2.5 rounded-lg py-0.5 transition hover:opacity-90"
      >
        <Avatar
          name={pal.name}
          src={pal.avatarUrl}
          size={avatarSize}
          colorClass={`${pal.avatarColor} text-white`}
        />
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-slate-900 group-hover:text-emerald-700 group-hover:underline">
            {pal.name}
          </p>
          <p className="truncate text-xs text-slate-500">
            {pal.breed ? `${pal.species} • ${pal.breed}` : pal.species}
          </p>
        </div>
      </Link>

      <AddPalButton
        size="sm"
        status={pal.status}
        isLoading={isLoading}
        onClick={() => onAddPal(pal.id)}
      />
    </li>
  )
}
