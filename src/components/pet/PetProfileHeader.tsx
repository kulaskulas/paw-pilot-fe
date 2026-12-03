import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import {
  ChevronDown,
  Home,
  KeyRound,
  LogOut,
  PawPrint,
  Plus,
  Users,
} from 'lucide-react'
import { useAuth } from '../../context/useAuth'
import { petProfileService } from '../../services/petProfileService'
import type { PalStatus, SearchablePal } from '../../types/pet'
import { Avatar, SearchInput } from '../ui'
import { PalListItem } from './PalListItem'

export type { SearchablePal }

const FALLBACK_AVATAR_COLORS = [
  'bg-amber-500',
  'bg-orange-500',
  'bg-sky-500',
  'bg-violet-500',
  'bg-rose-500',
  'bg-teal-500',
]

interface PetProfileHeaderProps {
  title?: string
  subtitle?: string
  showSwitchPet?: boolean
  showSearch?: boolean
  searchablePals?: SearchablePal[]
  onTogglePal?: (palId: number) => void
}

export function PetProfileHeader({
  title = 'PawPilot',
  showSwitchPet = true,
  showSearch = true,
  searchablePals,
  onTogglePal,
}: PetProfileHeaderProps) {
  const { user, profileIncomplete, logout } = useAuth()
  const navigate = useNavigate()
  const menuRef = useRef<HTMLDivElement>(null)

  const [isLoggingOut, setIsLoggingOut] = useState(false)
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [internalPals, setInternalPals] = useState<SearchablePal[]>([])

  const isControlledSearch = Boolean(searchablePals && onTogglePal)

  useEffect(() => {
    if (!showSearch || isControlledSearch || profileIncomplete) {
      return
    }

    let isMounted = true

    petProfileService
      .getPalSuggestions()
      .then((fetchedPals) => {
        if (!isMounted) return
        setInternalPals(
          fetchedPals.map((pal, index) => ({
            id: pal.id,
            name: pal.name,
            species: pal.species,
            breed: pal.breed,
            avatarColor:
              FALLBACK_AVATAR_COLORS[index % FALLBACK_AVATAR_COLORS.length],
            status: 'none',
          })),
        )
      })
      .catch(() => {
        // Keep header search resilient even if suggestions fail to load.
      })

    return () => {
      isMounted = false
    }
  }, [showSearch, isControlledSearch, profileIncomplete])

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

  function handleInternalTogglePal(palId: number) {
    setInternalPals((prev) =>
      prev.map((pal) => {
        if (pal.id !== palId) return pal
        const nextStatus: PalStatus =
          pal.status === 'none'
            ? 'requested'
            : pal.status === 'requested'
              ? 'connected'
              : 'none'
        return { ...pal, status: nextStatus }
      }),
    )
  }

  const activePals = searchablePals ?? internalPals
  const activeTogglePal = onTogglePal ?? handleInternalTogglePal

  const trimmedQuery = searchQuery.trim().toLowerCase()
  const searchResults = trimmedQuery
    ? activePals.filter(
        (pal) =>
          pal.name.toLowerCase().includes(trimmedQuery) ||
          pal.species.toLowerCase().includes(trimmedQuery) ||
          (pal.breed?.toLowerCase().includes(trimmedQuery) ?? false),
      )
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
    <header className="sticky top-0 z-20 border-b border-emerald-200/80 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3">
        {/* Left: Compact Brand */}
        <Link to="/pets" className="flex shrink-0 items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-xs">
            <PawPrint className="h-5 w-5" />
          </div>
          <span className="text-base font-bold text-slate-900 sm:text-lg">
            {title}
          </span>
        </Link>

        {/* Center: Compact Pet/Pal Search */}
        {showSearch && (
          <div className="relative flex-1 max-w-sm">
            <SearchInput
              value={searchQuery}
              onChange={setSearchQuery}
              placeholder="Search pets or pals..."
              clearLabel="Clear pet search"
            />

            {trimmedQuery && (
              <div className="absolute right-0 left-0 z-30 mt-2 rounded-2xl border border-slate-200 bg-white p-3 shadow-lg">
                {searchResults.length === 0 ? (
                  <p className="py-2 text-center text-xs text-slate-400">
                    No pets found for &ldquo;{searchQuery}&rdquo;
                  </p>
                ) : (
                  <ul className="space-y-2.5">
                    {searchResults.map((pal) => (
                      <PalListItem
                        key={pal.id}
                        pal={pal}
                        onTogglePal={activeTogglePal}
                        onSelectPalLink={() => setSearchQuery('')}
                        avatarSize="sm"
                      />
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>
        )}

        {/* Right: Primary Action + Account Dropdown */}
        <div className="flex shrink-0 items-center gap-2">
          <Link
            to="/pet-profile/create"
            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-2 text-sm font-medium text-white transition hover:bg-emerald-700"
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
                className="absolute right-0 z-30 mt-2 w-56 overflow-hidden rounded-xl border border-slate-200 bg-white py-1.5 shadow-lg"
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
