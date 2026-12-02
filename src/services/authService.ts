import { api } from '../lib/api'
import type {
  AuthResponse,
  ChangePasswordPayload,
  ForgotPasswordPayload,
  LoginPayload,
  RegisterPayload,
  ResetPasswordPayload,
  User,
} from '../types/auth'

export const authService = {
  async login(payload: LoginPayload): Promise<AuthResponse> {
    const { data } = await api.post<AuthResponse>('/login', {
      ...payload,
      device_name: payload.device_name ?? 'web-browser',
    })
    return data
  },

  async register(payload: RegisterPayload): Promise<AuthResponse> {
    const { data } = await api.post<AuthResponse>('/register', {
      ...payload,
      device_name: payload.device_name ?? 'web-browser',
    })
    return data
  },

  async logout(): Promise<void> {
    await api.post('/logout')
  },

  async fetchUser(): Promise<User> {
    const { data } = await api.get<{ user: User }>('/user')
    return data.user
  },

  async exchangeGoogleCode(code: string): Promise<AuthResponse> {
    const { data } = await api.post<AuthResponse>('/auth/google/exchange', {
      code,
      device_name: 'web-browser',
    })
    return data
  },

  async changePassword(
    payload: ChangePasswordPayload,
  ): Promise<{ message: string }> {
    const { data } = await api.post<{ message: string }>(
      '/change-password',
      payload,
    )
    return data
  },

  async forgotPassword(
    payload: ForgotPasswordPayload,
  ): Promise<{ message: string }> {
    const { data } = await api.post<{ message: string }>(
      '/forgot-password',
      payload,
    )
    return data
  },

  async resetPassword(
    payload: ResetPasswordPayload,
  ): Promise<{ message: string }> {
    const { data } = await api.post<{ message: string }>(
      '/reset-password',
      payload,
    )
    return data
  },
}

