import { createElement, lazy } from 'react'
import type { RouteObject } from 'react-router'

const PetSelectionPage = lazy(() =>
  import('../pages/pet/PetSelectionPage').then((m) => ({
    default: m.PetSelectionPage,
  })),
)
const PetDashboardPage = lazy(() =>
  import('../pages/pet/PetDashboardPage').then((m) => ({
    default: m.PetDashboardPage,
  })),
)
const PalProfilePage = lazy(() =>
  import('../pages/pet/PalProfilePage').then((m) => ({
    default: m.PalProfilePage,
  })),
)
const CreatePetProfilePage = lazy(() =>
  import('../pages/pet/CreatePetProfilePage').then((m) => ({
    default: m.CreatePetProfilePage,
  })),
)

export const petRoutes: RouteObject[] = [
  { path: '/pets', element: createElement(PetSelectionPage) },
  { path: '/pets/:petId', element: createElement(PetDashboardPage) },
  { path: '/pals/:palId', element: createElement(PalProfilePage) },
  { path: '/pet-profile/create', element: createElement(CreatePetProfilePage) },
]

