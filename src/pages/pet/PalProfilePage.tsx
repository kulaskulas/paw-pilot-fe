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
import { Card } from '../../components/ui'
import { useAuth } from '../../context/useAuth'
import { petProfileService } from '../../services/petProfileService'
import type { ApiErrorResponse } from '../../types/auth'
import type { FeedPost, PalStatus, PetProfile } from '../../types/pet'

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

export function PalProfilePage() {
  const { palId } = useParams<{ palId: string }>()
  const { user, profileIncomplete } = useAuth()
  const navigate = useNavigate()

  const numericPalId = Number(palId)
  const isValidPalId = Number.isInteger(numericPalId) && numericPalId > 0

  const [pal, setPal] = useState<PetProfile | null>(null)
  const [isLoading, setIsLoading] = useState(isValidPalId)
  const [errorMessage, setErrorMessage] = useState<string | null>(() =>
    isValidPalId ? null : 'Invalid pal profile ID.',
  )
  const [palStatus, setPalStatus] = useState<PalStatus>('none')
  const [posts, setPosts] = useState<FeedPost[]>([])

  useEffect(() => {
    if (profileIncomplete || !isValidPalId) {
      return
    }

    let isMounted = true

    petProfileService
      .getPalProfile(numericPalId)
      .then((fetchedPal) => {
        if (!isMounted) return
        setPal(fetchedPal)
        setPosts([
          {
            id: `pal-intro-${fetchedPal.id}`,
            content: `Hi there! I'm ${fetchedPal.name}, a ${fetchedPal.gender.toLowerCase()} ${fetchedPal.breed ? `${fetchedPal.breed} ` : ''}${fetchedPal.species.toLowerCase()}. Let's be pals on PawPilot!`,
            mood: 'Playtime',
            createdAt: 'Recently joined',
            likes: 3,
            liked: false,
            comments: 0,
          },
        ])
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
  }, [numericPalId, isValidPalId, profileIncomplete])

  if (profileIncomplete) {
    return <Navigate to="/create-profile" replace />
  }

  function handleTogglePalStatus() {
    setPalStatus((prev) =>
      prev === 'none'
        ? 'requested'
        : prev === 'requested'
          ? 'connected'
          : 'none',
    )
  }

  function handleToggleLike(postId: string) {
    setPosts((prev) =>
      prev.map((post) =>
        post.id === postId
          ? {
              ...post,
              liked: !post.liked,
              likes: post.liked ? post.likes - 1 : post.likes + 1,
            }
          : post,
      ),
    )
  }

  const handle = pal
    ? pal.name.toLowerCase().replace(/[^a-z0-9]+/g, '') || `pet${pal.id}`
    : ''
  const ageLabel = pal ? formatAge(pal.date_of_birth) : null
  const isOwnPet = Boolean(pal && user && pal.user_id === user.id)
  const totalPawsCount = posts.reduce((sum, post) => sum + post.likes, 0)

  return (
    <div className="min-h-screen bg-slate-50">
      <PetProfileHeader title={pal ? pal.name : 'Pal Profile'} />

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
              postsCount={posts.length}
              palsCount={palStatus === 'connected' ? 1 : 0}
              pawsCount={totalPawsCount}
              actionSlot={
                isOwnPet ? (
                  <Link
                    to={`/pets/${pal.id}`}
                    className="inline-flex items-center rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700"
                  >
                    Open my dashboard
                  </Link>
                ) : (
                  <AddPalButton
                    status={palStatus}
                    onClick={handleTogglePalStatus}
                  />
                )
              }
            />

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
              <aside className="space-y-4">
                <PetAboutCard
                  pet={pal}
                  ownerName={pal.user?.name ?? 'PawPilot Member'}
                />
              </aside>

              <div className="space-y-4 lg:col-span-2">
                {posts.map((post) => (
                  <FeedPostCard
                    key={post.id}
                    post={post}
                    petName={pal.name}
                    petSpecies={pal.species}
                    handle={handle}
                    onToggleLike={handleToggleLike}
                  />
                ))}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}

