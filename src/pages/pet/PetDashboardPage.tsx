import { useEffect, useState } from 'react'
import { Link, Navigate, useParams } from 'react-router'
import axios from 'axios'
import { Pencil, User as UserIcon } from 'lucide-react'
import {
  FeedPostCard,
  PalsSuggestionsCard,
  PetProfileHeader,
  PostComposerCard,
} from '../../components/pet'
import { Avatar, Card, InfiniteScrollTrigger } from '../../components/ui'
import { getPetTheme } from '../../config/petThemes'
import { useAuth } from '../../context/useAuth'
import { petProfileService } from '../../services/petProfileService'
import { usePetStore } from '../../store'
import type { ApiErrorResponse } from '../../types/auth'
import type { PetProfile } from '../../types/pet'

const EMPTY_POSTS: never[] = []

export function PetDashboardPage() {
  const { petId } = useParams<{ petId: string }>()
  const { profileIncomplete } = useAuth()

  const numericPetId = Number(petId)
  const isValidPetId = Number.isInteger(numericPetId) && numericPetId > 0

  const activePet = usePetStore((state) => state.activePet)
  const palSuggestions = usePetStore((state) => state.palSuggestions)
  const pendingPalIds = usePetStore((state) => state.pendingPalIds)
  const dismissingPalIds = usePetStore((state) => state.dismissingPalIds)
  const isLoadingPals = usePetStore((state) => state.isLoadingPals)
  const isLoadingPosts = usePetStore((state) => state.isLoadingPosts)
  const isLoadingMorePosts = usePetStore((state) => state.isLoadingMorePosts)
  const pendingPawPostIds = usePetStore((state) => state.pendingPawPostIds)
  const posts = usePetStore(
    (state) => state.postsByPetId[numericPetId] ?? EMPTY_POSTS,
  )
  const postPagination = usePetStore(
    (state) => state.postPaginationByPetId[numericPetId],
  )
  const selectPet = usePetStore((state) => state.selectPet)
  const setActivePet = usePetStore((state) => state.setActivePet)
  const fetchPalSuggestions = usePetStore((state) => state.fetchPalSuggestions)
  const addPal = usePetStore((state) => state.addPal)
  const fetchPosts = usePetStore((state) => state.fetchPosts)
  const fetchMorePosts = usePetStore((state) => state.fetchMorePosts)
  const createPost = usePetStore((state) => state.createPost)
  const togglePostLike = usePetStore((state) => state.togglePostLike)

  const [pet, setPet] = useState<PetProfile | null>(null)
  const [isLoading, setIsLoading] = useState(isValidPetId)
  const [errorMessage, setErrorMessage] = useState<string | null>(() =>
    isValidPetId ? null : 'Invalid pet profile ID.',
  )

  useEffect(() => {
    if (profileIncomplete || !isValidPetId) {
      return
    }

    let isMounted = true

    petProfileService
      .getPetProfile(numericPetId)
      .then(async (fetchedPet) => {
        if (!isMounted) return

        if (!fetchedPet.is_selected) {
          await selectPet(fetchedPet.id)
        } else {
          setActivePet(fetchedPet)
          if (usePetStore.getState().palSuggestions.length === 0) {
            await fetchPalSuggestions()
          }
        }

        if (!isMounted) return
        const selectedPet = { ...fetchedPet, is_selected: true }
        setActivePet(selectedPet)
        setPet(selectedPet)
        await fetchPosts(selectedPet.id).catch(() => undefined)
      })
      .catch((error: unknown) => {
        if (!isMounted) return
        if (axios.isAxiosError<ApiErrorResponse>(error)) {
          setErrorMessage(
            error.response?.data?.message || 'Pet profile not found.',
          )
        } else {
          setErrorMessage('Unable to load pet dashboard.')
        }
      })
      .finally(() => {
        if (isMounted) {
          setIsLoading(false)
        }
      })

    return () => {
      isMounted = false
    }
  }, [
    numericPetId,
    isValidPetId,
    profileIncomplete,
    selectPet,
    setActivePet,
    fetchPalSuggestions,
    fetchPosts,
  ])

  if (profileIncomplete) {
    return <Navigate to="/create-profile" replace />
  }

  const connectedPalsCount =
    (activePet?.id === pet?.id
      ? activePet?.accepted_pals_count
      : pet?.accepted_pals_count) ??
    pet?.accepted_pals_count ??
    0
  const totalPawsCount =
    pet?.received_paws_count ??
    posts
      .filter((post) => !post.author || post.author.id === pet?.id)
      .reduce((sum, post) => sum + post.likes, 0)

  const handle = pet
    ? pet.name.toLowerCase().replace(/[^a-z0-9]+/g, '') || `pet${pet.id}`
    : ''
  const theme = getPetTheme(pet?.theme)

  return (
    <div className={`min-h-screen transition-colors ${theme.pageBg}`}>
      <PetProfileHeader
        title={pet ? `${pet.name}'s Feed` : 'Pet Dashboard'}
        themeId={pet?.theme}
      />

      <main className="mx-auto max-w-5xl px-4 py-8">
        {isLoading ? (
          <div className="space-y-4">
            <div className="h-40 animate-pulse rounded-2xl bg-white" />
            <div className="h-40 animate-pulse rounded-2xl bg-white" />
          </div>
        ) : errorMessage || !pet ? (
          <Card padding="lg" className="mx-auto max-w-md text-center shadow-sm">
            <p className="text-sm text-red-600">
              {errorMessage || 'Pet profile not found.'}
            </p>
            <Link
              to="/pets"
              className="mt-4 inline-flex items-center justify-center rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700"
            >
              Back to pet selection
            </Link>
          </Card>
        ) : (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3 lg:items-start">
            <aside className="space-y-4 lg:sticky lg:top-20 lg:max-h-[calc(100vh-6rem)] lg:overflow-y-auto">
              {/* Compact Pet Profile Summary Card */}
              <Card padding="none" className="overflow-hidden">
                {pet.cover_photo_url ? (
                  <div className="h-20 w-full overflow-hidden bg-slate-200">
                    <img
                      src={pet.cover_photo_url}
                      alt={`${pet.name}'s cover`}
                      className="h-full w-full object-cover"
                    />
                  </div>
                ) : (
                  <div
                    className={`h-20 w-full bg-gradient-to-r ${theme.bannerGradient}`}
                  />
                )}

                <div className="px-5 pb-5">
                  <div className="relative z-10 -mt-9 flex items-end justify-between gap-2">
                    <Link
                      to={`/pets/${pet.id}/profile`}
                      className="group shrink-0"
                    >
                      <Avatar
                        name={pet.name}
                        src={pet.profile_picture_url}
                        size="lg"
                        shape="rounded"
                        colorClass={`border-4 border-white ${theme.avatarBg} text-white shadow-sm transition group-hover:scale-[1.03]`}
                      />
                    </Link>

                    <span
                      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${theme.badgeClass}`}
                    >
                      {pet.species}
                    </span>
                  </div>

                  <div className="mt-3">
                    <Link
                      to={`/pets/${pet.id}/profile`}
                      className="text-lg font-bold text-slate-900 hover:underline"
                    >
                      {pet.name}
                    </Link>
                    <p className="text-xs text-slate-500">@{handle}</p>
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-2 border-y border-slate-100 py-3 text-center">
                    <Link
                      to="/pals/lists"
                      className="rounded-lg py-1 transition hover:bg-slate-50"
                    >
                      <p className="text-base font-bold text-slate-900">
                        {connectedPalsCount}
                      </p>
                      <p className="text-xs text-slate-500">Pals</p>
                    </Link>
                    <div className="py-1">
                      <p className="text-base font-bold text-slate-900">
                        {totalPawsCount}
                      </p>
                      <p className="text-xs text-slate-500">Paws</p>
                    </div>
                  </div>

                  <div className="mt-4 flex items-center gap-2">
                    <Link
                      to={`/pets/${pet.id}/profile`}
                      className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold text-white transition ${theme.brandBg} ${theme.brandHoverBg}`}
                    >
                      <UserIcon className="h-3.5 w-3.5" />
                      View profile
                    </Link>
                    <Link
                      to={`/pets/${pet.id}/edit`}
                      aria-label={`Edit ${pet.name}'s profile`}
                      className="inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white p-2 text-slate-600 transition hover:bg-slate-50 hover:text-slate-900"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              </Card>

              <PalsSuggestionsCard
                petName={pet.name}
                petSpecies={pet.species}
                pals={palSuggestions}
                connectedCount={connectedPalsCount}
                isLoading={isLoadingPals}
                pendingPalIds={pendingPalIds}
                dismissingPalIds={dismissingPalIds}
                onAddPal={(palId) => void addPal(palId)}
              />
            </aside>

            <div className="space-y-5 lg:col-span-2">
              <PostComposerCard
                petName={pet.name}
                petAvatarUrl={pet.profile_picture_url}
                petTheme={pet.theme}
                onPublish={async (payload) => {
                  await createPost(pet.id, payload)
                }}
              />

              <div className="space-y-4">
                {isLoadingPosts && posts.length === 0 ? (
                  <div className="h-36 animate-pulse rounded-2xl border border-slate-200 bg-white" />
                ) : posts.length === 0 ? (
                  <Card className="py-10 text-center">
                    <p className="text-sm font-medium text-slate-500">
                      No posts yet
                    </p>
                    <p className="mt-1 text-xs text-slate-400">
                      Share {pet.name}&apos;s first update or photo above!
                    </p>
                  </Card>
                ) : (
                  <>
                    {posts.map((post) => (
                      <FeedPostCard
                        key={post.id}
                        post={post}
                        petName={pet.name}
                        petSpecies={pet.species}
                        petAvatarUrl={pet.profile_picture_url}
                        petTheme={pet.theme}
                        handle={handle}
                        isOwnPost={!post.author || post.author.id === pet.id}
                        isPawPending={Boolean(pendingPawPostIds[post.id])}
                        onToggleLike={(postId) =>
                          void togglePostLike(pet.id, postId)
                        }
                      />
                    ))}

                    <InfiniteScrollTrigger
                      hasMore={Boolean(postPagination?.has_more)}
                      isLoading={isLoadingMorePosts}
                      onLoadMore={() => void fetchMorePosts(pet.id)}
                    />
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
