import axios from 'axios'
import { create } from 'zustand'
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
import { usePetStore } from './usePetStore'

interface AuthState {
  user: User | null
  token: string | null
  isAuthenticated: boolean
  isLoading: boolean
  profileIncomplete: boolean
  initialize: () => Promise<void>
  refreshUser: () => Promise<void>
  login: (payload: LoginPayload) => Promise<void>
  register: (payload: RegisterPayload) => Promise<void>
  loginWithGoogleCode: (code: string) => Promise<void>
  logout: () => Promise<void>
}

const initialToken = getStoredToken()
const initialUser = getStoredUser<User>()

export const useAuthStore = create<AuthState>((set, get) => ({
  user: initialUser,
  token: initialToken,
  isAuthenticated: Boolean(initialToken),
  isLoading: Boolean(initialToken),
  profileIncomplete: false,

  async initialize() {
    const storedToken = getStoredToken()
    if (!storedToken) {
      set({ isLoading: false })
      return
    }

    await get().refreshUser()
    set({ isLoading: false })
  },

  async refreshUser() {
    try {
      const fetchedUser = await authService.fetchUser()
      setStoredUser(fetchedUser)
      set({
        user: fetchedUser,
        profileIncomplete: false,
      })
    } catch (error: unknown) {
      if (axios.isAxiosError<ApiErrorResponse>(error)) {
        const status = error.response?.status
        const code = error.response?.data?.code

        // GET /api/user is protected by has.profile middleware;
        // 403 PROFILE_INCOMPLETE means the token is valid, just no profile yet.
        if (status === 403 && code === 'PROFILE_INCOMPLETE') {
          set({ profileIncomplete: true })
          return
        }

        if (status === 401) {
          clearStoredAuth()
          usePetStore.getState().reset()
          set({
            token: null,
            user: null,
            isAuthenticated: false,
            profileIncomplete: false,
          })
        }
      }
    }
  },

  async login(payload: LoginPayload) {
    const response = await authService.login(payload)
    setStoredToken(response.token)
    setStoredUser(response.user)
    set({
      token: response.token,
      user: response.user,
      isAuthenticated: true,
    })
    await get().refreshUser()
  },

  async register(payload: RegisterPayload) {
    const response = await authService.register(payload)
    setStoredToken(response.token)
    setStoredUser(response.user)
    set({
      token: response.token,
      user: response.user,
      isAuthenticated: true,
      profileIncomplete: true,
    })
  },

  async loginWithGoogleCode(code: string) {
    const response = await authService.exchangeGoogleCode(code)
    setStoredToken(response.token)
    setStoredUser(response.user)
    set({
      token: response.token,
      user: response.user,
      isAuthenticated: true,
    })
    await get().refreshUser()
  },

  async logout() {
    try {
      await authService.logout()
    } finally {
      clearStoredAuth()
      usePetStore.getState().reset()
      set({
        token: null,
        user: null,
        isAuthenticated: false,
        profileIncomplete: false,
      })
    }
  },
}))

