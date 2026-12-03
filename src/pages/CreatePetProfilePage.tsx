import { useState, type FormEvent } from 'react'
import { Navigate, useNavigate } from 'react-router'
import axios from 'axios'
import { PawPrint } from 'lucide-react'
import { PetProfileHeader } from '../components/PetProfileHeader'
import { useAuth } from '../context/useAuth'
import { petProfileService } from '../services/petProfileService'
import type { ApiErrorResponse, ValidationErrors } from '../types/auth'

export function CreatePetProfilePage() {
  const { profileIncomplete } = useAuth()
  const navigate = useNavigate()

  const [name, setName] = useState('')
  const [species, setSpecies] = useState('')
  const [breed, setBreed] = useState('')
  const [gender, setGender] = useState('')
  const [dateOfBirth, setDateOfBirth] = useState('')
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<ValidationErrors>({})
  const [isSubmitting, setIsSubmitting] = useState(false)

  if (profileIncomplete) {
    return <Navigate to="/create-profile" replace />
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setErrorMessage(null)
    setFieldErrors({})
    setIsSubmitting(true)

    try {
      const response = await petProfileService.createPetProfile({
        name,
        species,
        breed,
        gender,
        date_of_birth: dateOfBirth,
      })
      navigate(`/pets/${response.pet.id}`, { replace: true })
    } catch (error: unknown) {
      if (axios.isAxiosError<ApiErrorResponse>(error)) {
        const data = error.response?.data
        if (data?.errors) {
          setFieldErrors(data.errors)
        }
        setErrorMessage(
          data?.message || 'Unable to create pet profile. Please check the form.',
        )
      } else {
        setErrorMessage('An unexpected error occurred. Please try again.')
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <PetProfileHeader
        title="Pet Profile"
        subtitle="Add a new pet to your PawPilot account"
      />

      <main className="mx-auto max-w-lg px-4 py-10">
        <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
          <div className="mb-6 flex flex-col items-center text-center">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600">
              <PawPrint className="h-6 w-6" />
            </div>
            <h1 className="text-2xl font-bold text-slate-900">
              Create pet profile
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Enter your pet&apos;s information below
            </p>
          </div>

          {errorMessage && (
            <div
              role="alert"
              className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
            >
              {errorMessage}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="pet_name"
                className="mb-1 block text-sm font-medium text-slate-700"
              >
                Pet name <span className="text-red-500">*</span>
              </label>
              <input
                id="pet_name"
                type="text"
                required
                maxLength={50}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Buddy"
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 focus:outline-none"
              />
              {fieldErrors.name?.[0] && (
                <p className="mt-1 text-xs text-red-600">
                  {fieldErrors.name[0]}
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="species"
                  className="mb-1 block text-sm font-medium text-slate-700"
                >
                  Species <span className="text-red-500">*</span>
                </label>
                <input
                  id="species"
                  type="text"
                  required
                  maxLength={20}
                  value={species}
                  onChange={(e) => setSpecies(e.target.value)}
                  placeholder="e.g. Dog, Cat"
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 focus:outline-none"
                />
                {fieldErrors.species?.[0] && (
                  <p className="mt-1 text-xs text-red-600">
                    {fieldErrors.species[0]}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="gender"
                  className="mb-1 block text-sm font-medium text-slate-700"
                >
                  Gender <span className="text-red-500">*</span>
                </label>
                <select
                  id="gender"
                  required
                  value={gender}
                  onChange={(e) => setGender(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 focus:outline-none"
                >
                  <option value="" disabled>
                    Select gender
                  </option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Unknown">Unknown</option>
                </select>
                {fieldErrors.gender?.[0] && (
                  <p className="mt-1 text-xs text-red-600">
                    {fieldErrors.gender[0]}
                  </p>
                )}
              </div>
            </div>

            <div>
              <label
                htmlFor="breed"
                className="mb-1 block text-sm font-medium text-slate-700"
              >
                Breed{' '}
                <span className="font-normal text-slate-400">(optional)</span>
              </label>
              <input
                id="breed"
                type="text"
                maxLength={50}
                value={breed}
                onChange={(e) => setBreed(e.target.value)}
                placeholder="e.g. Golden Retriever"
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 focus:outline-none"
              />
              {fieldErrors.breed?.[0] && (
                <p className="mt-1 text-xs text-red-600">
                  {fieldErrors.breed[0]}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="date_of_birth"
                className="mb-1 block text-sm font-medium text-slate-700"
              >
                Date of birth{' '}
                <span className="font-normal text-slate-400">(optional)</span>
              </label>
              <input
                id="date_of_birth"
                type="date"
                value={dateOfBirth}
                onChange={(e) => setDateOfBirth(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 focus:outline-none"
              />
              {fieldErrors.date_of_birth?.[0] && (
                <p className="mt-1 text-xs text-red-600">
                  {fieldErrors.date_of_birth[0]}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <PawPrint className="h-4 w-4" />
              {isSubmitting ? 'Saving pet profile...' : 'Save pet profile'}
            </button>
          </form>
        </div>
      </main>
    </div>
  )
}

