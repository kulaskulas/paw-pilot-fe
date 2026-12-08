import type { PetThemeId } from '../types/pet'

export interface PetThemeConfig {
  id: PetThemeId
  label: string
  description: string
  pageBg: string
  headerBorder: string
  brandBg: string
  brandHoverBg: string
  bannerGradient: string
  avatarBg: string
  badgeClass: string
  ringClass: string
  swatchGradient: string
}

export const PET_THEMES: PetThemeConfig[] = [
  {
    id: 'emerald',
    label: 'Meadow',
    description: 'Fresh emerald & teal',
    pageBg: 'bg-slate-50',
    headerBorder: 'border-emerald-200/80',
    brandBg: 'bg-emerald-600',
    brandHoverBg: 'hover:bg-emerald-700',
    bannerGradient: 'from-emerald-500 via-teal-500 to-cyan-500',
    avatarBg: 'bg-emerald-600',
    badgeClass: 'bg-emerald-50 text-emerald-700',
    ringClass: 'ring-emerald-500',
    swatchGradient: 'from-emerald-500 to-teal-500',
  },
  {
    id: 'ocean',
    label: 'Ocean',
    description: 'Breezy sky & indigo',
    pageBg: 'bg-sky-50/60',
    headerBorder: 'border-sky-200/80',
    brandBg: 'bg-sky-600',
    brandHoverBg: 'hover:bg-sky-700',
    bannerGradient: 'from-sky-500 via-blue-500 to-indigo-500',
    avatarBg: 'bg-sky-600',
    badgeClass: 'bg-sky-50 text-sky-700',
    ringClass: 'ring-sky-500',
    swatchGradient: 'from-sky-500 to-indigo-500',
  },
  {
    id: 'sunset',
    label: 'Sunset',
    description: 'Warm amber & coral',
    pageBg: 'bg-amber-50/50',
    headerBorder: 'border-amber-200/80',
    brandBg: 'bg-amber-600',
    brandHoverBg: 'hover:bg-amber-700',
    bannerGradient: 'from-amber-400 via-orange-500 to-rose-500',
    avatarBg: 'bg-amber-600',
    badgeClass: 'bg-amber-50 text-amber-700',
    ringClass: 'ring-amber-500',
    swatchGradient: 'from-amber-400 to-rose-500',
  },
  {
    id: 'berry',
    label: 'Berry',
    description: 'Playful rose & pink',
    pageBg: 'bg-rose-50/50',
    headerBorder: 'border-rose-200/80',
    brandBg: 'bg-rose-600',
    brandHoverBg: 'hover:bg-rose-700',
    bannerGradient: 'from-rose-500 via-pink-500 to-fuchsia-500',
    avatarBg: 'bg-rose-600',
    badgeClass: 'bg-rose-50 text-rose-700',
    ringClass: 'ring-rose-500',
    swatchGradient: 'from-rose-500 to-fuchsia-500',
  },
  {
    id: 'lavender',
    label: 'Lavender',
    description: 'Soft violet & plum',
    pageBg: 'bg-violet-50/50',
    headerBorder: 'border-violet-200/80',
    brandBg: 'bg-violet-600',
    brandHoverBg: 'hover:bg-violet-700',
    bannerGradient: 'from-violet-500 via-purple-500 to-indigo-500',
    avatarBg: 'bg-violet-600',
    badgeClass: 'bg-violet-50 text-violet-700',
    ringClass: 'ring-violet-500',
    swatchGradient: 'from-violet-500 to-indigo-500',
  },
  {
    id: 'midnight',
    label: 'Midnight',
    description: 'Sleek slate & navy',
    pageBg: 'bg-slate-100',
    headerBorder: 'border-slate-300/80',
    brandBg: 'bg-slate-800',
    brandHoverBg: 'hover:bg-slate-900',
    bannerGradient: 'from-slate-800 via-slate-700 to-indigo-900',
    avatarBg: 'bg-slate-800',
    badgeClass: 'bg-slate-200 text-slate-800',
    ringClass: 'ring-slate-700',
    swatchGradient: 'from-slate-800 to-indigo-900',
  },
]

const THEME_MAP: Record<PetThemeId, PetThemeConfig> = PET_THEMES.reduce(
  (acc, theme) => {
    acc[theme.id] = theme
    return acc
  },
  {} as Record<PetThemeId, PetThemeConfig>,
)

const ACTIVE_THEME_STORAGE_KEY = 'pawpilot_active_pet_theme'

export function getPetTheme(themeId?: string | null): PetThemeConfig {
  if (themeId && themeId in THEME_MAP) {
    return THEME_MAP[themeId as PetThemeId]
  }
  return THEME_MAP.emerald
}

export function getStoredPetTheme(): PetThemeId | null {
  try {
    const stored = window.localStorage.getItem(ACTIVE_THEME_STORAGE_KEY)
    if (stored && stored in THEME_MAP) {
      return stored as PetThemeId
    }
  } catch {
    // Ignore storage access errors
  }
  return null
}

export function setStoredPetTheme(themeId?: string | null): void {
  try {
    if (themeId && themeId in THEME_MAP) {
      window.localStorage.setItem(ACTIVE_THEME_STORAGE_KEY, themeId)
    } else {
      window.localStorage.removeItem(ACTIVE_THEME_STORAGE_KEY)
    }
  } catch {
    // Ignore storage access errors
  }
}

