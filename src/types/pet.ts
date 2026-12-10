export interface PetOwner {
  id: number
  name: string
}

export type PetThemeId =
  | 'emerald'
  | 'ocean'
  | 'sunset'
  | 'berry'
  | 'lavender'
  | 'midnight'

export interface PetProfile {
  id: number
  user_id: number
  name: string
  species: string
  breed: string | null
  gender: string
  date_of_birth: string | null
  profile_picture?: string | null
  profile_picture_url?: string | null
  cover_photo?: string | null
  cover_photo_url?: string | null
  theme?: PetThemeId
  is_selected?: boolean
  accepted_pals_count?: number
  received_paws_count?: number
  pal_status?: PalStatus
  user?: PetOwner
  created_at?: string
  updated_at?: string
}

export interface CreatePetProfilePayload {
  name: string
  species: string
  breed?: string
  gender: string
  date_of_birth?: string
  profile_picture?: File | null
  cover_photo?: File | null
  theme?: PetThemeId
}

export interface UpdatePetProfilePayload extends CreatePetProfilePayload {
  remove_cover_photo?: boolean
}

export type PalStatus = 'none' | 'requested' | 'incoming' | 'connected'

export type BackendPalStatus = 'pending' | 'accepted' | 'rejected'

export interface PalRecord {
  id: number
  pet_profile_id: number
  pal_pet_profile_id: number
  status: BackendPalStatus
  pet_profile?: PetProfile
  pal_pet_profile?: PetProfile
  created_at?: string
  updated_at?: string
}

export interface SearchablePal {
  id: number
  name: string
  species: string
  breed: string | null
  avatarColor: string
  avatarUrl?: string | null
  status: PalStatus
}

export type PostVisibility = 'public' | 'pals' | 'private'

export interface PostMedia {
  id: string
  url: string
  type: 'image' | 'video'
  name: string
}

export interface BackendPostMedia {
  id: number
  post_id: number
  file_path: string
  media_type: 'image' | 'video'
  sort_order: number
  url: string
}

export interface PostAuthorPet {
  id: number
  name: string
  species: string
  breed: string | null
  profile_picture?: string | null
  profile_picture_url?: string | null
  theme?: PetThemeId
}

export interface BackendPetPost {
  id: number
  pet_profile_id: number
  content: string | null
  tag: string | null
  visibility: PostVisibility
  created_at: string
  updated_at?: string
  media?: BackendPostMedia[]
  pet_profile?: PostAuthorPet
  paws_count?: number
  pawed_by_me?: boolean
}

export interface TogglePawResponse {
  message: string
  pawed: boolean
  paws_count: number
}

export interface CreatePetPostPayload {
  content: string
  tag: string
  visibility: PostVisibility
  files: File[]
}

export interface PostsPagination {
  current_page: number
  last_page: number
  per_page: number
  total: number
  has_more: boolean
}

export interface FeedPost {
  id: string
  content: string
  mood: string
  visibility?: PostVisibility
  createdAt: string
  likes: number
  liked: boolean
  comments: number
  media?: PostMedia[]
  author?: PostAuthorPet
}
export interface PalListItem {
  id: number
  name: string
  species: string
  breed: string | null
  avatarColor: string
  status: PalStatus
}
