import axios from 'axios'

const TOKEN_STORAGE_KEY = 'pawpilot_auth_token'
const USER_STORAGE_KEY = 'pawpilot_auth_user'

export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api'

export const BACKEND_URL =
  import.meta.env.VITE_BACKEND_URL || API_BASE_URL.replace(/\/api\/?$/, '')

export function getStoredToken(): string | null {
  return localStorage.getItem(TOKEN_STORAGE_KEY)
}

export function setStoredToken(token: string): void {
  localStorage.setItem(TOKEN_STORAGE_KEY, token)
}

export function clearStoredAuth(): void {
  localStorage.removeItem(TOKEN_STORAGE_KEY)
  localStorage.removeItem(USER_STORAGE_KEY)
}

export function getStoredUser<T>(): T | null {
  const raw = localStorage.getItem(USER_STORAGE_KEY)
  if (!raw) return null
  try {
    return JSON.parse(raw) as T
  } catch {
    localStorage.removeItem(USER_STORAGE_KEY)
    return null
  }
}

export function setStoredUser<T>(user: T): void {
  localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user))
}

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
})

api.interceptors.request.use((config) => {
  const token = getStoredToken()
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

