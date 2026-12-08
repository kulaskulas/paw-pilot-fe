import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { MoreHorizontal } from 'lucide-react'
import { AddPalButton, PetProfileHeader } from '../../components/pet'
import { Avatar } from '../../components/ui'
import { getPetTheme } from '../../config/petThemes'
import { palService } from '../../services/palService'
import { usePetStore } from '../../store'
import type { PalRecord, PetProfile } from '../../types/pet'

type PalTab = 'accepted' | 'received' | 'sent'

interface PalListItemEntry {
  recordId: number
  pet: PetProfile
  tab: PalTab
}

export function PalListsPage() {
  const activePet = usePetStore((state) => state.activePet)
  const pendingPalIds = usePetStore((state) => state.pendingPalIds)
  const confirmPal = usePetStore((state) => state.confirmPal)

  const [entries, setEntries] = useState<PalListItemEntry[]>([])
  const [activeTab, setActiveTab] = useState<PalTab>('accepted')
  const [searchQuery, setSearchQuery] = useState('')
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    let isMounted = true

    palService
      .getMyPals()
      .then((res) => {
        if (!isMounted) return

        const selectedPetId = res.selected_pet_id
        if (selectedPetId === null) {
          setEntries([])
          return
        }

        const mapped = res.pals
          .filter(
            (record: PalRecord) =>
              record.pet_profile_id === selectedPetId ||
              record.pal_pet_profile_id === selectedPetId,
          )
          .map((record): PalListItemEntry | null => {
            const isSentByMe = record.pet_profile_id === selectedPetId
            const otherPet = isSentByMe
              ? record.pal_pet_profile
              : record.pet_profile

            if (!otherPet) return null

            let tab: PalTab
            if (record.status === 'accepted') {
              tab = 'accepted'
            } else if (isSentByMe) {
              tab = 'sent'
            } else {
              tab = 'received'
            }

            return {
              recordId: record.id,
              pet: otherPet,
              tab,
            }
          })
          .filter((item): item is PalListItemEntry => item !== null)

        setEntries(mapped)
      })
      .finally(() => {
        if (isMounted) {
          setIsLoading(false)
        }
      })

    return () => {
      isMounted = false
    }
  }, [activePet?.id])

  async function handleConfirm(petId: number) {
    await confirmPal(petId)
    setEntries((prev) =>
      prev.map((entry) =>
        entry.pet.id === petId ? { ...entry, tab: 'accepted' } : entry,
      ),
    )
  }

  const counts = {
    accepted: entries.filter((e) => e.tab === 'accepted').length,
    received: entries.filter((e) => e.tab === 'received').length,
    sent: entries.filter((e) => e.tab === 'sent').length,
  }

  const trimmedQuery = searchQuery.trim().toLowerCase()
  const visibleEntries = entries.filter((entry) => {
    if (entry.tab !== activeTab) return false
    if (!trimmedQuery) return true
    return (
      entry.pet.name.toLowerCase().includes(trimmedQuery) ||
      entry.pet.species.toLowerCase().includes(trimmedQuery) ||
      (entry.pet.breed?.toLowerCase().includes(trimmedQuery) ?? false)
    )
  })

  const tabs: { key: PalTab; label: string; count: number }[] = [
    { key: 'accepted', label: 'Pals', count: counts.accepted },
    { key: 'received', label: 'Requests', count: counts.received },
    { key: 'sent', label: 'Sent', count: counts.sent },
  ]

  const emptyMessage = trimmedQuery
    ? `No matches for "${searchQuery}".`
    : activeTab === 'accepted'
      ? 'No accepted pals yet.'
      : activeTab === 'received'
        ? 'No incoming pal requests.'
        : 'No pending sent requests.'

  const activeTheme = getPetTheme(activePet?.theme)

  return (
    <div className={`min-h-screen transition-colors ${activeTheme.pageBg}`}>
      <PetProfileHeader title="My Pals" />

      <main className="mx-auto max-w-2xl px-4 py-10">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex flex-col">
            <div className="flex items-center justify-between gap-2">
              <h1 className="text-xl font-bold text-slate-900">
                {activePet ? `${activePet.name}'s Pals` : 'My Pals'}
              </h1>
              <span
                className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${activeTheme.badgeClass}`}
              >
                {counts.accepted} {counts.accepted === 1 ? 'Pal' : 'Pals'}
              </span>
            </div>

            {/* Filter Tabs */}
            <div
              role="tablist"
              className="mt-4 flex gap-1.5 rounded-xl bg-slate-100 p-1"
            >
              {tabs.map((tab) => {
                const isActive = activeTab === tab.key
                return (
                  <button
                    key={tab.key}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveTab(tab.key)}
                    className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition sm:text-sm ${
                      isActive
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <span>{tab.label}</span>
                    <span
                      className={`rounded-full px-1.5 py-0.5 text-[11px] ${
                        isActive
                          ? tab.key === 'received' && tab.count > 0
                            ? 'bg-amber-100 text-amber-700'
                            : 'bg-emerald-100 text-emerald-700'
                          : 'bg-slate-200/80 text-slate-600'
                      }`}
                    >
                      {tab.count}
                    </span>
                  </button>
                )
              })}
            </div>

            <div className="mt-4 flex w-full items-center gap-2">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by name, species, or breed..."
                className="w-full rounded-full border border-slate-300 bg-slate-100 px-4 py-2 text-sm text-slate-900 placeholder:text-slate-500 focus:border-emerald-400 focus:bg-white focus:ring-2 focus:ring-emerald-400/20 focus:outline-none"
              />
            </div>

            {isLoading ? (
              <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                {[1, 2, 3, 4].map((item) => (
                  <div
                    key={item}
                    className="h-14 animate-pulse rounded-xl bg-slate-100"
                  />
                ))}
              </div>
            ) : visibleEntries.length === 0 ? (
              <p className="mt-8 py-6 text-center text-sm text-slate-400">
                {emptyMessage}
              </p>
            ) : (
              <ul className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                {visibleEntries.map((entry) => {
                  const palTheme = getPetTheme(entry.pet.theme)
                  return (
                    <li
                      key={entry.recordId}
                      className="flex items-center justify-between gap-2.5 rounded-xl border border-slate-100 p-2.5 transition hover:border-emerald-200 hover:bg-slate-50/60"
                    >
                      <Link
                        to={`/pals/${entry.pet.id}`}
                        className="group flex min-w-0 flex-1 items-center gap-2.5 rounded-lg py-0.5 transition hover:opacity-90"
                      >
                        <Avatar
                          name={entry.pet.name}
                          src={entry.pet.profile_picture_url}
                          size="md"
                          colorClass={`${palTheme.avatarBg} text-white`}
                        />

                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-slate-900 group-hover:text-emerald-700 group-hover:underline">
                            {entry.pet.name}
                          </p>

                          <p className="truncate text-xs text-slate-500">
                            {entry.pet.breed
                              ? `${entry.pet.species} • ${entry.pet.breed}`
                              : entry.pet.species}
                          </p>
                        </div>
                      </Link>

                      {entry.tab === 'received' ? (
                        <AddPalButton
                          size="sm"
                          status="incoming"
                          isLoading={Boolean(pendingPalIds[entry.pet.id])}
                          onClick={() => void handleConfirm(entry.pet.id)}
                        />
                      ) : entry.tab === 'sent' ? (
                        <AddPalButton
                          size="sm"
                          status="requested"
                          onClick={() => undefined}
                        />
                      ) : (
                        <Link
                          to={`/pals/${entry.pet.id}`}
                          aria-label={`View ${entry.pet.name}'s profile`}
                          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                        >
                          <MoreHorizontal className="h-4 w-4" />
                        </Link>
                      )}
                    </li>
                  )
                })}
              </ul>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}
