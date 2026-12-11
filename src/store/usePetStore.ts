import axios from 'axios'
import { create } from 'zustand'
import { getPetTheme, setStoredPetTheme } from '../config/petThemes'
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
  PostsPagination,
  SearchablePal,
} from '../types/pet'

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
    likes: post.paws_count ?? 0,
    liked: Boolean(post.pawed_by_me),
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
  postPaginationByPetId: Record<number, PostsPagination>
  profilePostsByPetId: Record<number, FeedPost[]>
  profilePostPaginationByPetId: Record<number, PostsPagination>
  pendingPawPostIds: Record<string, boolean>
  receivedPawsDeltaByPetId: Record<number, number>
  isLoadingPets: boolean
  isLoadingPals: boolean
  isLoadingPosts: boolean
  isLoadingMorePosts: boolean
  isLoadingProfilePosts: boolean
  isLoadingMoreProfilePosts: boolean
  fetchPets: () => Promise<PetProfile[]>
  selectPet: (petId: number) => Promise<void>
  setActivePet: (pet: PetProfile | null) => void
  updatePetInStore: (pet: PetProfile) => void
  setPalStatus: (palId: number, status: PalStatus) => void
  fetchMyPals: () => Promise<void>
  fetchPalSuggestions: () => Promise<SearchablePal[]>
  addPal: (palId: number) => Promise<void>
  confirmPal: (palId: number) => Promise<void>
  fetchPosts: (petId: number) => Promise<FeedPost[]>
  fetchMorePosts: (petId: number) => Promise<FeedPost[]>
  fetchProfilePosts: (petId: number) => Promise<FeedPost[]>
  fetchMoreProfilePosts: (petId: number) => Promise<FeedPost[]>
  createPost: (
    petId: number,
    payload: CreatePetPostPayload,
  ) => Promise<FeedPost>
  togglePostLike: (petId: number, postId: string) => Promise<void>
  clearReceivedPawsDelta: (petId: number) => void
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
  postPaginationByPetId: {} as Record<number, PostsPagination>,
  profilePostsByPetId: {} as Record<number, FeedPost[]>,
  profilePostPaginationByPetId: {} as Record<number, PostsPagination>,
  pendingPawPostIds: {} as Record<string, boolean>,
  receivedPawsDeltaByPetId: {} as Record<number, number>,
  isLoadingPets: false,
  isLoadingPals: false,
  isLoadingPosts: false,
  isLoadingMorePosts: false,
  isLoadingProfilePosts: false,
  isLoadingMoreProfilePosts: false,
}

export const usePetStore = create<PetState>((set, get) => ({
  ...initialState,

  async fetchPets() {
    set({ isLoadingPets: true })
    try {
      const pets = await petProfileService.getPetProfiles()
      const selected = pets.find((pet) => pet.is_selected) ?? null
      const nextActive = selected ?? get().activePet
      if (nextActive?.theme) {
        setStoredPetTheme(nextActive.theme)
      }
      set({
        pets,
        activePet: nextActive,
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

      if (activePet?.theme) {
        setStoredPetTheme(activePet.theme)
      }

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
    if (pet?.theme) {
      setStoredPetTheme(pet.theme)
    }
    set({ activePet: pet })
  },

  updatePetInStore(updatedPet) {
    set((state) => {
      const isUpdatingActive =
        state.activePet?.id === updatedPet.id || Boolean(updatedPet.is_selected)
      if (isUpdatingActive && updatedPet.theme) {
        setStoredPetTheme(updatedPet.theme)
      }

      const syncAuthor = (
        map: Record<number, FeedPost[]>,
      ): Record<number, FeedPost[]> => {
        const nextMap: Record<number, FeedPost[]> = {}
        for (const [petIdKey, postList] of Object.entries(map)) {
          nextMap[Number(petIdKey)] = postList.map((post) =>
            post.author?.id === updatedPet.id
              ? {
                  ...post,
                  author: {
                    ...post.author,
                    name: updatedPet.name,
                    species: updatedPet.species,
                    breed: updatedPet.breed,
                    profile_picture: updatedPet.profile_picture,
                    profile_picture_url: updatedPet.profile_picture_url,
                    theme: updatedPet.theme,
                  },
                }
              : post,
          )
        }
        return nextMap
      }

      return {
        pets: state.pets.map((pet) =>
          pet.id === updatedPet.id ? { ...pet, ...updatedPet } : pet,
        ),
        activePet:
          state.activePet?.id === updatedPet.id
            ? { ...state.activePet, ...updatedPet }
            : state.activePet,
        postsByPetId: syncAuthor(state.postsByPetId),
        profilePostsByPetId: syncAuthor(state.profilePostsByPetId),
      }
    })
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

    for (const record of pals) {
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
          avatarColor: getPetTheme(record.pet_profile.theme).avatarBg,
          avatarUrl: record.pet_profile.profile_picture_url ?? null,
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

      const mapped: SearchablePal[] = fetchedPals.map((pal) => ({
        id: pal.id,
        name: pal.name,
        species: pal.species,
        breed: pal.breed,
        avatarColor: getPetTheme(pal.theme).avatarBg,
        avatarUrl: pal.profile_picture_url ?? null,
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
      const { posts: backendPosts, pagination } =
        await petPostService.getPosts(petId, 1)
      const mapped = backendPosts.map(mapBackendPost)
      set((state) => ({
        postsByPetId: {
          ...state.postsByPetId,
          [petId]: mapped,
        },
        postPaginationByPetId: {
          ...state.postPaginationByPetId,
          [petId]: pagination,
        },
        isLoadingPosts: false,
      }))
      return mapped
    } catch (error) {
      set({ isLoadingPosts: false })
      throw error
    }
  },

  async fetchMorePosts(petId: number) {
    const { isLoadingPosts, isLoadingMorePosts, postPaginationByPetId } = get()
    const currentPagination = postPaginationByPetId[petId]

    if (
      isLoadingPosts ||
      isLoadingMorePosts ||
      !currentPagination ||
      !currentPagination.has_more
    ) {
      return []
    }

    const nextPage = currentPagination.current_page + 1
    set({ isLoadingMorePosts: true })

    try {
      const [{ posts: backendPosts, pagination }] = await Promise.all([
        petPostService.getPosts(petId, nextPage),
        new Promise((resolve) => window.setTimeout(resolve, 400)),
      ])
      const mapped = backendPosts.map(mapBackendPost)

      set((state) => {
        const existing = state.postsByPetId[petId] ?? []
        const existingIds = new Set(existing.map((post) => post.id))
        const uniqueNext = mapped.filter((post) => !existingIds.has(post.id))

        return {
          postsByPetId: {
            ...state.postsByPetId,
            [petId]: [...existing, ...uniqueNext],
          },
          postPaginationByPetId: {
            ...state.postPaginationByPetId,
            [petId]: pagination,
          },
          isLoadingMorePosts: false,
        }
      })

      return mapped
    } catch (error) {
      set({ isLoadingMorePosts: false })
      throw error
    }
  },

  async fetchProfilePosts(petId: number) {
    set({ isLoadingProfilePosts: true })
    try {
      const { posts: backendPosts, pagination } =
        await petPostService.getPosts(petId, 1, 'own')
      const mapped = backendPosts.map(mapBackendPost)
      set((state) => ({
        profilePostsByPetId: {
          ...state.profilePostsByPetId,
          [petId]: mapped,
        },
        profilePostPaginationByPetId: {
          ...state.profilePostPaginationByPetId,
          [petId]: pagination,
        },
        isLoadingProfilePosts: false,
      }))
      return mapped
    } catch (error) {
      set({ isLoadingProfilePosts: false })
      throw error
    }
  },

  async fetchMoreProfilePosts(petId: number) {
    const {
      isLoadingProfilePosts,
      isLoadingMoreProfilePosts,
      profilePostPaginationByPetId,
    } = get()
    const currentPagination = profilePostPaginationByPetId[petId]

    if (
      isLoadingProfilePosts ||
      isLoadingMoreProfilePosts ||
      !currentPagination ||
      !currentPagination.has_more
    ) {
      return []
    }

    const nextPage = currentPagination.current_page + 1
    set({ isLoadingMoreProfilePosts: true })

    try {
      const [{ posts: backendPosts, pagination }] = await Promise.all([
        petPostService.getPosts(petId, nextPage, 'own'),
        new Promise((resolve) => window.setTimeout(resolve, 400)),
      ])
      const mapped = backendPosts.map(mapBackendPost)

      set((state) => {
        const existing = state.profilePostsByPetId[petId] ?? []
        const existingIds = new Set(existing.map((post) => post.id))
        const uniqueNext = mapped.filter((post) => !existingIds.has(post.id))

        return {
          profilePostsByPetId: {
            ...state.profilePostsByPetId,
            [petId]: [...existing, ...uniqueNext],
          },
          profilePostPaginationByPetId: {
            ...state.profilePostPaginationByPetId,
            [petId]: pagination,
          },
          isLoadingMoreProfilePosts: false,
        }
      })

      return mapped
    } catch (error) {
      set({ isLoadingMoreProfilePosts: false })
      throw error
    }
  },

  async createPost(petId: number, payload: CreatePetPostPayload) {
    const response = await petPostService.createPost(payload)
    const created = mapBackendPost(response.pet_post)

    set((state) => {
      const currentPagination = state.postPaginationByPetId[petId]
      const currentProfilePagination = state.profilePostPaginationByPetId[petId]
      const hasLoadedProfilePosts = petId in state.profilePostsByPetId

      return {
        postsByPetId: {
          ...state.postsByPetId,
          [petId]: [created, ...(state.postsByPetId[petId] ?? [])],
        },
        postPaginationByPetId: currentPagination
          ? {
              ...state.postPaginationByPetId,
              [petId]: {
                ...currentPagination,
                total: currentPagination.total + 1,
              },
            }
          : state.postPaginationByPetId,
        profilePostsByPetId: hasLoadedProfilePosts
          ? {
              ...state.profilePostsByPetId,
              [petId]: [created, ...(state.profilePostsByPetId[petId] ?? [])],
            }
          : state.profilePostsByPetId,
        profilePostPaginationByPetId: currentProfilePagination
          ? {
              ...state.profilePostPaginationByPetId,
              [petId]: {
                ...currentProfilePagination,
                total: currentProfilePagination.total + 1,
              },
            }
          : state.profilePostPaginationByPetId,
      }
    })

    return created
  },

  async togglePostLike(petId: number, postId: string) {
    const state = get()
    if (state.pendingPawPostIds[postId]) {
      return
    }

    const targetPost = (state.postsByPetId[petId] ?? []).find(
      (post) => post.id === postId,
    )
    if (!targetPost) {
      return
    }

    if (
      state.activePet &&
      targetPost.author &&
      targetPost.author.id === state.activePet.id
    ) {
      return
    }

    const prevLiked = targetPost.liked
    const prevLikes = targetPost.likes
    const optimisticLiked = !prevLiked
    const optimisticLikes = Math.max(0, prevLikes + (optimisticLiked ? 1 : -1))
    const authorPetId = targetPost.author?.id ?? petId

    const updatePostAcrossFeeds = (
      postsMap: Record<number, FeedPost[]>,
      liked: boolean,
      likes: number,
    ): Record<number, FeedPost[]> => {
      const nextMap: Record<number, FeedPost[]> = {}
      for (const [key, list] of Object.entries(postsMap)) {
        nextMap[Number(key)] = list.map((post) =>
          post.id === postId ? { ...post, liked, likes } : post,
        )
      }
      return nextMap
    }

    const optimisticDelta = optimisticLikes - prevLikes

    set((current) => ({
      pendingPawPostIds: { ...current.pendingPawPostIds, [postId]: true },
      postsByPetId: updatePostAcrossFeeds(
        current.postsByPetId,
        optimisticLiked,
        optimisticLikes,
      ),
      receivedPawsDeltaByPetId: {
        ...current.receivedPawsDeltaByPetId,
        [authorPetId]:
          (current.receivedPawsDeltaByPetId[authorPetId] ?? 0) +
          optimisticDelta,
      },
    }))

    try {
      const response = await petPostService.togglePaw(Number(postId))
      const reconcileDelta = response.paws_count - optimisticLikes
      set((current) => ({
        postsByPetId: updatePostAcrossFeeds(
          current.postsByPetId,
          response.pawed,
          response.paws_count,
        ),
        receivedPawsDeltaByPetId:
          reconcileDelta !== 0
            ? {
                ...current.receivedPawsDeltaByPetId,
                [authorPetId]:
                  (current.receivedPawsDeltaByPetId[authorPetId] ?? 0) +
                  reconcileDelta,
              }
            : current.receivedPawsDeltaByPetId,
      }))
    } catch {
      set((current) => ({
        postsByPetId: updatePostAcrossFeeds(
          current.postsByPetId,
          prevLiked,
          prevLikes,
        ),
        receivedPawsDeltaByPetId: {
          ...current.receivedPawsDeltaByPetId,
          [authorPetId]:
            (current.receivedPawsDeltaByPetId[authorPetId] ?? 0) -
            optimisticDelta,
        },
      }))
    } finally {
      set((current) => {
        const nextPending = { ...current.pendingPawPostIds }
        delete nextPending[postId]
        return { pendingPawPostIds: nextPending }
      })
    }
  },

  clearReceivedPawsDelta(petId: number) {
    set((state) => {
      if (!(petId in state.receivedPawsDeltaByPetId)) {
        return state
      }
      const next = { ...state.receivedPawsDeltaByPetId }
      delete next[petId]
      return { receivedPawsDeltaByPetId: next }
    })
  },

  reset() {
    setStoredPetTheme(null)
    set(initialState)
  },
}))
