import { api } from '../lib/api'
import type { CreateProfilePayload } from '../types/auth'

export const profileService = {
  async createProfile(
    payload: CreateProfilePayload,
  ): Promise<{ message: string }> {
    const { data } = await api.post<{ message: string }>(
      '/user-profile/store',
      {
        first_name: payload.first_name.trim(),
        last_name: payload.last_name.trim(),
        phone_number: payload.phone_number?.trim() || null,
        address: payload.address?.trim() || null,
      },
    )
    return data
  },
}

