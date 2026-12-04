import type { ReactNode } from 'react'
import { UserPlus } from 'lucide-react'
import type { PetProfile } from '../../types/pet'
import { Avatar, Badge, Card } from '../ui'
import { Link } from 'react-router'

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
  return (
    <Card padding="none" className="overflow-hidden">
      <div className="h-36 bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500" />
      <div className="px-6 pb-6">
        <div className="-mt-12 flex flex-wrap items-end justify-between gap-4">
          <div className="flex items-end gap-4">
            <Avatar
              name={pet.name}
              size="xl"
              shape="rounded"
              colorClass="border-4 border-white bg-emerald-600 text-white shadow-md"
            />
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
              (showAddPalAction && (
                <a
                  href="#find-pals"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 px-4 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-amber-600 active:bg-amber-700"
                >
                  <UserPlus className="h-4 w-4" />
                  Add Pal
                </a>
              ))}
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          <Badge variant="emerald" className="px-3 py-1">
            {pet.species}
          </Badge>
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
    </Card>
  )
}
