import { useState, type ReactNode } from 'react'
import { Pencil, UserPlus } from 'lucide-react'
import { Link } from 'react-router'
import { getPetTheme } from '../../config/petThemes'
import type { PetProfile } from '../../types/pet'
import { Avatar, Badge, Card, MediaLightbox } from '../ui'

interface PetHeroCardProps {
  pet: PetProfile
  handle: string
  ageLabel: string | null
  postsCount: number
  palsCount: number
  pawsCount: number
  isOwnPet?: boolean
  showAddPalAction?: boolean
  actionSlot?: ReactNode
}

export function PetHeroCard({
  pet,
  handle,
  ageLabel,
  postsCount,
  palsCount,
  pawsCount,
  isOwnPet = false,
  showAddPalAction = false,
  actionSlot,
}: PetHeroCardProps) {
  const [lightboxImage, setLightboxImage] = useState<{
    id: string
    url: string
    name: string
  } | null>(null)
  const theme = getPetTheme(pet.theme)

  return (
    <Card padding="none" className="overflow-hidden">
      {pet.cover_photo_url ? (
        <button
          type="button"
          onClick={() =>
            setLightboxImage({
              id: `pet-cover-${pet.id}`,
              url: pet.cover_photo_url!,
              name: `${pet.name}'s cover photo`,
            })
          }
          aria-label={`Preview ${pet.name}'s cover photo`}
          className="group relative block h-40 w-full cursor-zoom-in overflow-hidden bg-slate-200 focus:ring-2 focus:ring-emerald-500/40 focus:outline-none sm:h-48"
        >
          <img
            src={pet.cover_photo_url}
            alt={`${pet.name}'s cover`}
            className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.02]"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-transparent" />
        </button>
      ) : (
        <div
          className={`h-36 bg-gradient-to-r sm:h-44 ${theme.bannerGradient}`}
        />
      )}
      <div className="px-6 pb-6">
        <div className="relative z-10 -mt-12 flex flex-wrap items-end justify-between gap-4">
          <div className="flex items-end gap-4">
            {pet.profile_picture_url ? (
              <button
                type="button"
                onClick={() =>
                  setLightboxImage({
                    id: `pet-avatar-${pet.id}`,
                    url: pet.profile_picture_url!,
                    name: `${pet.name}'s profile picture`,
                  })
                }
                aria-label={`Preview ${pet.name}'s profile picture`}
                className="group cursor-zoom-in rounded-2xl focus:ring-2 focus:ring-emerald-500/40 focus:outline-none"
              >
                <Avatar
                  name={pet.name}
                  src={pet.profile_picture_url}
                  size="xl"
                  shape="rounded"
                  colorClass={`border-4 border-white ${theme.avatarBg} text-white shadow-md transition duration-200 group-hover:scale-[1.03]`}
                />
              </button>
            ) : (
              <Avatar
                name={pet.name}
                src={pet.profile_picture_url}
                size="xl"
                shape="rounded"
                colorClass={`border-4 border-white ${theme.avatarBg} text-white shadow-md`}
              />
            )}
            <div className="pt-2">
              <h1 className="text-2xl font-bold text-slate-900">{pet.name}</h1>
              <p className="text-sm text-slate-500">@{handle}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-center">
            <div className="cursor-pointer">
              <p className="text-lg font-bold text-slate-900">{postsCount}</p>
              <p className="text-xs text-slate-500">Posts</p>
            </div>
            <div>
              {isOwnPet ? (
                <Link
                  to="/pals/lists"
                  className="block rounded-lg px-2 py-1 transition hover:bg-emerald-50"
                >
                  <p className="text-lg font-bold text-slate-900">
                    {palsCount}
                  </p>
                  <p className="text-xs text-slate-500">Pals</p>
                </Link>
              ) : (
                <div>
                  <p className="text-lg font-bold text-slate-900">
                    {palsCount}
                  </p>
                  <p className="text-xs text-slate-500">Pals</p>
                </div>
              )}
            </div>
            <div>
              <p className="text-lg font-bold text-slate-900">{pawsCount}</p>
              <p className="text-xs text-slate-500">Paws</p>
            </div>
            {actionSlot ??
              (isOwnPet ? (
                <Link
                  to={`/pets/${pet.id}/edit`}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 shadow-xs transition hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-700"
                >
                  <Pencil className="h-4 w-4" />
                  Edit profile
                </Link>
              ) : (
                showAddPalAction && (
                  <a
                    href="#find-pals"
                    className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 px-4 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-amber-600 active:bg-amber-700"
                  >
                    <UserPlus className="h-4 w-4" />
                    Add Pal
                  </a>
                )
              ))}
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          <span
            className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-medium ${theme.badgeClass}`}
          >
            {pet.species}
          </span>
          {pet.breed && (
            <Badge variant="slate" className="px-3 py-1">
              {pet.breed}
            </Badge>
          )}
          <Badge variant="slate" className="px-3 py-1">
            {pet.gender}
          </Badge>
          {ageLabel && (
            <Badge variant="amber" className="px-3 py-1">
              {ageLabel}
            </Badge>
          )}
        </div>
      </div>

      {lightboxImage && (
        <MediaLightbox
          media={[
            {
              id: lightboxImage.id,
              url: lightboxImage.url,
              type: 'image',
              name: lightboxImage.name,
            },
          ]}
          currentIndex={0}
          onClose={() => setLightboxImage(null)}
          onChangeIndex={() => undefined}
        />
      )}
    </Card>
  )
}
