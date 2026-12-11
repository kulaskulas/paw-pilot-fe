import { useEffect, useState } from 'react'
import { Link, Navigate, useParams } from 'react-router'
import axios from 'axios'
import { ArrowLeft } from 'lucide-react'
import {
  FeedPostCard,
  PetAboutCard,
  PetHeroCard,
  PetProfileHeader,
  PostComposerCard,
} from '../../components/pet'
import { Card, InfiniteScrollTrigger } from '../../components/ui'
import { getPetTheme } from '../../config/petThemes'
import { useAuth } from '../../context/useAuth'
import { petProfileService } from '../../services/petProfileService'
import { usePetStore } from '../../store'
import type { ApiErrorResponse } from '../../types/auth'
import type { PetProfile } from '../../types/pet'

function formatAge(dateOfBirth: string | null): string | null {
  if (!dateOfBirth) return null
  const birthDate = new Date(dateOfBirth)
  if (Number.isNaN(birthDate.getTime())) return null

  const now = new Date()
  let years = now.getFullYear() - birthDate.getFullYear()
  let months = now.getMonth() - birthDate.getMonth()

  if (months < 0) {
    years -= 1
    months += 12
  }

  if (years <= 0) {
    return months <= 1 ? '1 month old' : `${months} months old`
  }
  return years === 1 ? '1 year old' : `${years} years old`
}

const EMPTY_POSTS: never[] = []

export function PetProfilePage() {
  const { petId } = useParams<{ petId: string }>()
  const { user, profileIncomplete } = useAuth()

  const numericPetId = Number(petId)
  const isValidPetId = Number.isInteger(numericPetId) && numericPetId > 0

  const activePet = usePetStore((state) => state.activePet)
  const isLoadingProfilePosts = usePetStore(
    (state) => state.isLoadingProfilePosts,
  )
  const isLoadingMoreProfilePosts = usePetStore(
    (state) => state.isLoadingMoreProfilePosts,
  )
  const pendingPawPostIds = usePetStore((state) => state.pendingPawPostIds)
  const posts = usePetStore(
    (state) => state.profilePostsByPetId[numericPetId] ?? EMPTY_POSTS,
  )
  const postPagination = usePetStore(
    (state) => state.profilePostPaginationByPetId[numericPetId],
  )
  const selectPet = usePetStore((state) => state.selectPet)
  const setActivePet = usePetStore((state) => state.setActivePet)
  const fetchProfilePosts = usePetStore((state) => state.fetchProfilePosts)
  const fetchMoreProfilePosts = usePetStore(
    (state) => state.fetchMoreProfilePosts,
  )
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
        }

        if (!isMounted) return
        const selectedPet = { ...fetchedPet, is_selected: true }
        setActivePet(selectedPet)
        setPet(selectedPet)
        await fetchProfilePosts(selectedPet.id).catch(() => undefined)
      })
      .catch((error: unknown) => {
        if (!isMounted) return
        if (axios.isAxiosError<ApiErrorResponse>(error)) {
          setErrorMessage(
            error.response?.data?.message || 'Pet profile not found.',
          )
        } else {
          setErrorMessage('Unable to load pet profile.')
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
    fetchProfilePosts,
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
    posts.reduce((sum, post) => sum + post.likes, 0)

  const handle = pet
    ? pet.name.toLowerCase().replace(/[^a-z0-9]+/g, '') || `pet${pet.id}`
    : ''
  const ageLabel = pet ? formatAge(pet.date_of_birth) : null
  const theme = getPetTheme(pet?.theme)

  return (
    <div className={`min-h-screen transition-colors ${theme.pageBg}`}>
      <PetProfileHeader
        title={pet ? `${pet.name}'s Feed` : 'Pet Profile'}
        themeId={pet?.theme}
      />

      <main className="mx-auto max-w-5xl px-4 py-8">
        {pet && (
          <Link
            to={`/pets/${pet.id}`}
            className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 transition hover:text-slate-900"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to feed
          </Link>
        )}

        {isLoading ? (
          <div className="space-y-4">
            <div className="h-52 animate-pulse rounded-2xl bg-white" />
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
          <div className="space-y-6">
            <PetHeroCard
              pet={pet}
              handle={handle}
              ageLabel={ageLabel}
              postsCount={postPagination?.total ?? posts.length}
              palsCount={connectedPalsCount}
              pawsCount={totalPawsCount}
              isOwnPet={user?.id === pet.user_id}
              showAddPalAction={false}
            />

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3 lg:items-start">
              <aside className="space-y-4 lg:sticky lg:top-20">
                <PetAboutCard pet={pet} ownerName={user?.name} />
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
                  {isLoadingProfilePosts && posts.length === 0 ? (
                    <div className="h-36 animate-pulse rounded-2xl border border-slate-200 bg-white" />
                  ) : posts.length === 0 ? (
                    <Card className="py-10 text-center">
                      <p className="text-sm font-medium text-slate-500">
                        No posts yet
                      </p>
                      <p className="mt-1 text-xs text-slate-400">
                        Posts shared by {pet.name} will appear here.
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
                          isOwnPost
                          isPawPending={Boolean(pendingPawPostIds[post.id])}
                          onToggleLike={(postId) =>
                            void togglePostLike(pet.id, postId)
                          }
                        />
                      ))}

                      <InfiniteScrollTrigger
                        hasMore={Boolean(postPagination?.has_more)}
                        isLoading={isLoadingMoreProfilePosts}
                        onLoadMore={() => void fetchMoreProfilePosts(pet.id)}
                      />
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}

