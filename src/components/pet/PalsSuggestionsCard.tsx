import type { SearchablePal } from '../../types/pet'
import { Badge, Card } from '../ui'
import { PalListItem } from './PalListItem'

interface PalsSuggestionsCardProps {
  petName: string
  petSpecies: string
  pals: SearchablePal[]
  connectedCount: number
  isLoading?: boolean
  pendingPalIds?: Record<number, boolean>
  dismissingPalIds?: Record<number, boolean>
  onAddPal: (palId: number) => void
}

export function PalsSuggestionsCard({
  petName,
  petSpecies,
  pals,
  connectedCount,
  isLoading = false,
  pendingPalIds = {},
  dismissingPalIds = {},
  onAddPal,
}: PalsSuggestionsCardProps) {
  return (
    <Card id="find-pals" tone="amber">
      <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            Pals Suggestions
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Connect {petName} with other {petSpecies.toLowerCase()}s
          </p>
        </div>
        <Badge variant="amber">{connectedCount} Pals</Badge>
      </div>

      {isLoading ? (
        <div className="mt-4 space-y-3">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="h-10 animate-pulse rounded-lg bg-slate-100"
            />
          ))}
        </div>
      ) : pals.length === 0 ? (
        <p className="mt-4 py-3 text-center text-xs text-slate-400">
          No {petSpecies.toLowerCase()} pals found yet.
        </p>
      ) : (
        <ul className="mt-4 space-y-3 overflow-x-hidden">
          {pals.map((pal) => (
            <PalListItem
              key={pal.id}
              pal={pal}
              isLoading={Boolean(pendingPalIds[pal.id])}
              isDismissing={Boolean(dismissingPalIds[pal.id])}
              onAddPal={onAddPal}
              avatarSize="sm"
            />
          ))}
        </ul>
      )}
    </Card>
  )
}
