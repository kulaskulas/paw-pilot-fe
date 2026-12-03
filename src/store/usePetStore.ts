import { create } from 'zustand'
import { petProfileService } from '../services/petProfileService'
import type {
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

interface PetState {
  pets: PetProfile[]
  activePet: PetProfile | null
  palSuggestions: SearchablePal[]
  palStatusById: Record<number, PalStatus>
  postsByPetId: Record<number, FeedPost[]>
  isLoadingPets: boolean
  isLoadingPals: boolean
  fetchPets: () => Promise<PetProfile[]>
  selectPet: (petId: number) => Promise<void>
  setActivePet: (pet: PetProfile | null) => void
  fetchPalSuggestions: () => Promise<SearchablePal[]>
  togglePalStatus: (palId: number) => void
  ensureWelcomePost: (pet: PetProfile, isPal?: boolean) => void
  addPost: (petId: number, content: string, mood: string) => void
  togglePostLike: (petId: number, postId: string) => void
  reset: () => void
}

const initialState = {
  pets: [] as PetProfile[],
  activePet: null as PetProfile | null,
  palSuggestions: [] as SearchablePal[],
  palStatusById: {} as Record<number, PalStatus>,
  postsByPetId: {} as Record<number, FeedPost[]>,
  isLoadingPets: false,
  isLoadingPals: false,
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
      }
    })
  },

  setActivePet(pet) {
    set({ activePet: pet })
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

  togglePalStatus(palId: number) {
    set((state) => {
      const currentStatus = state.palStatusById[palId] ?? 'none'
      const nextStatus: PalStatus =
        currentStatus === 'none'
          ? 'requested'
          : currentStatus === 'requested'
            ? 'connected'
            : 'none'

      return {
        palStatusById: {
          ...state.palStatusById,
          [palId]: nextStatus,
        },
        palSuggestions: state.palSuggestions.map((pal) =>
          pal.id === palId ? { ...pal, status: nextStatus } : pal,
        ),
      }
    })
  },

  ensureWelcomePost(pet: PetProfile, isPal = false) {
    set((state) => {
      if (state.postsByPetId[pet.id]?.length) {
        return state
      }

      const introPost: FeedPost = isPal
        ? {
            id: `pal-intro-${pet.id}`,
            content: `Hi there! I'm ${pet.name}, a ${pet.gender.toLowerCase()} ${pet.breed ? `${pet.breed} ` : ''}${pet.species.toLowerCase()}. Let's be pals on PawPilot!`,
            mood: 'Playtime',
            createdAt: 'Recently joined',
            likes: 3,
            liked: false,
            comments: 0,
          }
        : {
            id: `welcome-${pet.id}`,
            content: `Hello PawPilot! I'm ${pet.name}, a ${pet.gender.toLowerCase()} ${pet.breed ? `${pet.breed} ` : ''}${pet.species.toLowerCase()}. Excited to share my daily adventures here!`,
            mood: 'Playtime',
            createdAt: 'Just now',
            likes: 1,
            liked: false,
            comments: 0,
          }

      return {
        postsByPetId: {
          ...state.postsByPetId,
          [pet.id]: [introPost],
        },
      }
    })
  },

  addPost(petId: number, content: string, mood: string) {
    const newPost: FeedPost = {
      id: `${Date.now()}`,
      content,
      mood,
      createdAt: 'Just now',
      likes: 0,
      liked: false,
      comments: 0,
    }

    set((state) => ({
      postsByPetId: {
        ...state.postsByPetId,
        [petId]: [newPost, ...(state.postsByPetId[petId] ?? [])],
      },
    }))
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

