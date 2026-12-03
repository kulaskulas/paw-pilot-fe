import { useState, type FormEvent } from 'react'
import { Navigate, useNavigate } from 'react-router'
import axios from 'axios'
import { CheckCircle2, LogOut, PawPrint } from 'lucide-react'
import { useAuth } from '../../context/useAuth'
import { profileService } from '../../services/profileService'
import type { ApiErrorResponse, ValidationErrors } from '../../types/auth'

function splitFullName(fullName?: string): {
  firstName: string
  lastName: string
} {
  const trimmed = fullName?.trim() ?? ''
  if (!trimmed) {
    return { firstName: '', lastName: '' }
  }

  const parts = trimmed.split(/\s+/)
  return {
    firstName: parts[0] ?? '',
    lastName: parts.slice(1).join(' '),
  }
}

export function CreateProfilePage() {
  const { user, profileIncomplete, refreshUser, logout } = useAuth()
  const navigate = useNavigate()

  const initialName = splitFullName(user?.name)
  const [firstName, setFirstName] = useState(initialName.firstName)
  const [lastName, setLastName] = useState(initialName.lastName)
  const [phoneNumber, setPhoneNumber] = useState('')
  const [address, setAddress] = useState('')
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<ValidationErrors>({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isLoggingOut, setIsLoggingOut] = useState(false)

  if (!profileIncomplete) {
    return <Navigate to="/" replace />
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setErrorMessage(null)
    setFieldErrors({})
    setIsSubmitting(true)

    try {
      await profileService.createProfile({
        first_name: firstName,
        last_name: lastName,
        phone_number: phoneNumber,
        address,
      })
      await refreshUser()
      navigate('/', { replace: true })
    } catch (error: unknown) {
      if (axios.isAxiosError<ApiErrorResponse>(error)) {
        const status = error.response?.status
        const data = error.response?.data

        if (status === 409) {
          await refreshUser()
          navigate('/', { replace: true })
          return
        }

        if (data?.errors) {
          setFieldErrors(data.errors)
        }
        setErrorMessage(
          data?.message || 'Unable to save profile. Please check the form.',
        )
      } else {
        setErrorMessage('An unexpected error occurred. Please try again.')
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  async function handleLogout() {
    setIsLoggingOut(true)
    try {
      await logout()
      navigate('/login', { replace: true })
    } finally {
      setIsLoggingOut(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-600 text-white">
              <PawPrint className="h-5 w-5" />
            </div>
            <span className="text-lg font-bold text-slate-900">PawPilot</span>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            disabled={isLoggingOut}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <LogOut className="h-4 w-4" />
            {isLoggingOut ? 'Signing out...' : 'Sign out'}
          </button>
        </div>
      </header>

      <main className="flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
          <div className="mb-6 text-center">
            <h1 className="text-2xl font-bold text-slate-900">
              Complete your profile
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              {user?.email
                ? `Signed in as ${user.email}. Tell us a bit more about yourself.`
                : 'Tell us a bit more about yourself to finish setting up your account.'}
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
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="first_name"
                  className="mb-1 block text-sm font-medium text-slate-700"
                >
                  First name <span className="text-red-500">*</span>
                </label>
                <input
                  id="first_name"
                  type="text"
                  required
                  maxLength={255}
                  autoComplete="given-name"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  placeholder="Jane"
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
                />
                {fieldErrors.first_name?.[0] && (
                  <p className="mt-1 text-xs text-red-600">
                    {fieldErrors.first_name[0]}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="last_name"
                  className="mb-1 block text-sm font-medium text-slate-700"
                >
                  Last name <span className="text-red-500">*</span>
                </label>
                <input
                  id="last_name"
                  type="text"
                  required
                  maxLength={255}
                  autoComplete="family-name"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  placeholder="Doe"
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
                />
                {fieldErrors.last_name?.[0] && (
                  <p className="mt-1 text-xs text-red-600">
                    {fieldErrors.last_name[0]}
                  </p>
                )}
              </div>
            </div>

            <div>
              <label
                htmlFor="phone_number"
                className="mb-1 block text-sm font-medium text-slate-700"
              >
                Phone number{' '}
                <span className="font-normal text-slate-400">(optional)</span>
              </label>
              <input
                id="phone_number"
                type="tel"
                maxLength={20}
                autoComplete="tel"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                placeholder="+1 555 123 4567"
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
              />
              {fieldErrors.phone_number?.[0] && (
                <p className="mt-1 text-xs text-red-600">
                  {fieldErrors.phone_number[0]}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="address"
                className="mb-1 block text-sm font-medium text-slate-700"
              >
                Address{' '}
                <span className="font-normal text-slate-400">(optional)</span>
              </label>
              <textarea
                id="address"
                rows={3}
                maxLength={500}
                autoComplete="street-address"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="123 Main St, City, State"
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
              />
              {fieldErrors.address?.[0] && (
                <p className="mt-1 text-xs text-red-600">
                  {fieldErrors.address[0]}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <CheckCircle2 className="h-4 w-4" />
              {isSubmitting ? 'Saving profile...' : 'Save profile'}
            </button>
          </form>
        </div>
      </main>
    </div>
  )
}

