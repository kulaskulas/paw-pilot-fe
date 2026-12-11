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
const PetProfilePage = lazy(() =>
  import('../pages/pet/PetProfilePage').then((m) => ({
    default: m.PetProfilePage,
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
const EditPetProfilePage = lazy(() =>
  import('../pages/pet/EditPetProfilePage').then((m) => ({
    default: m.EditPetProfilePage,
  })),
)
const PalListsPage = lazy(() =>
  import('../pages/pet/PalListsPage').then((m) => ({
    default: m.PalListsPage,
  })),
)

export const petRoutes: RouteObject[] = [
  { path: '/pets', element: createElement(PetSelectionPage) },
  { path: '/pets/:petId', element: createElement(PetDashboardPage) },
  { path: '/pets/:petId/profile', element: createElement(PetProfilePage) },
  { path: '/pets/:petId/edit', element: createElement(EditPetProfilePage) },
  { path: '/pals/lists', element: createElement(PalListsPage) },
  { path: '/pals/:palId', element: createElement(PalProfilePage) },
  { path: '/pet-profile/create', element: createElement(CreatePetProfilePage) },
]

