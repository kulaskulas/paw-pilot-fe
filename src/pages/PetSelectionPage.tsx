import { useEffect, useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router'
import axios from 'axios'
import { Plus } from 'lucide-react'
import { PetProfileHeader } from '../components/PetProfileHeader'
import { PetProfileCard } from '../components/pet'
import { Alert } from '../components/ui'
import { useAuth } from '../context/useAuth'
import { petProfileService } from '../services/petProfileService'
import type { ApiErrorResponse } from '../types/auth'
import type { PetProfile } from '../types/pet'

const AVATAR_GRADIENTS = [
  'from-emerald-500 to-teal-600',
  'from-indigo-500 to-violet-600',
  'from-amber-500 to-orange-600',
  'from-rose-500 to-pink-600',
  'from-sky-500 to-blue-600',
]

export function PetSelectionPage() {
  const { profileIncomplete } = useAuth()
  const navigate = useNavigate()

  const [pets, setPets] = useState<PetProfile[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [selectingPetId, setSelectingPetId] = useState<number | null>(null)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  useEffect(() => {
    if (profileIncomplete) {
      return
    }

    let isMounted = true

    petProfileService
      .getPetProfiles()
      .then((fetchedPets) => {
        if (!isMounted) return
        setPets(fetchedPets)
      })
      .catch((error: unknown) => {
        if (!isMounted) return
        if (axios.isAxiosError<ApiErrorResponse>(error)) {
          setErrorMessage(
            error.response?.data?.message || 'Unable to load your pets.',
          )
        } else {
          setErrorMessage('An unexpected error occurred while loading pets.')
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
  }, [profileIncomplete])

  if (profileIncomplete) {
    return <Navigate to="/create-profile" replace />
  }

  async function handleSelectPet(pet: PetProfile) {
    setErrorMessage(null)
    setSelectingPetId(pet.id)

    try {
      await petProfileService.selectPetProfile(pet.id)
      navigate(`/pets/${pet.id}`)
    } catch (error: unknown) {
      if (axios.isAxiosError<ApiErrorResponse>(error)) {
        setErrorMessage(
          error.response?.data?.message || 'Unable to select pet profile.',
        )
      } else {
        setErrorMessage('An unexpected error occurred while selecting pet.')
      }
    } finally {
      setSelectingPetId(null)
    }
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <PetProfileHeader title="Select a Pet" showSwitchPet={false} />

      <main className="mx-auto max-w-5xl px-4 py-10">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">
            Who&apos;s pawing today?
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Select a pet profile to view their feed, posts, and updates
          </p>
        </div>

        {errorMessage && (
          <Alert variant="error" className="mx-auto mb-6 max-w-md text-center">
            {errorMessage}
          </Alert>
        )}

        {isLoading ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="h-56 animate-pulse rounded-2xl border border-slate-200 bg-white p-6"
              />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {pets.map((pet, index) => (
              <PetProfileCard
                key={pet.id}
                pet={pet}
                gradientClass={
                  AVATAR_GRADIENTS[index % AVATAR_GRADIENTS.length]
                }
                isSelecting={selectingPetId === pet.id}
                disabled={selectingPetId !== null}
                onSelect={handleSelectPet}
              />
            ))}

            <Link
              to="/pet-profile/create"
              className="flex min-h-56 flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-white/60 p-6 text-center transition hover:border-emerald-400 hover:bg-emerald-50/40"
            >
              <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-600">
                <Plus className="h-7 w-7" />
              </div>
              <span className="text-base font-semibold text-slate-900">
                Add a new pet
              </span>
              <span className="mt-1 text-xs text-slate-500">
                Create another pet profile
              </span>
            </Link>
          </div>
        )}
      </main>
    </div>
  )
}
