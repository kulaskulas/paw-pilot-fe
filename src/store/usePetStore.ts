import axios from 'axios'
import { create } from 'zustand'
import { palService } from '../services/palService'
import { petPostService } from '../services/petPostService'
import { petProfileService } from '../services/petProfileService'
import type {
  BackendPalStatus,
  BackendPetPost,
  CreatePetPostPayload,
  FeedPost,
  PalStatus,
  PetProfile,
  SearchablePal,
} from '../types/pet'

const PAL_AVATAR_COLORS = [
  'bg-amber-500',
  'bg-orange-500',
  'bg-sky-500',
  'bg-violet-500',
  'bg-rose-500',
  'bg-teal-500',
]

function mapBackendStatus(
  status: BackendPalStatus,
  isIncoming = false,
): PalStatus {
  if (status === 'accepted') return 'connected'
  if (status === 'pending') return isIncoming ? 'incoming' : 'requested'
  return 'none'
}

function formatPostDate(isoDate?: string): string {
  if (!isoDate) return 'Just now'
  const date = new Date(isoDate)
  if (Number.isNaN(date.getTime())) return 'Just now'

  const diffSeconds = Math.floor((Date.now() - date.getTime()) / 1000)
  if (diffSeconds < 60) return 'Just now'
  if (diffSeconds < 3600) return `${Math.floor(diffSeconds / 60)}m ago`
  if (diffSeconds < 86400) return `${Math.floor(diffSeconds / 3600)}h ago`

  return date.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

function mapBackendPost(post: BackendPetPost): FeedPost {
  return {
    id: String(post.id),
    content: post.content ?? '',
    mood: post.tag || 'Update',
    visibility: post.visibility,
    createdAt: formatPostDate(post.created_at),
    likes: 0,
    liked: false,
    comments: 0,
    media: post.media?.map((item) => ({
      id: String(item.id),
      url: item.url,
      type: item.media_type,
      name: item.file_path.split('/').pop() || 'media',
    })),
    author: post.pet_profile,
  }
}

interface PetState {
  pets: PetProfile[]
  activePet: PetProfile | null
  palSuggestions: SearchablePal[]
  incomingRequests: SearchablePal[]
  palStatusById: Record<number, PalStatus>
  pendingPalIds: Record<number, boolean>
  dismissingPalIds: Record<number, boolean>
  postsByPetId: Record<number, FeedPost[]>
  isLoadingPets: boolean
  isLoadingPals: boolean
  isLoadingPosts: boolean
  fetchPets: () => Promise<PetProfile[]>
  selectPet: (petId: number) => Promise<void>
  setActivePet: (pet: PetProfile | null) => void
  setPalStatus: (palId: number, status: PalStatus) => void
  fetchMyPals: () => Promise<void>
  fetchPalSuggestions: () => Promise<SearchablePal[]>
  addPal: (palId: number) => Promise<void>
  confirmPal: (palId: number) => Promise<void>
  fetchPosts: (petId: number) => Promise<FeedPost[]>
  createPost: (
    petId: number,
    payload: CreatePetPostPayload,
  ) => Promise<FeedPost>
  togglePostLike: (petId: number, postId: string) => void
  reset: () => void
}

const initialState = {
  pets: [] as PetProfile[],
  activePet: null as PetProfile | null,
  palSuggestions: [] as SearchablePal[],
  incomingRequests: [] as SearchablePal[],
  palStatusById: {} as Record<number, PalStatus>,
  pendingPalIds: {} as Record<number, boolean>,
  dismissingPalIds: {} as Record<number, boolean>,
  postsByPetId: {} as Record<number, FeedPost[]>,
  isLoadingPets: false,
  isLoadingPals: false,
  isLoadingPosts: false,
}

export const usePetStore = create<PetState>((set, get) => ({
  ...initialState,

  async fetchPets() {
    set({ isLoadingPets: true })
    try {
      const pets = await petProfileService.getPetProfiles()
      const selected = pets.find((pet) => pet.is_selected) ?? null
      set({
        pets,
        activePet: selected ?? get().activePet,
        isLoadingPets: false,
      })
      return pets
    } catch (error) {
      set({ isLoadingPets: false })
      throw error
    }
  },

  async selectPet(petId: number) {
    const response = await petProfileService.selectPetProfile(petId)
    set((state) => {
      const updatedPets = state.pets.map((pet) => ({
        ...pet,
        is_selected: pet.id === petId,
      }))
      const activePet =
        response.pet ??
        updatedPets.find((pet) => pet.id === petId) ??
        state.activePet

      return {
        pets: updatedPets,
        activePet: activePet ? { ...activePet, is_selected: true } : null,
        palSuggestions: [],
        palStatusById: {},
        incomingRequests: [],
      }
    })

    await get().fetchPalSuggestions()
  },

  setActivePet(pet) {
    set({ activePet: pet })
  },

  setPalStatus(palId: number, status: PalStatus) {
    set((state) => ({
      palStatusById: {
        ...state.palStatusById,
        [palId]: status,
      },
    }))
  },

  async fetchMyPals() {
    const { selected_pet_id, pals } = await palService.getMyPals()
    const myPetId = selected_pet_id ?? get().activePet?.id ?? null
    const nextStatusById: Record<number, PalStatus> = {}
    const nextIncomingRequests: SearchablePal[] = []

    for (const [index, record] of pals.entries()) {
      const isIncoming =
        myPetId !== null && record.pal_pet_profile_id === myPetId
      const otherPetId = isIncoming
        ? record.pet_profile_id
        : record.pal_pet_profile_id

      const mappedStatus = mapBackendStatus(record.status, isIncoming)
      nextStatusById[otherPetId] = mappedStatus

      if (mappedStatus === 'incoming' && record.pet_profile) {
        nextIncomingRequests.push({
          id: record.pet_profile.id,
          name: record.pet_profile.name,
          species: record.pet_profile.species,
          breed: record.pet_profile.breed,
          avatarColor: PAL_AVATAR_COLORS[index % PAL_AVATAR_COLORS.length],
          status: 'incoming',
        })
      }
    }

    set((state) => ({
      palStatusById: nextStatusById,
      incomingRequests: nextIncomingRequests,
      palSuggestions: state.palSuggestions.map((pal) => ({
        ...pal,
        status: nextStatusById[pal.id] ?? 'none',
      })),
    }))
  },

  async fetchPalSuggestions() {
    set({ isLoadingPals: true })
    try {
      const fetchedPals = await petProfileService.getPalSuggestions()
      const { palStatusById } = get()

      const mapped: SearchablePal[] = fetchedPals.map((pal, index) => ({
        id: pal.id,
        name: pal.name,
        species: pal.species,
        breed: pal.breed,
        avatarColor: PAL_AVATAR_COLORS[index % PAL_AVATAR_COLORS.length],
        status: palStatusById[pal.id] ?? 'none',
      }))

      set({ palSuggestions: mapped, isLoadingPals: false })
      return mapped
    } catch (error) {
      set({ isLoadingPals: false })
      throw error
    }
  },

  async addPal(palId: number) {
    const { palStatusById, pendingPalIds } = get()
    const currentStatus = palStatusById[palId] ?? 'none'

    if (currentStatus === 'incoming') {
      await get().confirmPal(palId)
      return
    }

    if (currentStatus !== 'none' || pendingPalIds[palId]) {
      return
    }

    set((state) => ({
      pendingPalIds: { ...state.pendingPalIds, [palId]: true },
    }))

    try {
      const response = await palService.addPal(palId)
      const nextStatus = mapBackendStatus(response.pal.status, false)

      set((state) => ({
        palStatusById: {
          ...state.palStatusById,
          [palId]: nextStatus,
        },
        palSuggestions: state.palSuggestions.map((pal) =>
          pal.id === palId ? { ...pal, status: nextStatus } : pal,
        ),
      }))

      // Brief "Requested" confirmation, then animate out before removing
      window.setTimeout(() => {
        set((state) => ({
          dismissingPalIds: { ...state.dismissingPalIds, [palId]: true },
        }))

        window.setTimeout(() => {
          set((state) => {
            const nextDismissing = { ...state.dismissingPalIds }
            delete nextDismissing[palId]
            return {
              dismissingPalIds: nextDismissing,
              palSuggestions: state.palSuggestions.filter(
                (pal) => pal.id !== palId,
              ),
            }
          })
        }, 300)
      }, 450)
    } catch (error: unknown) {
      if (axios.isAxiosError(error) && error.response?.status === 409) {
        return
      }
      throw error
    } finally {
      set((state) => {
        const nextPending = { ...state.pendingPalIds }
        delete nextPending[palId]
        return { pendingPalIds: nextPending }
      })
    }
  },

  async confirmPal(palId: number) {
    const { pendingPalIds } = get()
    if (pendingPalIds[palId]) {
      return
    }

    set((state) => ({
      pendingPalIds: { ...state.pendingPalIds, [palId]: true },
    }))

    try {
      const response = await palService.confirmPal(palId)
      const nextStatus = mapBackendStatus(response.pal.status, false)

      set((state) => ({
        activePet: state.activePet
          ? {
              ...state.activePet,
              accepted_pals_count:
                (state.activePet.accepted_pals_count ?? 0) + 1,
            }
          : null,
        palStatusById: {
          ...state.palStatusById,
          [palId]: nextStatus,
        },
        incomingRequests: state.incomingRequests.filter(
          (request) => request.id !== palId,
        ),
        palSuggestions: state.palSuggestions.filter((pal) => pal.id !== palId),
      }))
    } finally {
      set((state) => {
        const nextPending = { ...state.pendingPalIds }
        delete nextPending[palId]
        return { pendingPalIds: nextPending }
      })
    }
  },

  async fetchPosts(petId: number) {
    set({ isLoadingPosts: true })
    try {
      const backendPosts = await petPostService.getPosts(petId)
      const mapped = backendPosts.map(mapBackendPost)
      set((state) => ({
        postsByPetId: {
          ...state.postsByPetId,
          [petId]: mapped,
        },
        isLoadingPosts: false,
      }))
      return mapped
    } catch (error) {
      set({ isLoadingPosts: false })
      throw error
    }
  },

  async createPost(petId: number, payload: CreatePetPostPayload) {
    const response = await petPostService.createPost(payload)
    const created = mapBackendPost(response.pet_post)

    set((state) => ({
      postsByPetId: {
        ...state.postsByPetId,
        [petId]: [created, ...(state.postsByPetId[petId] ?? [])],
      },
    }))

    return created
  },

  togglePostLike(petId: number, postId: string) {
    set((state) => ({
      postsByPetId: {
        ...state.postsByPetId,
        [petId]: (state.postsByPetId[petId] ?? []).map((post) =>
          post.id === postId
            ? {
                ...post,
                liked: !post.liked,
                likes: post.liked ? post.likes - 1 : post.likes + 1,
              }
            : post,
        ),
      },
    }))
  },

  reset() {
    set(initialState)
  },
}))
