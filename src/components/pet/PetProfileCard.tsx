import { Calendar, ChevronRight, PawPrint } from 'lucide-react'
import { getPetTheme } from '../../config/petThemes'
import type { PetProfile } from '../../types/pet'
import { Avatar } from '../ui'

interface PetProfileCardProps {
  pet: PetProfile
  isSelecting: boolean
  disabled: boolean
  onSelect: (pet: PetProfile) => void
}

export function PetProfileCard({
  pet,
  isSelecting,
  disabled,
  onSelect,
}: PetProfileCardProps) {
  const handle = pet.name.toLowerCase().replace(/[^a-z0-9]+/g, '')
  const theme = getPetTheme(pet.theme)

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={() => onSelect(pet)}
      className={`group flex flex-col justify-between overflow-hidden rounded-2xl border bg-white text-left shadow-xs transition hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md focus:ring-2 focus:outline-none disabled:cursor-wait disabled:opacity-70 ${theme.ringClass} ${
        pet.is_selected
          ? `border-transparent ring-2 ${theme.ringClass}`
          : 'border-slate-200'
      }`}
    >
      <div className="w-full">
        {pet.cover_photo_url ? (
          <div className="h-20 w-full overflow-hidden bg-slate-200">
            <img
              src={pet.cover_photo_url}
              alt={`${pet.name}'s cover`}
              className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
            />
          </div>
        ) : (
          <div className={`h-20 w-full bg-gradient-to-r ${theme.bannerGradient}`} />
        )}

        <div className="px-6 pb-5">
          <div className="relative z-10 -mt-8 flex items-end justify-between gap-3">
            <Avatar
              name={pet.name}
              src={pet.profile_picture_url}
              size="lg"
              shape="rounded"
              colorClass={`border-4 border-white ${theme.avatarBg} text-white shadow-sm`}
            />
            <div className="flex flex-col items-end gap-1.5 pt-2">
              <span
                className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ${theme.badgeClass}`}
              >
                {pet.species}
              </span>
              {pet.is_selected && (
                <span
                  className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold text-white ${theme.brandBg}`}
                >
                  Active
                </span>
              )}
            </div>
          </div>

          <h2 className="mt-3 text-xl font-bold text-slate-900">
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
      </div>

      <div className="flex w-full items-center justify-between border-t border-slate-100 px-6 py-3 text-sm font-medium text-slate-700 transition group-hover:bg-slate-50">
        <span className="inline-flex items-center gap-1.5">
          <PawPrint className="h-4 w-4" />
          {isSelecting ? 'Opening dashboard...' : 'Open dashboard'}
        </span>
        <ChevronRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
      </div>
    </button>
  )
}

