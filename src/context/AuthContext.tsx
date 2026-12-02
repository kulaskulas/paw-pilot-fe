import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import axios from 'axios'
import {
  clearStoredAuth,
  getStoredToken,
  getStoredUser,
  setStoredToken,
  setStoredUser,
} from '../lib/api'
import { authService } from '../services/authService'
import type {
  ApiErrorResponse,
  LoginPayload,
  RegisterPayload,
  User,
} from '../types/auth'
import { AuthContext, type AuthContextValue } from './useAuth'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(() => getStoredToken())
  const [user, setUser] = useState<User | null>(() => getStoredUser<User>())
  const [isLoading, setIsLoading] = useState<boolean>(() =>
    Boolean(getStoredToken()),
  )
  const [profileIncomplete, setProfileIncomplete] = useState<boolean>(false)

  const refreshUser = useCallback(async () => {
    try {
      const fetchedUser = await authService.fetchUser()
      setUser(fetchedUser)
      setStoredUser(fetchedUser)
      setProfileIncomplete(false)
    } catch (error: unknown) {
      if (axios.isAxiosError<ApiErrorResponse>(error)) {
        const status = error.response?.status
        const code = error.response?.data?.code

        // GET /api/user is protected by has.profile middleware;
        // 403 PROFILE_INCOMPLETE means the token is valid, just no profile yet.
        if (status === 403 && code === 'PROFILE_INCOMPLETE') {
          setProfileIncomplete(true)
          return
        }

        if (status === 401) {
          clearStoredAuth()
          setToken(null)
          setUser(null)
          setProfileIncomplete(false)
        }
      }
    }
  }, [])

  useEffect(() => {
    const storedToken = getStoredToken()
    if (!storedToken) {
      return
    }

    let isMounted = true

    authService
      .fetchUser()
      .then((fetchedUser) => {
        if (!isMounted) return
        setUser(fetchedUser)
        setStoredUser(fetchedUser)
        setProfileIncomplete(false)
      })
      .catch((error: unknown) => {
        if (!isMounted) return
        if (axios.isAxiosError<ApiErrorResponse>(error)) {
          const status = error.response?.status
          const code = error.response?.data?.code

          if (status === 403 && code === 'PROFILE_INCOMPLETE') {
            setProfileIncomplete(true)
            return
          }

          if (status === 401) {
            clearStoredAuth()
            setToken(null)
            setUser(null)
            setProfileIncomplete(false)
          }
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
  }, [])

  const login = useCallback(
    async (payload: LoginPayload) => {
      const response = await authService.login(payload)
      setStoredToken(response.token)
      setStoredUser(response.user)
      setToken(response.token)
      setUser(response.user)
      await refreshUser()
    },
    [refreshUser],
  )

  const register = useCallback(async (payload: RegisterPayload) => {
    const response = await authService.register(payload)
    setStoredToken(response.token)
    setStoredUser(response.user)
    setToken(response.token)
    setUser(response.user)
    setProfileIncomplete(true)
  }, [])

  const loginWithGoogleCode = useCallback(
    async (code: string) => {
      const response = await authService.exchangeGoogleCode(code)
      setStoredToken(response.token)
      setStoredUser(response.user)
      setToken(response.token)
      setUser(response.user)
      await refreshUser()
    },
    [refreshUser],
  )

  const logout = useCallback(async () => {
    try {
      await authService.logout()
    } finally {
      clearStoredAuth()
      setToken(null)
      setUser(null)
      setProfileIncomplete(false)
    }
  }, [])

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      token,
      isAuthenticated: Boolean(token),
      isLoading,
      profileIncomplete,
      login,
      register,
      loginWithGoogleCode,
      logout,
      refreshUser,
    }),
    [
      user,
      token,
      isLoading,
      profileIncomplete,
      login,
      register,
      loginWithGoogleCode,
      logout,
      refreshUser,
    ],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
