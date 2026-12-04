import { api } from '../lib/api'
import type { PalRecord } from '../types/pet'

export interface MyPalsResponse {
  selected_pet_id: number | null
  pals: PalRecord[]
}

export const palService = {
  async getMyPals(): Promise<MyPalsResponse> {
    const { data } = await api.get<MyPalsResponse>('/pals')
    return data
  },

  async addPal(palId: number): Promise<{ message: string; pal: PalRecord }> {
    const { data } = await api.post<{ message: string; pal: PalRecord }>(
      '/pals/add-pal',
      { pal_id: palId },
    )
    return data
  },

  async confirmPal(
    palId: number,
  ): Promise<{ message: string; pal: PalRecord }> {
    const { data } = await api.post<{ message: string; pal: PalRecord }>(
      '/pals/confirm-pal',
      { pal_id: palId },
    )
    return data
  },
}
