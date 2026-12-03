import { Suspense } from 'react'
import { Navigate, useRoutes, type RouteObject } from 'react-router'
import { GuestRoute, ProtectedRoute } from '../components/auth'
import {
  guestAuthRoutes,
  protectedAuthRoutes,
  publicAuthRoutes,
} from './authRoutes'
import { petRoutes } from './petRoutes'
import { profileRoutes } from './profileRoutes'

const routes: RouteObject[] = [
  {
    element: <GuestRoute />,
    children: guestAuthRoutes,
  },
  ...publicAuthRoutes,
  {
    element: <ProtectedRoute />,
    children: [...profileRoutes, ...petRoutes, ...protectedAuthRoutes],
  },
  {
    path: '*',
    element: <Navigate to="/" replace />,
  },
]

function PageLoader() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 text-sm text-slate-500">
      Loading...
    </div>
  )
}

export function AppRouter() {
  const element = useRoutes(routes)

  return <Suspense fallback={<PageLoader />}>{element}</Suspense>
}
