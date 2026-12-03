import { useEffect, useState } from 'react'
import { Link, Navigate, useParams } from 'react-router'
import axios from 'axios'
import { PetProfileHeader } from '../components/PetProfileHeader'
import {
  FeedPostCard,
  PalsSuggestionsCard,
  PetAboutCard,
  PetHeroCard,
  PostComposerCard,
} from '../components/pet'
import { Card } from '../components/ui'
import { useAuth } from '../context/useAuth'
import { petProfileService } from '../services/petProfileService'
import type { ApiErrorResponse } from '../types/auth'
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

export function PetDashboardPage() {
  const { petId } = useParams<{ petId: string }>()
  const { user, profileIncomplete } = useAuth()

  const numericPetId = Number(petId)
  const isValidPetId = Number.isInteger(numericPetId) && numericPetId > 0

  const [pet, setPet] = useState<PetProfile | null>(null)
  const [isLoading, setIsLoading] = useState(isValidPetId)
  const [errorMessage, setErrorMessage] = useState<string | null>(() =>
    isValidPetId ? null : 'Invalid pet profile ID.',
  )
  const [posts, setPosts] = useState<FeedPost[]>([])
  const [suggestedPals, setSuggestedPals] = useState<SearchablePal[]>([])
  const [isLoadingPals, setIsLoadingPals] = useState(isValidPetId)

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
          await petProfileService.selectPetProfile(fetchedPet.id)
        }

        const fetchedPals = await petProfileService.getPalSuggestions()

        if (!isMounted) return
        setPet({ ...fetchedPet, is_selected: true })
        setSuggestedPals(
          fetchedPals.map((pal, index) => ({
            id: pal.id,
            name: pal.name,
            species: pal.species,
            breed: pal.breed,
            avatarColor: PAL_AVATAR_COLORS[index % PAL_AVATAR_COLORS.length],
            status: 'none',
          })),
        )
        setPosts([
          {
            id: `welcome-${fetchedPet.id}`,
            content: `Hello PawPilot! I'm ${fetchedPet.name}, a ${fetchedPet.gender.toLowerCase()} ${fetchedPet.breed ? `${fetchedPet.breed} ` : ''}${fetchedPet.species.toLowerCase()}. Excited to share my daily adventures here!`,
            mood: 'Playtime',
            createdAt: 'Just now',
            likes: 1,
            liked: false,
            comments: 0,
          },
        ])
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
          setIsLoadingPals(false)
        }
      })

    return () => {
      isMounted = false
    }
  }, [numericPetId, isValidPetId, profileIncomplete])

  if (profileIncomplete) {
    return <Navigate to="/create-profile" replace />
  }

  function handlePublishPost(content: string, mood: string) {
    const newPost: FeedPost = {
      id: `${Date.now()}`,
      content,
      mood,
      createdAt: 'Just now',
      likes: 0,
      liked: false,
      comments: 0,
    }
    setPosts((prev) => [newPost, ...prev])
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

  function handleTogglePal(palId: number) {
    setSuggestedPals((prev) =>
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

  const connectedPalsCount = suggestedPals.filter(
    (pal) => pal.status === 'connected',
  ).length
  const totalPawsCount = posts.reduce((sum, post) => sum + post.likes, 0)

  const handle = pet
    ? pet.name.toLowerCase().replace(/[^a-z0-9]+/g, '') || `pet${pet.id}`
    : ''
  const ageLabel = pet ? formatAge(pet.date_of_birth) : null

  return (
    <div className="min-h-screen bg-slate-50">
      <PetProfileHeader
        title={pet ? `${pet.name}'s Feed` : 'Pet Dashboard'}
        searchablePals={suggestedPals}
        onTogglePal={handleTogglePal}
      />

      <main className="mx-auto max-w-5xl px-4 py-8">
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
              postsCount={posts.length}
              palsCount={connectedPalsCount}
              pawsCount={totalPawsCount}
              showAddPalAction={user?.id !== pet.user_id}
            />

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
              <aside className="space-y-4">
                <PetAboutCard pet={pet} ownerName={user?.name} />
                <PalsSuggestionsCard
                  petName={pet.name}
                  petSpecies={pet.species}
                  pals={suggestedPals}
                  connectedCount={connectedPalsCount}
                  isLoading={isLoadingPals}
                  onTogglePal={handleTogglePal}
                />
              </aside>

              <div className="space-y-5 lg:col-span-2">
                <PostComposerCard
                  petName={pet.name}
                  onPublish={handlePublishPost}
                />

                <div className="space-y-4">
                  {posts.map((post) => (
                    <FeedPostCard
                      key={post.id}
                      post={post}
                      petName={pet.name}
                      petSpecies={pet.species}
                      handle={handle}
                      onToggleLike={handleToggleLike}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
