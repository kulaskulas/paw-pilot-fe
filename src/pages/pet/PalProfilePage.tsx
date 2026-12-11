import { useEffect, useState } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router'
import axios from 'axios'
import { ArrowLeft } from 'lucide-react'
import {
  AddPalButton,
  FeedPostCard,
  PetAboutCard,
  PetHeroCard,
  PetProfileHeader,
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

export function PalProfilePage() {
  const { palId } = useParams<{ palId: string }>()
  const { user, profileIncomplete } = useAuth()
  const navigate = useNavigate()

  const numericPalId = Number(palId)
  const isValidPalId = Number.isInteger(numericPalId) && numericPalId > 0

  const activePet = usePetStore((state) => state.activePet)
  const palStatus = usePetStore(
    (state) => state.palStatusById[numericPalId] ?? 'none',
  )
  const isAddingPal = usePetStore((state) =>
    Boolean(state.pendingPalIds[numericPalId]),
  )
  const isLoadingPosts = usePetStore((state) => state.isLoadingPosts)
  const isLoadingMorePosts = usePetStore((state) => state.isLoadingMorePosts)
  const pendingPawPostIds = usePetStore((state) => state.pendingPawPostIds)
  const receivedPawsDelta = usePetStore(
    (state) => state.receivedPawsDeltaByPetId[numericPalId] ?? 0,
  )
  const clearReceivedPawsDelta = usePetStore(
    (state) => state.clearReceivedPawsDelta,
  )
  const posts = usePetStore(
    (state) => state.postsByPetId[numericPalId] ?? EMPTY_POSTS,
  )
  const postPagination = usePetStore(
    (state) => state.postPaginationByPetId[numericPalId],
  )
  const addPal = usePetStore((state) => state.addPal)
  const setPalStatus = usePetStore((state) => state.setPalStatus)
  const fetchPosts = usePetStore((state) => state.fetchPosts)
  const fetchMorePosts = usePetStore((state) => state.fetchMorePosts)
  const togglePostLike = usePetStore((state) => state.togglePostLike)

  const [pal, setPal] = useState<PetProfile | null>(null)
  const [isLoading, setIsLoading] = useState(isValidPalId)
  const [errorMessage, setErrorMessage] = useState<string | null>(() =>
    isValidPalId ? null : 'Invalid pal profile ID.',
  )

  useEffect(() => {
    if (profileIncomplete || !isValidPalId) {
      return
    }

    let isMounted = true

    petProfileService
      .getPalProfile(numericPalId)
      .then(async (fetchedPal) => {
        if (!isMounted) return
        clearReceivedPawsDelta(fetchedPal.id)
        setPal(fetchedPal)
        if (fetchedPal.pal_status) {
          setPalStatus(fetchedPal.id, fetchedPal.pal_status)
        }
        await fetchPosts(fetchedPal.id).catch(() => undefined)
      })
      .catch((error: unknown) => {
        if (!isMounted) return
        if (axios.isAxiosError<ApiErrorResponse>(error)) {
          setErrorMessage(
            error.response?.data?.message || 'Pal profile not found.',
          )
        } else {
          setErrorMessage('Unable to load pal profile.')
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
    numericPalId,
    isValidPalId,
    profileIncomplete,
    setPalStatus,
    fetchPosts,
    clearReceivedPawsDelta,
  ])

  if (profileIncomplete) {
    return <Navigate to="/create-profile" replace />
  }

  const handle = pal
    ? pal.name.toLowerCase().replace(/[^a-z0-9]+/g, '') || `pet${pal.id}`
    : ''
  const ageLabel = pal ? formatAge(pal.date_of_birth) : null
  const isOwnPet = Boolean(pal && user && pal.user_id === user.id)
  const totalPawsCount =
    pal?.received_paws_count !== undefined
      ? Math.max(0, pal.received_paws_count + receivedPawsDelta)
      : posts
          .filter((post) => !post.author || post.author.id === pal?.id)
          .reduce((sum, post) => sum + post.likes, 0)
  const theme = getPetTheme(pal?.theme)

  return (
    <div className={`min-h-screen transition-colors ${theme.pageBg}`}>
      <PetProfileHeader
        title={activePet ? `${activePet.name}'s Feed` : 'PawPilot'}
      />

      <main className="mx-auto max-w-5xl px-4 py-8">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 transition hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </button>

        {isLoading ? (
          <div className="space-y-4">
            <div className="h-52 animate-pulse rounded-2xl bg-white" />
            <div className="h-40 animate-pulse rounded-2xl bg-white" />
          </div>
        ) : errorMessage || !pal ? (
          <Card padding="lg" className="mx-auto max-w-md text-center shadow-sm">
            <p className="text-sm text-red-600">
              {errorMessage || 'Pal profile not found.'}
            </p>
            <Link
              to="/pets"
              className="mt-4 inline-flex items-center justify-center rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700"
            >
              Back to pets
            </Link>
          </Card>
        ) : (
          <div className="space-y-6">
            <PetHeroCard
              pet={pal}
              handle={handle}
              ageLabel={ageLabel}
              postsCount={postPagination?.total ?? posts.length}
              palsCount={pal.accepted_pals_count ?? 0}
              pawsCount={totalPawsCount}
              actionSlot={
                isOwnPet ? (
                  <Link
                    to={`/pets/${pal.id}/profile`}
                    className="inline-flex items-center rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700"
                  >
                    View my profile
                  </Link>
                ) : (
                  <AddPalButton
                    status={palStatus}
                    isLoading={isAddingPal}
                    onClick={() => void addPal(pal.id)}
                  />
                )
              }
            />

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3 lg:items-start">
              <aside className="space-y-4 lg:sticky lg:top-20">
                <PetAboutCard
                  pet={pal}
                  ownerName={pal.user?.name ?? 'PawPilot Member'}
                />
              </aside>

              <div className="space-y-4 lg:col-span-2">
                {isLoadingPosts && posts.length === 0 ? (
                  <div className="h-36 animate-pulse rounded-2xl border border-slate-200 bg-white" />
                ) : posts.length === 0 ? (
                  <Card className="py-10 text-center">
                    <p className="text-sm font-medium text-slate-500">
                      No posts yet
                    </p>
                    <p className="mt-1 text-xs text-slate-400">
                      {pal.name} hasn&apos;t shared any posts yet.
                    </p>
                  </Card>
                ) : (
                  <>
                    {posts.map((post) => (
                      <FeedPostCard
                        key={post.id}
                        post={post}
                        petName={pal.name}
                        petSpecies={pal.species}
                        petAvatarUrl={pal.profile_picture_url}
                        petTheme={pal.theme}
                        handle={handle}
                        isOwnPost={
                          Boolean(activePet) &&
                          (post.author?.id ?? pal.id) === activePet?.id
                        }
                        isPawPending={Boolean(pendingPawPostIds[post.id])}
                        onToggleLike={(postId) =>
                          void togglePostLike(pal.id, postId)
                        }
                      />
                    ))}

                    <InfiniteScrollTrigger
                      hasMore={Boolean(postPagination?.has_more)}
                      isLoading={isLoadingMorePosts}
                      onLoadMore={() => void fetchMorePosts(pal.id)}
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
