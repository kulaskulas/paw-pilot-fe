import { api } from '../lib/api'
import type { CreatePetProfilePayload, PetProfile } from '../types/pet'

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
    const { data } = await api.post<{ message: string; pet: PetProfile }>(
      '/pet-profile/store',
      {
        name: payload.name.trim(),
        species: payload.species.trim(),
        breed: payload.breed?.trim() || null,
        gender: payload.gender.trim(),
        date_of_birth: payload.date_of_birth?.trim() || null,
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
