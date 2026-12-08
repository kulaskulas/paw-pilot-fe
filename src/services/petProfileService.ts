import { api } from '../lib/api'
import type {
  CreatePetProfilePayload,
  PetProfile,
  UpdatePetProfilePayload,
} from '../types/pet'

function buildPetProfileFormData(
  payload: CreatePetProfilePayload | UpdatePetProfilePayload,
): FormData {
  const formData = new FormData()
  formData.append('name', payload.name.trim())
  formData.append('species', payload.species.trim())
  formData.append('gender', payload.gender.trim())

  if (payload.breed?.trim()) {
    formData.append('breed', payload.breed.trim())
  }
  if (payload.date_of_birth?.trim()) {
    formData.append('date_of_birth', payload.date_of_birth.trim())
  }
  if (payload.profile_picture) {
    formData.append('profile_picture', payload.profile_picture)
  }
  if (payload.cover_photo) {
    formData.append('cover_photo', payload.cover_photo)
  }
  if ('remove_cover_photo' in payload && payload.remove_cover_photo) {
    formData.append('remove_cover_photo', '1')
  }
  if (payload.theme) {
    formData.append('theme', payload.theme)
  }

  return formData
}

export const petProfileService = {
  async getPetProfiles(): Promise<PetProfile[]> {
    const { data } = await api.get<{ pets: PetProfile[] }>('/pet-profile')
    return data.pets
  },

  async getPetProfile(id: number): Promise<PetProfile> {
    const { data } = await api.get<{ pet: PetProfile }>(`/pet-profile/${id}`)
    return data.pet
  },

  async createPetProfile(
    payload: CreatePetProfilePayload,
  ): Promise<{ message: string; pet: PetProfile }> {
    const formData = buildPetProfileFormData(payload)
    const { data } = await api.post<{ message: string; pet: PetProfile }>(
      '/pet-profile/store',
      formData,
      {
        headers: {
          'Content-Type': undefined,
        },
      },
    )
    return data
  },

  async updatePetProfile(
    id: number,
    payload: UpdatePetProfilePayload,
  ): Promise<{ message: string; pet: PetProfile }> {
    const formData = buildPetProfileFormData(payload)
    const { data } = await api.post<{ message: string; pet: PetProfile }>(
      `/pet-profile/${id}/update`,
      formData,
      {
        headers: {
          'Content-Type': undefined,
        },
      },
    )
    return data
  },

  async selectPetProfile(
    petId: number,
  ): Promise<{ message: string; pet?: PetProfile }> {
    const { data } = await api.post<{ message: string; pet?: PetProfile }>(
      '/pet-profile/select',
      { pet_id: petId },
    )
    return data
  },

  async searchPets(query: string, signal?: AbortSignal): Promise<PetProfile[]> {
    const { data } = await api.get<{ pets: PetProfile[] }>(
      '/pet-profile/search',
      {
        params: { q: query },
        signal,
      },
    )
    return data.pets
  },

  async getPalSuggestions(): Promise<PetProfile[]> {
    const { data } = await api.get<{ pals: PetProfile[] }>(
      '/pet-profile/pal-suggestions',
    )
    return data.pals
  },

  async getPalProfile(id: number): Promise<PetProfile> {
    const { data } = await api.get<{ pet: PetProfile }>(
      `/pet-profile/pals/${id}`,
    )
    return data.pet
  },
}
