import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import axios from 'axios'
import {
  ChevronDown,
  Home,
  KeyRound,
  Loader2,
  LogOut,
  PawPrint,
  Plus,
  Users,
} from 'lucide-react'
import { getPetTheme, getStoredPetTheme } from '../../config/petThemes'
import { useAuth } from '../../context/useAuth'
import { useDebouncedValue } from '../../hooks/useDebouncedValue'
import { petProfileService } from '../../services/petProfileService'
import { usePetStore } from '../../store'
import type { PetProfile, PetThemeId, SearchablePal } from '../../types/pet'
import { Avatar, SearchInput } from '../ui'
import { PalListItem } from './PalListItem'
import { PalNotificationsMenu } from './PalNotificationsMenu'

export type { SearchablePal }

interface PetProfileHeaderProps {
  title?: string
  subtitle?: string
  showSwitchPet?: boolean
  showSearch?: boolean
  themeId?: PetThemeId | null
}

export function PetProfileHeader({
  title = 'PawPilot',
  showSwitchPet = true,
  showSearch = true,
  themeId,
}: PetProfileHeaderProps) {
  const { user, logout } = useAuth()
  const activePet = usePetStore((state) => state.activePet)
  const pets = usePetStore((state) => state.pets)
  const isLoadingPets = usePetStore((state) => state.isLoadingPets)
  const fetchPets = usePetStore((state) => state.fetchPets)
  const palStatusById = usePetStore((state) => state.palStatusById)
  const pendingPalIds = usePetStore((state) => state.pendingPalIds)
  const dismissingPalIds = usePetStore((state) => state.dismissingPalIds)
  const addPal = usePetStore((state) => state.addPal)
  const confirmPal = usePetStore((state) => state.confirmPal)

  useEffect(() => {
    if (!user || activePet || pets.length > 0 || isLoadingPets) return
    void fetchPets().catch(() => undefined)
  }, [user, activePet, pets.length, isLoadingPets, fetchPets])

  const selectedPet = activePet ?? pets.find((pet) => pet.is_selected) ?? null
  const brandHref = selectedPet ? `/pets/${selectedPet.id}` : '/pets'
  const theme = getPetTheme(
    themeId ?? selectedPet?.theme ?? getStoredPetTheme(),
  )

  const navigate = useNavigate()
  const menuRef = useRef<HTMLDivElement>(null)
  const searchRef = useRef<HTMLDivElement>(null)

  const [isLoggingOut, setIsLoggingOut] = useState(false)
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [isSearchOpen, setIsSearchOpen] = useState(false)
  const [searchState, setSearchState] = useState<{
    query: string
    results: PetProfile[]
  }>({ query: '', results: [] })

  const trimmedQuery = searchQuery.trim()
  const debouncedQuery = useDebouncedValue(trimmedQuery, 300)

  useEffect(() => {
    if (!debouncedQuery) return

    const controller = new AbortController()

    petProfileService
      .searchPets(debouncedQuery, controller.signal)
      .then((matchedPets) => {
        if (!controller.signal.aborted) {
          setSearchState({ query: debouncedQuery, results: matchedPets })
        }
      })
      .catch((error: unknown) => {
        if (axios.isCancel(error) || controller.signal.aborted) return
        setSearchState({ query: debouncedQuery, results: [] })
      })

    return () => {
      controller.abort()
    }
  }, [debouncedQuery])

  useEffect(() => {
    if (!isSearchOpen) return

    function handleClickOutside(event: MouseEvent) {
      if (
        searchRef.current &&
        !searchRef.current.contains(event.target as Node)
      ) {
        setIsSearchOpen(false)
      }
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setIsSearchOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    document.addEventListener('keydown', handleEscape)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('keydown', handleEscape)
    }
  }, [isSearchOpen])

  useEffect(() => {
    if (!isMenuOpen) return

    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsMenuOpen(false)
      }
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setIsMenuOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    document.addEventListener('keydown', handleEscape)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('keydown', handleEscape)
    }
  }, [isMenuOpen])

  const isSearching =
    Boolean(trimmedQuery) && searchState.query !== trimmedQuery
  const searchResults: SearchablePal[] =
    trimmedQuery && searchState.query === trimmedQuery
      ? searchState.results.map((pet) => ({
          id: pet.id,
          name: pet.name,
          species: pet.species,
          breed: pet.breed ?? null,
          avatarColor: getPetTheme(pet.theme).avatarBg,
          avatarUrl: pet.profile_picture_url ?? null,
          status: palStatusById[pet.id] ?? pet.pal_status ?? 'none',
        }))
      : []

  async function handleLogout() {
    setIsLoggingOut(true)
    try {
      await logout()
      navigate('/login', { replace: true })
    } finally {
      setIsLoggingOut(false)
      setIsMenuOpen(false)
    }
  }

  return (
    <header
      className={`sticky top-0 z-20 border-b bg-white/90 backdrop-blur-md transition-colors ${theme.headerBorder}`}
    >
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-x-3 gap-y-2.5 px-4 py-3 md:flex-nowrap md:gap-4">
        {/* Left: Compact Brand */}
        <Link to={brandHref} className="flex min-w-0 items-center gap-2.5">
          <div
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-white shadow-xs transition-colors ${theme.brandBg}`}
          >
            <PawPrint className="h-5 w-5" />
          </div>
          <span className="truncate text-base font-bold text-slate-900 sm:text-lg">
            {title}
          </span>
        </Link>

        {/* Center: Compact Pet/Pal Search */}
        {showSearch && (
          <div
            ref={searchRef}
            onFocus={() => setIsSearchOpen(true)}
            className="relative order-3 w-full md:order-2 md:w-auto md:max-w-sm md:flex-1"
          >
            <SearchInput
              value={searchQuery}
              onChange={(nextValue) => {
                setSearchQuery(nextValue)
                setIsSearchOpen(true)
              }}
              placeholder="Search pets or pals..."
              clearLabel="Clear pet search"
            />

            {isSearchOpen && trimmedQuery && (
              <div className="absolute right-0 left-0 z-30 mt-2 rounded-2xl border border-slate-200 bg-white p-3 shadow-lg">
                {isSearching ? (
                  <div className="flex items-center justify-center gap-2 py-3 text-xs text-slate-500">
                    <Loader2 className="h-3.5 w-3.5 animate-spin text-emerald-600" />
                    <span>Searching pets...</span>
                  </div>
                ) : searchResults.length === 0 ? (
                  <p className="py-2 text-center text-xs text-slate-400">
                    No pets found for &ldquo;{searchQuery}&rdquo;
                  </p>
                ) : (
                  <ul className="max-h-72 space-y-2.5 overflow-y-auto">
                    {searchResults.map((pal) => (
                      <PalListItem
                        key={pal.id}
                        pal={pal}
                        isLoading={Boolean(pendingPalIds[pal.id])}
                        isDismissing={Boolean(dismissingPalIds[pal.id])}
                        onAddPal={(palId) =>
                          void (pal.status === 'incoming'
                            ? confirmPal(palId)
                            : addPal(palId))
                        }
                        onSelectPalLink={() => {
                          setSearchQuery('')
                          setIsSearchOpen(false)
                        }}
                        avatarSize="sm"
                      />
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>
        )}

        {/* Right: Profile, Notifications, Primary Action & Account Dropdown */}
        <div className="order-2 flex shrink-0 items-center gap-2 md:order-3">
          {selectedPet && (
            <Link
              to={`/pets/${selectedPet.id}/profile`}
              aria-label={`View ${selectedPet.name}'s profile`}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
            >
              <Avatar
                name={selectedPet.name}
                src={selectedPet.profile_picture_url}
                size="xs"
                colorClass={`${theme.avatarBg} text-white`}
              />
              <span className="hidden max-w-24 truncate sm:inline">
                {selectedPet.name}
              </span>
            </Link>
          )}

          <PalNotificationsMenu />

          <Link
            to="/pet-profile/create"
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-white transition ${theme.brandBg} ${theme.brandHoverBg}`}
          >
            <Plus className="h-4 w-4" />
            <span className="hidden sm:inline">Add pet</span>
          </Link>

          <div ref={menuRef} className="relative">
            <button
              type="button"
              onClick={() => setIsMenuOpen((prev) => !prev)}
              aria-expanded={isMenuOpen}
              aria-haspopup="menu"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
            >
              <Avatar
                name={user?.name ?? 'User'}
                size="xs"
                colorClass="bg-emerald-100 text-emerald-700"
              />
              <ChevronDown
                className={`h-4 w-4 text-slate-400 transition-transform ${
                  isMenuOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {isMenuOpen && (
              <div
                role="menu"
                className="absolute right-0 z-30 mt-2 w-56 max-w-[calc(100vw-2rem)] overflow-hidden rounded-xl border border-slate-200 bg-white py-1.5 shadow-lg"
              >
                {user && (
                  <div className="border-b border-slate-100 px-3.5 py-2.5">
                    <p className="truncate text-sm font-semibold text-slate-900">
                      {user.name}
                    </p>
                    <p className="truncate text-xs text-slate-500">
                      {user.email}
                    </p>
                  </div>
                )}

                <div className="py-1">
                  {showSwitchPet && (
                    <Link
                      to="/pets"
                      role="menuitem"
                      onClick={() => setIsMenuOpen(false)}
                      className="flex items-center gap-2.5 px-3.5 py-2 text-sm text-slate-700 transition hover:bg-slate-50"
                    >
                      <Users className="h-4 w-4 text-emerald-600" />
                      Switch pet
                    </Link>
                  )}

                  <Link
                    to="/"
                    role="menuitem"
                    onClick={() => setIsMenuOpen(false)}
                    className="flex items-center gap-2.5 px-3.5 py-2 text-sm text-slate-700 transition hover:bg-slate-50"
                  >
                    <Home className="h-4 w-4 text-slate-400" />
                    Home
                  </Link>

                  <Link
                    to="/change-password"
                    role="menuitem"
                    onClick={() => setIsMenuOpen(false)}
                    className="flex items-center gap-2.5 px-3.5 py-2 text-sm text-slate-700 transition hover:bg-slate-50"
                  >
                    <KeyRound className="h-4 w-4 text-slate-400" />
                    Change password
                  </Link>
                </div>

                <div className="border-t border-slate-100 pt-1">
                  <button
                    type="button"
                    role="menuitem"
                    onClick={handleLogout}
                    disabled={isLoggingOut}
                    className="flex w-full items-center gap-2.5 px-3.5 py-2 text-left text-sm text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <LogOut className="h-4 w-4" />
                    {isLoggingOut ? 'Signing out...' : 'Sign out'}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  )
}
