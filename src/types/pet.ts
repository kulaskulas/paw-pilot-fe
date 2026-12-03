export interface PetOwner {
  id: number
  name: string
}

export interface PetProfile {
  id: number
  user_id: number
  name: string
  species: string
  breed: string | null
  gender: string
  date_of_birth: string | null
  is_selected?: boolean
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
}

export type PalStatus = 'none' | 'requested' | 'connected'

export interface SearchablePal {
  id: number
  name: string
  species: string
  breed: string | null
  avatarColor: string
  status: PalStatus
}

export interface FeedPost {
  id: string
  content: string
  mood: string
  createdAt: string
  likes: number
  liked: boolean
  comments: number
}
