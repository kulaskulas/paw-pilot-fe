import { createElement, lazy } from 'react'
import type { RouteObject } from 'react-router'

const HomePage = lazy(() =>
  import('../pages/HomePage').then((m) => ({ default: m.HomePage })),
)
const CreateProfilePage = lazy(() =>
  import('../pages/profile/CreateProfilePage').then((m) => ({
    default: m.CreateProfilePage,
  })),
)

export const profileRoutes: RouteObject[] = [
  { path: '/', element: createElement(HomePage) },
  { path: '/create-profile', element: createElement(CreateProfilePage) },
]

