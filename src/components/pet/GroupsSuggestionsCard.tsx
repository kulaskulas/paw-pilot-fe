import { useState } from 'react'
import { Check, Plus, Users } from 'lucide-react'
import { getPetTheme } from '../../config/petThemes'
import type { PetThemeId } from '../../types/pet'
import { Card } from '../ui'

interface SuggestedGroup {
  id: string
  name: string
  members: string
  topic: string
  accentClass: string
}

const DOG_GROUPS: SuggestedGroup[] = [
  {
    id: 'group-weekend-trails',
    name: 'Weekend Dog Park & Trails',
    members: '2.4k members',
    topic: 'Meetups',
    accentClass: 'bg-emerald-100 text-emerald-700',
  },
  {
    id: 'group-positive-training',
    name: 'Positive Puppy Training Tips',
    members: '5.1k members',
    topic: 'Training',
    accentClass: 'bg-sky-100 text-sky-700',
  },
  {
    id: 'group-homemade-treats',
    name: 'Healthy Homemade Dog Treats',
    members: '1.8k members',
    topic: 'Nutrition',
    accentClass: 'bg-amber-100 text-amber-700',
  },
]

const CAT_GROUPS: SuggestedGroup[] = [
  {
    id: 'group-indoor-enrichment',
    name: 'Indoor Cat Enrichment Ideas',
    members: '3.6k members',
    topic: 'Playtime',
    accentClass: 'bg-violet-100 text-violet-700',
  },
  {
    id: 'group-cat-parents',
    name: 'Cat Parents & Whisker Club',
    members: '4.9k members',
    topic: 'Community',
    accentClass: 'bg-rose-100 text-rose-700',
  },
  {
    id: 'group-feline-wellness',
    name: 'Feline Care & Nutrition',
    members: '2.1k members',
    topic: 'Wellness',
    accentClass: 'bg-emerald-100 text-emerald-700',
  },
]

const GENERAL_GROUPS: SuggestedGroup[] = [
  {
    id: 'group-pet-photographers',
    name: 'Daily Pet Photography Club',
    members: '6.2k members',
    topic: 'Photos',
    accentClass: 'bg-amber-100 text-amber-700',
  },
  {
    id: 'group-pet-wellness',
    name: 'Pet Health & First-Aid Tips',
    members: '3.3k members',
    topic: 'Wellness',
    accentClass: 'bg-emerald-100 text-emerald-700',
  },
  {
    id: 'group-local-playdates',
    name: 'Local Pet Playdates',
    members: '1.9k members',
    topic: 'Meetups',
    accentClass: 'bg-sky-100 text-sky-700',
  },
]

function getGroupsForSpecies(species: string): SuggestedGroup[] {
  const normalized = species.trim().toLowerCase()
  if (normalized.includes('dog') || normalized.includes('pup')) {
    return DOG_GROUPS
  }
  if (normalized.includes('cat') || normalized.includes('kit')) {
    return CAT_GROUPS
  }
  return GENERAL_GROUPS
}

interface GroupsSuggestionsCardProps {
  petSpecies: string
  petTheme?: PetThemeId | null
}

export function GroupsSuggestionsCard({
  petSpecies,
  petTheme,
}: GroupsSuggestionsCardProps) {
  const [joinedIds, setJoinedIds] = useState<Record<string, boolean>>({})
  const theme = getPetTheme(petTheme)
  const groups = getGroupsForSpecies(petSpecies)

  function toggleJoin(groupId: string) {
    setJoinedIds((prev) => ({
      ...prev,
      [groupId]: !prev[groupId],
    }))
  }

  return (
    <Card>
      <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            Suggested Groups
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Communities for {petSpecies.toLowerCase()} lovers
          </p>
        </div>
        <span
          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ${theme.badgeClass}`}
        >
          <Users className="h-3 w-3" />
          Groups
        </span>
      </div>

      <ul className="mt-4 space-y-3">
        {groups.map((group) => {
          const isJoined = Boolean(joinedIds[group.id])
          return (
            <li
              key={group.id}
              className="flex items-center justify-between gap-2.5 rounded-xl border border-slate-100 p-2.5 transition hover:border-slate-200 hover:bg-slate-50/70"
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <div
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${group.accentClass}`}
                >
                  <Users className="h-4 w-4" />
                </div>

                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-slate-900">
                    {group.name}
                  </p>
                  <p className="truncate text-xs text-slate-500">
                    {group.topic} &bull; {group.members}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => toggleJoin(group.id)}
                aria-pressed={isJoined}
                className={`inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
                  isJoined
                    ? 'border border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                    : `${theme.brandBg} ${theme.brandHoverBg} text-white`
                }`}
              >
                {isJoined ? (
                  <>
                    <Check className="h-3.5 w-3.5" />
                    Joined
                  </>
                ) : (
                  <>
                    <Plus className="h-3.5 w-3.5" />
                    Join
                  </>
                )}
              </button>
            </li>
          )
        })}
      </ul>
    </Card>
  )
}

