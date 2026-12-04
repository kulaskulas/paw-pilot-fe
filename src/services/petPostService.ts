import { api } from '../lib/api'
import type { BackendPetPost, CreatePetPostPayload } from '../types/pet'

export const petPostService = {
  async getPosts(petProfileId?: number): Promise<BackendPetPost[]> {
    const { data } = await api.get<{ posts: BackendPetPost[] }>('/posts', {
      params: petProfileId ? { pet_profile_id: petProfileId } : undefined,
    })
    return data.posts
  },

  async createPost(
    payload: CreatePetPostPayload,
  ): Promise<{ message: string; pet_post: BackendPetPost }> {
    const formData = new FormData()

    if (payload.content.trim()) {
      formData.append('content', payload.content.trim())
    }

    formData.append('visibility', payload.visibility)

    if (payload.tag.trim()) {
      formData.append('tag', payload.tag.trim())
    }

    for (const file of payload.files) {
      formData.append('media[]', file)
    }

    const { data } = await api.post<{
      message: string
      pet_post: BackendPetPost
    }>('/posts/store', formData, {
      headers: {
        'Content-Type': undefined,
      },
    })

    return data
  },
}

