import { createElement, lazy } from 'react'
import type { RouteObject } from 'react-router'

const LoginPage = lazy(() =>
  import('../pages/auth/LoginPage').then((m) => ({ default: m.LoginPage })),
)
const RegisterPage = lazy(() =>
  import('../pages/auth/RegisterPage').then((m) => ({
    default: m.RegisterPage,
  })),
)
const ForgotPasswordPage = lazy(() =>
  import('../pages/auth/ForgotPasswordPage').then((m) => ({
    default: m.ForgotPasswordPage,
  })),
)
const ResetPasswordPage = lazy(() =>
  import('../pages/auth/ResetPasswordPage').then((m) => ({
    default: m.ResetPasswordPage,
  })),
)
const GoogleCallbackPage = lazy(() =>
  import('../pages/auth/GoogleCallbackPage').then((m) => ({
    default: m.GoogleCallbackPage,
  })),
)
const ChangePasswordPage = lazy(() =>
  import('../pages/auth/ChangePasswordPage').then((m) => ({
    default: m.ChangePasswordPage,
  })),
)

export const guestAuthRoutes: RouteObject[] = [
  { path: '/login', element: createElement(LoginPage) },
  { path: '/register', element: createElement(RegisterPage) },
  { path: '/forgot-password', element: createElement(ForgotPasswordPage) },
  { path: '/reset-password', element: createElement(ResetPasswordPage) },
]

export const publicAuthRoutes: RouteObject[] = [
  { path: '/auth/google/callback', element: createElement(GoogleCallbackPage) },
]

export const protectedAuthRoutes: RouteObject[] = [
  { path: '/change-password', element: createElement(ChangePasswordPage) },
]

