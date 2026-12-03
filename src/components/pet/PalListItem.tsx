import { Link } from 'react-router'
import type { SearchablePal } from '../../types/pet'
import { AddPalButton } from './AddPalButton'
import { Avatar } from '../ui'

interface PalListItemProps {
  pal: SearchablePal
  onTogglePal: (palId: number) => void
  onSelectPalLink?: () => void
  avatarSize?: 'sm' | 'md'
}

export function PalListItem({
  pal,
  onTogglePal,
  onSelectPalLink,
  avatarSize = 'sm',
}: PalListItemProps) {
  return (
    <li className="flex items-center justify-between gap-2.5">
      <Link
        to={`/pals/${pal.id}`}
        onClick={onSelectPalLink}
        className="group flex min-w-0 flex-1 items-center gap-2.5 rounded-lg py-0.5 transition hover:opacity-90"
      >
        <Avatar
          name={pal.name}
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
        onClick={() => onTogglePal(pal.id)}
      />
    </li>
  )
}
