import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from 'react'
import { Navigate, useNavigate } from 'react-router'
import axios from 'axios'
import { Camera, PawPrint, X } from 'lucide-react'
import { PetProfileHeader } from '../../components/pet'
import { Avatar } from '../../components/ui'
import { useAuth } from '../../context/useAuth'
import { petProfileService } from '../../services/petProfileService'
import type { ApiErrorResponse, ValidationErrors } from '../../types/auth'

const MAX_AVATAR_BYTES = 5 * 1024 * 1024 // 5 MB (matches backend max:5120)

export function CreatePetProfilePage() {
  const { profileIncomplete } = useAuth()
  const navigate = useNavigate()
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [name, setName] = useState('')
  const [species, setSpecies] = useState('')
  const [breed, setBreed] = useState('')
  const [gender, setGender] = useState('')
  const [dateOfBirth, setDateOfBirth] = useState('')
  const [profilePicture, setProfilePicture] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<ValidationErrors>({})
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl)
      }
    }
  }, [previewUrl])

  if (profileIncomplete) {
    return <Navigate to="/create-profile" replace />
  }

  function handlePictureChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return

    if (!file.type.startsWith('image/')) {
      setErrorMessage('Please select a valid image file (JPG, PNG, WEBP, GIF).')
      return
    }

    if (file.size > MAX_AVATAR_BYTES) {
      setErrorMessage('Profile picture must be 5 MB or smaller.')
      return
    }

    setErrorMessage(null)
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl)
    }
    setProfilePicture(file)
    setPreviewUrl(URL.createObjectURL(file))
  }

  function handleRemovePicture() {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl)
    }
    setProfilePicture(null)
    setPreviewUrl(null)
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
        profile_picture: profilePicture,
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
            <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-slate-200 bg-slate-50/70 p-4">
              <div className="relative">
                <Avatar
                  name={name || 'P'}
                  src={previewUrl}
                  size="xl"
                  shape="rounded"
                  colorClass="bg-emerald-600 text-white shadow-sm"
                />
                {previewUrl && (
                  <button
                    type="button"
                    onClick={handleRemovePicture}
                    aria-label="Remove selected photo"
                    className="absolute -top-2 -right-2 flex h-6 w-6 items-center justify-center rounded-full bg-slate-900/80 text-white transition hover:bg-slate-900"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                onChange={handlePictureChange}
                className="hidden"
              />

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={isSubmitting}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
              >
                <Camera className="h-3.5 w-3.5 text-emerald-600" />
                {previewUrl ? 'Change photo' : 'Upload pet photo (optional)'}
              </button>
              <p className="text-[11px] text-slate-400">
                JPG, PNG, WEBP, or GIF up to 5 MB
              </p>
              {fieldErrors.profile_picture?.[0] && (
                <p className="text-xs text-red-600">
                  {fieldErrors.profile_picture[0]}
                </p>
              )}
            </div>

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

