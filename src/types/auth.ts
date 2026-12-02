export interface User {
  id: number
  name: string
  email: string
  email_verified_at: string | null
  google_id?: string | null
  created_at?: string
  updated_at?: string
}

export interface AuthResponse {
  message: string
  user: User
  token: string
  token_type: string
}

export interface LoginPayload {
  email: string
  password: string
  device_name?: string
}

export interface RegisterPayload {
  name: string
  email: string
  password: string
  password_confirmation: string
  device_name?: string
}

export interface CreateProfilePayload {
  first_name: string
  last_name: string
  phone_number?: string
  address?: string
}

export interface ChangePasswordPayload {
  current_password: string
  password: string
  password_confirmation: string
}

export interface ForgotPasswordPayload {
  email: string
}

export interface ResetPasswordPayload {
  token: string
  email: string
  password: string
  password_confirmation: string
}

export interface ValidationErrors {
  [field: string]: string[]
}

export interface ApiErrorResponse {
  message?: string
  errors?: ValidationErrors
  code?: string
}

