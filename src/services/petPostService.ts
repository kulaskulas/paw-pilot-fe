import { api } from '../lib/api'
import type {
  BackendPetPost,
  CreatePetPostPayload,
  PostsPagination,
  TogglePawResponse,
} from '../types/pet'

export interface PaginatedPostsResponse {
  posts: BackendPetPost[]
  pagination: PostsPagination
}

export type PostFeedScope = 'feed' | 'own'

export const petPostService = {
  async getPosts(
    petProfileId?: number,
    page = 1,
    scope: PostFeedScope = 'feed',
  ): Promise<PaginatedPostsResponse> {
    const { data } = await api.get<PaginatedPostsResponse>('/posts', {
      params: {
        ...(petProfileId ? { pet_profile_id: petProfileId } : {}),
        ...(scope === 'own' ? { scope: 'own' } : {}),
        page,
      },
    })
    return data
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

  async togglePaw(postId: number): Promise<TogglePawResponse> {
    const { data } = await api.post<TogglePawResponse>('/posts/toggle-paw', {
      post_id: postId,
    })
    return data
  },
}
