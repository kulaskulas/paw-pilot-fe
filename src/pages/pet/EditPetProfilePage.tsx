import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router'
import axios from 'axios'
import {
  ArrowLeft,
  Camera,
  Check,
  ImagePlus,
  Loader2,
  Palette,
  Save,
  Trash2,
  X,
} from 'lucide-react'
import { PetProfileHeader } from '../../components/pet'
import { Avatar, Card, MediaLightbox } from '../../components/ui'
import { getPetTheme, PET_THEMES } from '../../config/petThemes'
import { useAuth } from '../../context/useAuth'
import { petProfileService } from '../../services/petProfileService'
import { usePetStore } from '../../store'
import type { ApiErrorResponse, ValidationErrors } from '../../types/auth'
import type { PetProfile, PetThemeId } from '../../types/pet'

const MAX_AVATAR_BYTES = 5 * 1024 * 1024 // 5 MB (matches backend max:5120)
const MAX_COVER_BYTES = 8 * 1024 * 1024 // 8 MB (matches backend max:8192)

export function EditPetProfilePage() {
  const { petId } = useParams<{ petId: string }>()
  const { profileIncomplete } = useAuth()
  const navigate = useNavigate()
  const updatePetInStore = usePetStore((state) => state.updatePetInStore)
  const avatarInputRef = useRef<HTMLInputElement>(null)
  const coverInputRef = useRef<HTMLInputElement>(null)

  const numericPetId = Number(petId)
  const isValidPetId = Number.isInteger(numericPetId) && numericPetId > 0

  const [pet, setPet] = useState<PetProfile | null>(null)
  const [isLoading, setIsLoading] = useState(isValidPetId)
  const [loadError, setLoadError] = useState<string | null>(() =>
    isValidPetId ? null : 'Invalid pet profile ID.',
  )

  const [name, setName] = useState('')
  const [species, setSpecies] = useState('')
  const [breed, setBreed] = useState('')
  const [gender, setGender] = useState('')
  const [dateOfBirth, setDateOfBirth] = useState('')
  const [theme, setTheme] = useState<PetThemeId>('emerald')

  const [profilePicture, setProfilePicture] = useState<File | null>(null)
  const [avatarPreviewUrl, setAvatarPreviewUrl] = useState<string | null>(null)

  const [coverPhoto, setCoverPhoto] = useState<File | null>(null)
  const [coverPreviewUrl, setCoverPreviewUrl] = useState<string | null>(null)
  const [removeCoverPhoto, setRemoveCoverPhoto] = useState(false)

  const [lightboxImage, setLightboxImage] = useState<{
    id: string
    url: string
    name: string
  } | null>(null)

  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<ValidationErrors>({})
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    if (profileIncomplete || !isValidPetId) {
      return
    }

    let isMounted = true

    petProfileService
      .getPetProfile(numericPetId)
      .then((fetchedPet) => {
        if (!isMounted) return
        setPet(fetchedPet)
        setName(fetchedPet.name)
        setSpecies(fetchedPet.species)
        setBreed(fetchedPet.breed ?? '')
        setGender(fetchedPet.gender)
        setDateOfBirth(
          fetchedPet.date_of_birth
            ? fetchedPet.date_of_birth.slice(0, 10)
            : '',
        )
        setTheme(fetchedPet.theme ?? 'emerald')
      })
      .catch((error: unknown) => {
        if (!isMounted) return
        if (axios.isAxiosError<ApiErrorResponse>(error)) {
          setLoadError(
            error.response?.data?.message || 'Pet profile not found.',
          )
        } else {
          setLoadError('Unable to load pet profile.')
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
  }, [numericPetId, isValidPetId, profileIncomplete])

  useEffect(() => {
    return () => {
      if (avatarPreviewUrl) {
        URL.revokeObjectURL(avatarPreviewUrl)
      }
    }
  }, [avatarPreviewUrl])

  useEffect(() => {
    return () => {
      if (coverPreviewUrl) {
        URL.revokeObjectURL(coverPreviewUrl)
      }
    }
  }, [coverPreviewUrl])

  if (profileIncomplete) {
    return <Navigate to="/create-profile" replace />
  }

  function handleAvatarChange(event: ChangeEvent<HTMLInputElement>) {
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
    if (avatarPreviewUrl) {
      URL.revokeObjectURL(avatarPreviewUrl)
    }
    setProfilePicture(file)
    setAvatarPreviewUrl(URL.createObjectURL(file))
  }

  function handleCancelNewAvatar() {
    if (avatarPreviewUrl) {
      URL.revokeObjectURL(avatarPreviewUrl)
    }
    setProfilePicture(null)
    setAvatarPreviewUrl(null)
  }

  function handleCoverChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return

    if (!file.type.startsWith('image/')) {
      setErrorMessage(
        'Please select a valid cover image (JPG, PNG, WEBP, GIF).',
      )
      return
    }

    if (file.size > MAX_COVER_BYTES) {
      setErrorMessage('Cover photo must be 8 MB or smaller.')
      return
    }

    setErrorMessage(null)
    if (coverPreviewUrl) {
      URL.revokeObjectURL(coverPreviewUrl)
    }
    setCoverPhoto(file)
    setCoverPreviewUrl(URL.createObjectURL(file))
    setRemoveCoverPhoto(false)
  }

  function handleRemoveCover() {
    if (coverPreviewUrl) {
      URL.revokeObjectURL(coverPreviewUrl)
    }
    setCoverPhoto(null)
    setCoverPreviewUrl(null)
    setRemoveCoverPhoto(true)
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!pet) return

    setErrorMessage(null)
    setFieldErrors({})
    setIsSubmitting(true)

    try {
      const response = await petProfileService.updatePetProfile(pet.id, {
        name,
        species,
        breed,
        gender,
        date_of_birth: dateOfBirth,
        profile_picture: profilePicture,
        cover_photo: coverPhoto,
        remove_cover_photo: removeCoverPhoto && !coverPhoto,
        theme,
      })
      updatePetInStore(response.pet)
      navigate(`/pets/${pet.id}/profile`, { replace: true })
    } catch (error: unknown) {
      if (axios.isAxiosError<ApiErrorResponse>(error)) {
        const data = error.response?.data
        if (data?.errors) {
          setFieldErrors(data.errors)
        }
        setErrorMessage(
          data?.message ||
            'Unable to update pet profile. Please check the form.',
        )
      } else {
        setErrorMessage('An unexpected error occurred. Please try again.')
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  const activeTheme = getPetTheme(theme)
  const displayedAvatarUrl =
    avatarPreviewUrl ?? pet?.profile_picture_url ?? null
  const displayedCoverUrl =
    coverPreviewUrl ?? (removeCoverPhoto ? null : (pet?.cover_photo_url ?? null))

  return (
    <div className={`min-h-screen transition-colors ${activeTheme.pageBg}`}>
      <PetProfileHeader
        title="Edit Pet Profile"
        subtitle={pet ? `Customize ${pet.name}'s profile and theme` : undefined}
        themeId={theme}
      />

      <main className="mx-auto max-w-2xl px-4 py-8">
        <Link
          to={pet ? `/pets/${pet.id}/profile` : '/pets'}
          className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 transition hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to profile
        </Link>

        {isLoading ? (
          <div className="h-96 animate-pulse rounded-2xl border border-slate-200 bg-white" />
        ) : loadError || !pet ? (
          <Card padding="lg" className="text-center shadow-sm">
            <p className="text-sm text-red-600">
              {loadError || 'Pet profile not found.'}
            </p>
            <Link
              to="/pets"
              className="mt-4 inline-flex items-center justify-center rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700"
            >
              Back to pet selection
            </Link>
          </Card>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Live Cover + Avatar Preview Card */}
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="relative h-40 sm:h-48">
                {displayedCoverUrl ? (
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxImage({
                        id: `edit-cover-${pet.id}`,
                        url: displayedCoverUrl,
                        name: `${name || pet.name}'s cover photo`,
                      })
                    }
                    aria-label="Preview cover photo"
                    className="group block h-full w-full cursor-zoom-in overflow-hidden bg-slate-200 focus:outline-none"
                  >
                    <img
                      src={displayedCoverUrl}
                      alt="Cover preview"
                      className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.02]"
                    />
                  </button>
                ) : (
                  <div
                    className={`h-full w-full bg-gradient-to-r transition-all ${activeTheme.bannerGradient}`}
                  />
                )}

                <input
                  ref={coverInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  onChange={handleCoverChange}
                  className="hidden"
                />

                <div className="absolute top-3 right-3 z-20 flex items-center gap-2">
                  {displayedCoverUrl && (
                    <button
                      type="button"
                      onClick={handleRemoveCover}
                      disabled={isSubmitting}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-slate-900/75 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-xs transition hover:bg-slate-900 disabled:opacity-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Remove
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => coverInputRef.current?.click()}
                    disabled={isSubmitting}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-white/95 px-3 py-1.5 text-xs font-semibold text-slate-800 shadow-xs backdrop-blur-xs transition hover:bg-white disabled:opacity-50"
                  >
                    <ImagePlus className="h-3.5 w-3.5 text-emerald-600" />
                    {displayedCoverUrl ? 'Change cover' : 'Add cover photo'}
                  </button>
                </div>
              </div>

              <div className="px-6 pb-6">
                <div className="relative z-10 -mt-12 flex flex-wrap items-end justify-between gap-4">
                  <div className="flex items-end gap-4">
                    <div className="relative">
                      {displayedAvatarUrl ? (
                        <button
                          type="button"
                          onClick={() =>
                            setLightboxImage({
                              id: `edit-avatar-${pet.id}`,
                              url: displayedAvatarUrl,
                              name: `${name || pet.name}'s profile picture`,
                            })
                          }
                          aria-label="Preview profile picture"
                          className="group cursor-zoom-in rounded-2xl focus:ring-2 focus:ring-emerald-500/40 focus:outline-none"
                        >
                          <Avatar
                            name={name || pet.name}
                            src={displayedAvatarUrl}
                            size="xl"
                            shape="rounded"
                            colorClass={`border-4 border-white ${activeTheme.avatarBg} text-white shadow-md transition duration-200 group-hover:scale-[1.03]`}
                          />
                        </button>
                      ) : (
                        <Avatar
                          name={name || pet.name}
                          src={displayedAvatarUrl}
                          size="xl"
                          shape="rounded"
                          colorClass={`border-4 border-white ${activeTheme.avatarBg} text-white shadow-md`}
                        />
                      )}
                      {avatarPreviewUrl && (
                        <button
                          type="button"
                          onClick={handleCancelNewAvatar}
                          aria-label="Discard new profile photo"
                          className="absolute -top-2 -right-2 flex h-6 w-6 items-center justify-center rounded-full bg-slate-900/80 text-white transition hover:bg-slate-900"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>

                    <div className="pt-2">
                      <h1 className="text-xl font-bold text-slate-900">
                        {name || pet.name}
                      </h1>
                      <p className="text-xs text-slate-500">
                        Cover up to 8 MB &bull; Avatar up to 5 MB
                      </p>
                    </div>
                  </div>

                  <input
                    ref={avatarInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    onChange={handleAvatarChange}
                    className="hidden"
                  />

                  <button
                    type="button"
                    onClick={() => avatarInputRef.current?.click()}
                    disabled={isSubmitting}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
                  >
                    <Camera className="h-3.5 w-3.5 text-emerald-600" />
                    {displayedAvatarUrl ? 'Change avatar' : 'Upload avatar'}
                  </button>
                </div>

                {(fieldErrors.profile_picture?.[0] ||
                  fieldErrors.cover_photo?.[0]) && (
                  <div className="mt-3 space-y-1 text-xs text-red-600">
                    {fieldErrors.profile_picture?.[0] && (
                      <p>{fieldErrors.profile_picture[0]}</p>
                    )}
                    {fieldErrors.cover_photo?.[0] && (
                      <p>{fieldErrors.cover_photo[0]}</p>
                    )}
                  </div>
                )}
              </div>
            </div>

            {errorMessage && (
              <div
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
              >
                {errorMessage}
              </div>
            )}

            {/* Dashboard Theme Picker */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="mb-4 flex items-center gap-2">
                <Palette className="h-5 w-5 text-slate-700" />
                <div>
                  <h2 className="text-base font-bold text-slate-900">
                    Dashboard Theme
                  </h2>
                  <p className="text-xs text-slate-500">
                    Personalize the colors of {name || pet.name}&apos;s feed and
                    profile
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {PET_THEMES.map((option) => {
                  const isSelected = theme === option.id
                  return (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => setTheme(option.id)}
                      aria-pressed={isSelected}
                      className={`group relative flex flex-col overflow-hidden rounded-xl border p-2.5 text-left transition ${
                        isSelected
                          ? `border-transparent ring-2 ${option.ringClass} bg-slate-50`
                          : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50/60'
                      }`}
                    >
                      <div
                        className={`h-10 w-full rounded-lg bg-gradient-to-r ${option.swatchGradient}`}
                      />
                      <div className="mt-2 flex items-center justify-between gap-1">
                        <div>
                          <p className="text-sm font-semibold text-slate-900">
                            {option.label}
                          </p>
                          <p className="text-[11px] text-slate-500">
                            {option.description}
                          </p>
                        </div>
                        {isSelected && (
                          <span
                            className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${option.brandBg} text-white`}
                          >
                            <Check className="h-3 w-3" />
                          </span>
                        )}
                      </div>
                    </button>
                  )
                })}
              </div>

              {fieldErrors.theme?.[0] && (
                <p className="mt-2 text-xs text-red-600">
                  {fieldErrors.theme[0]}
                </p>
              )}
            </div>

            {/* Pet Details Form */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="mb-4 text-base font-bold text-slate-900">
                Pet Details
              </h2>

              <div className="space-y-4">
                <div>
                  <label
                    htmlFor="edit_pet_name"
                    className="mb-1 block text-sm font-medium text-slate-700"
                  >
                    Pet name <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="edit_pet_name"
                    type="text"
                    required
                    maxLength={50}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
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
                      htmlFor="edit_species"
                      className="mb-1 block text-sm font-medium text-slate-700"
                    >
                      Species <span className="text-red-500">*</span>
                    </label>
                    <input
                      id="edit_species"
                      type="text"
                      required
                      maxLength={20}
                      value={species}
                      onChange={(e) => setSpecies(e.target.value)}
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
                      htmlFor="edit_gender"
                      className="mb-1 block text-sm font-medium text-slate-700"
                    >
                      Gender <span className="text-red-500">*</span>
                    </label>
                    <select
                      id="edit_gender"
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

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="edit_breed"
                      className="mb-1 block text-sm font-medium text-slate-700"
                    >
                      Breed{' '}
                      <span className="font-normal text-slate-400">
                        (optional)
                      </span>
                    </label>
                    <input
                      id="edit_breed"
                      type="text"
                      maxLength={50}
                      value={breed}
                      onChange={(e) => setBreed(e.target.value)}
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
                      htmlFor="edit_date_of_birth"
                      className="mb-1 block text-sm font-medium text-slate-700"
                    >
                      Date of birth{' '}
                      <span className="font-normal text-slate-400">
                        (optional)
                      </span>
                    </label>
                    <input
                      id="edit_date_of_birth"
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
                </div>
              </div>

              <div className="mt-6 flex items-center gap-3">
                <Link
                  to={`/pets/${pet.id}/profile`}
                  className="flex flex-1 items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                >
                  Cancel
                </Link>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className={`flex flex-1 items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold text-white transition disabled:cursor-not-allowed disabled:opacity-60 ${activeTheme.brandBg} ${activeTheme.brandHoverBg}`}
                >
                  {isSubmitting ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Save className="h-4 w-4" />
                  )}
                  {isSubmitting ? 'Saving...' : 'Save changes'}
                </button>
              </div>
            </div>
          </form>
        )}
      </main>

      {lightboxImage && (
        <MediaLightbox
          media={[
            {
              id: lightboxImage.id,
              url: lightboxImage.url,
              type: 'image',
              name: lightboxImage.name,
            },
          ]}
          currentIndex={0}
          onClose={() => setLightboxImage(null)}
          onChangeIndex={() => undefined}
        />
      )}
    </div>
  )
}
