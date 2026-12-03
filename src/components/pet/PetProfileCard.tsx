import { Calendar, ChevronRight, PawPrint } from 'lucide-react'
import type { PetProfile } from '../../types/pet'
import { Avatar, Badge } from '../ui'

interface PetProfileCardProps {
  pet: PetProfile
  gradientClass: string
  isSelecting: boolean
  disabled: boolean
  onSelect: (pet: PetProfile) => void
}

export function PetProfileCard({
  pet,
  gradientClass,
  isSelecting,
  disabled,
  onSelect,
}: PetProfileCardProps) {
  const handle = pet.name.toLowerCase().replace(/[^a-z0-9]+/g, '')

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={() => onSelect(pet)}
      className={`group flex flex-col justify-between rounded-2xl border bg-white p-6 text-left shadow-xs transition hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-md focus:ring-2 focus:ring-emerald-500/30 focus:outline-none disabled:cursor-wait disabled:opacity-70 ${
        pet.is_selected
          ? 'border-emerald-400 ring-1 ring-emerald-200'
          : 'border-slate-200'
      }`}
    >
      <div>
        <div className="flex items-start justify-between gap-3">
          <Avatar
            name={pet.name}
            size="lg"
            shape="rounded"
            colorClass={`bg-gradient-to-br ${gradientClass} text-white shadow-sm`}
          />
          <div className="flex flex-col items-end gap-1.5">
            <Badge variant="emerald" className="py-1">
              {pet.species}
            </Badge>
            {pet.is_selected && (
              <Badge variant="solid-emerald" className="text-[11px]">
                Active
              </Badge>
            )}
          </div>
        </div>

        <h2 className="mt-4 text-xl font-bold text-slate-900 group-hover:text-emerald-700">
          {pet.name}
        </h2>
        <p className="text-xs text-slate-400">@{handle || `pet${pet.id}`}</p>

        <div className="mt-3 flex flex-wrap gap-1.5 text-xs text-slate-600">
          {pet.breed && (
            <span className="rounded-md bg-slate-100 px-2 py-0.5">
              {pet.breed}
            </span>
          )}
          <span className="rounded-md bg-slate-100 px-2 py-0.5">
            {pet.gender}
          </span>
          {pet.date_of_birth && (
            <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-0.5">
              <Calendar className="h-3 w-3" />
              {pet.date_of_birth}
            </span>
          )}
        </div>
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3 text-sm font-medium text-emerald-600">
        <span className="inline-flex items-center gap-1.5">
          <PawPrint className="h-4 w-4" />
          {isSelecting ? 'Opening dashboard...' : 'Open dashboard'}
        </span>
        <ChevronRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
      </div>
    </button>
  )
}

