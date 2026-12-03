import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import axios from 'axios'
import { PawPrint } from 'lucide-react'
import { useAuth } from '../../context/useAuth'
import type { ApiErrorResponse } from '../../types/auth'

export function GoogleCallbackPage() {
  const [searchParams] = useSearchParams()
  const { loginWithGoogleCode } = useAuth()
  const navigate = useNavigate()
  const hasExchanged = useRef(false)

  const code = searchParams.get('code')
  const [errorMessage, setErrorMessage] = useState<string | null>(() =>
    code ? null : 'Missing Google authorization code. Please try again.',
  )

  useEffect(() => {
    if (!code || hasExchanged.current) {
      return
    }
    hasExchanged.current = true

    loginWithGoogleCode(code)
      .then(() => {
        navigate('/', { replace: true })
      })
      .catch((error: unknown) => {
        if (axios.isAxiosError<ApiErrorResponse>(error)) {
          setErrorMessage(
            error.response?.data?.message ||
              'Failed to complete Google sign-in. Please try again.',
          )
        } else {
          setErrorMessage('An unexpected error occurred during Google sign-in.')
        }
      })
  }, [code, loginWithGoogleCode, navigate])

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-600 text-white">
          <PawPrint className="h-6 w-6" />
        </div>

        {errorMessage ? (
          <>
            <h1 className="text-xl font-bold text-slate-900">
              Google sign-in failed
            </h1>
            <p className="mt-2 text-sm text-red-600">{errorMessage}</p>
            <Link
              to="/login"
              className="mt-6 inline-flex items-center justify-center rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700"
            >
              Back to sign in
            </Link>
          </>
        ) : (
          <>
            <h1 className="text-xl font-bold text-slate-900">
              Signing you in with Google...
            </h1>
            <p className="mt-2 text-sm text-slate-500">
              Please wait while we finish authenticating your account.
            </p>
          </>
        )}
      </div>
    </div>
  )
}

