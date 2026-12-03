import type { SearchablePal } from '../../types/pet'
import { AddPalButton } from '../AddPalButton'
import { Avatar } from '../ui'

interface PalListItemProps {
  pal: SearchablePal
  onTogglePal: (palId: number) => void
  avatarSize?: 'sm' | 'md'
}

export function PalListItem({
  pal,
  onTogglePal,
  avatarSize = 'sm',
}: PalListItemProps) {
  return (
    <li className="flex items-center justify-between gap-2.5">
      <div className="flex min-w-0 items-center gap-2.5">
        <Avatar
          name={pal.name}
          size={avatarSize}
          colorClass={`${pal.avatarColor} text-white`}
        />
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-slate-900">
            {pal.name}
          </p>
          <p className="truncate text-xs text-slate-500">
            {pal.breed ? `${pal.species} • ${pal.breed}` : pal.species}
          </p>
        </div>
      </div>

      <AddPalButton
        size="sm"
        status={pal.status}
        onClick={() => onTogglePal(pal.id)}
      />
    </li>
  )
}

