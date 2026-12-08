import { useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import axios from 'axios'
import { Globe, ImagePlus, Loader2, Lock, Send, Users, X } from 'lucide-react'
import { getPetTheme } from '../../config/petThemes'
import type { ApiErrorResponse } from '../../types/auth'
import type {
  CreatePetPostPayload,
  PetThemeId,
  PostMedia,
  PostVisibility,
} from '../../types/pet'
import { Avatar, Button, Card, RichTextEditor } from '../ui'

const MOOD_OPTIONS = [
  'Playtime',
  'Walk',
  'Treats',
  'Nap time',
  'Adventure',
  'Vet visit',
]

const VISIBILITY_OPTIONS: { value: PostVisibility; label: string }[] = [
  { value: 'public', label: 'Public' },
  { value: 'pals', label: 'Pals' },
  { value: 'private', label: 'Private' },
]

const MAX_MEDIA_ITEMS = 4
const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024 // 10 MB (matches backend max:10240)

interface StagedMedia extends PostMedia {
  file: File
}

interface PostComposerCardProps {
  petName: string
  petAvatarUrl?: string | null
  petTheme?: PetThemeId | null
  onPublish: (payload: CreatePetPostPayload) => Promise<void>
}

export function PostComposerCard({
  petName,
  petAvatarUrl,
  petTheme,
  onPublish,
}: PostComposerCardProps) {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const theme = getPetTheme(petTheme)

  const [postHtml, setPostHtml] = useState('')
  const [plainText, setPlainText] = useState('')
  const [selectedMood, setSelectedMood] = useState(MOOD_OPTIONS[0])
  const [visibility, setVisibility] = useState<PostVisibility>('public')
  const [mediaItems, setMediaItems] = useState<StagedMedia[]>([])
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? [])
    event.target.value = ''

    if (files.length === 0) return

    setErrorMessage(null)
    const remainingSlots = MAX_MEDIA_ITEMS - mediaItems.length

    if (remainingSlots <= 0) {
      setErrorMessage(`You can attach up to ${MAX_MEDIA_ITEMS} media files.`)
      return
    }

    const accepted: StagedMedia[] = []
    for (const file of files.slice(0, remainingSlots)) {
      const isImage = file.type.startsWith('image/')
      const isVideo = file.type.startsWith('video/')

      if (!isImage && !isVideo) {
        setErrorMessage('Only image and video files are supported.')
        continue
      }

      if (file.size > MAX_FILE_SIZE_BYTES) {
        setErrorMessage(`"${file.name}" exceeds the 10 MB limit.`)
        continue
      }

      accepted.push({
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        url: URL.createObjectURL(file),
        type: isVideo ? 'video' : 'image',
        name: file.name,
        file,
      })
    }

    if (files.length > remainingSlots) {
      setErrorMessage(
        `Only up to ${MAX_MEDIA_ITEMS} media files can be attached.`,
      )
    }

    if (accepted.length > 0) {
      setMediaItems((prev) => [...prev, ...accepted])
    }
  }

  function handleRemoveMedia(mediaId: string) {
    setErrorMessage(null)
    setMediaItems((prev) => {
      const target = prev.find((item) => item.id === mediaId)
      if (target) {
        URL.revokeObjectURL(target.url)
      }
      return prev.filter((item) => item.id !== mediaId)
    })
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const hasText = Boolean(plainText.trim())
    if (!hasText && mediaItems.length === 0) return

    setErrorMessage(null)
    setIsSubmitting(true)

    try {
      await onPublish({
        content: hasText ? postHtml : '',
        tag: selectedMood,
        visibility,
        files: mediaItems.map((item) => item.file),
      })

      for (const item of mediaItems) {
        URL.revokeObjectURL(item.url)
      }
      setPostHtml('')
      setPlainText('')
      setMediaItems([])
    } catch (error: unknown) {
      if (axios.isAxiosError<ApiErrorResponse>(error)) {
        const firstValidationError = error.response?.data?.errors
          ? Object.values(error.response.data.errors)[0]?.[0]
          : null
        setErrorMessage(
          firstValidationError ||
            error.response?.data?.message ||
            'Unable to publish post. Please try again.',
        )
      } else {
        setErrorMessage('An unexpected error occurred while posting.')
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  const canSubmit =
    !isSubmitting && (Boolean(plainText.trim()) || mediaItems.length > 0)

  const VisibilityIcon =
    visibility === 'private' ? Lock : visibility === 'pals' ? Users : Globe

  return (
    <Card>
      <form onSubmit={handleSubmit}>
        <div className="flex gap-3">
          <Avatar
            name={petName}
            src={petAvatarUrl}
            size="md"
            colorClass={`${theme.avatarBg} text-white`}
          />
          <div className="min-w-0 flex-1">
            <RichTextEditor
              value={postHtml}
              onChange={(html, text) => {
                setPostHtml(html)
                setPlainText(text)
              }}
              disabled={isSubmitting}
              placeholder={`What's ${petName} up to today?`}
            />

            {errorMessage && (
              <p role="alert" className="mt-2 text-xs text-red-600">
                {errorMessage}
              </p>
            )}

            {mediaItems.length > 0 && (
              <div
                className={`mt-3 grid gap-2 ${
                  mediaItems.length === 1 ? 'grid-cols-1' : 'grid-cols-2'
                }`}
              >
                {mediaItems.map((item, index) => {
                  const isThirdSpan = mediaItems.length === 3 && index === 2
                  const isFullWidth = mediaItems.length === 1 || isThirdSpan
                  const mediaSizeClass = isFullWidth
                    ? 'max-h-64 w-full object-cover'
                    : 'h-44 w-full object-cover sm:h-52'

                  return (
                    <div
                      key={item.id}
                      className={`group relative overflow-hidden rounded-xl border border-slate-200 bg-slate-100 ${
                        isThirdSpan ? 'col-span-2' : ''
                      }`}
                    >
                      {item.type === 'video' ? (
                        <video
                          src={item.url}
                          controls
                          playsInline
                          className={mediaSizeClass}
                        />
                      ) : (
                        <img
                          src={item.url}
                          alt={item.name}
                          className={mediaSizeClass}
                        />
                      )}

                      <button
                        type="button"
                        disabled={isSubmitting}
                        onClick={() => handleRemoveMedia(item.id)}
                        aria-label={`Remove ${item.name}`}
                        className="absolute top-2 right-2 flex h-7 w-7 items-center justify-center rounded-full bg-slate-900/70 text-white transition hover:bg-slate-900 disabled:opacity-50"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  )
                })}
              </div>
            )}

            <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-1.5">
                {MOOD_OPTIONS.map((mood) => (
                  <button
                    key={mood}
                    type="button"
                    disabled={isSubmitting}
                    onClick={() => setSelectedMood(mood)}
                    className={`rounded-full px-2.5 py-1 text-xs font-medium transition ${
                      selectedMood === mood
                        ? 'bg-emerald-600 text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {mood}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <label className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs font-medium text-slate-700">
                  <VisibilityIcon className="h-3.5 w-3.5 text-slate-500" />
                  <select
                    aria-label="Post visibility"
                    value={visibility}
                    disabled={isSubmitting}
                    onChange={(e) =>
                      setVisibility(e.target.value as PostVisibility)
                    }
                    className="bg-transparent text-xs font-medium text-slate-700 focus:outline-none"
                  >
                    {VISIBILITY_OPTIONS.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </label>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/gif,video/mp4,video/quicktime,video/x-msvideo"
                  multiple
                  onChange={handleFileChange}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={
                    isSubmitting || mediaItems.length >= MAX_MEDIA_ITEMS
                  }
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <ImagePlus className="h-4 w-4 text-emerald-600" />
                  <span>Photo / Video</span>
                </button>

                <Button type="submit" variant="pet" disabled={!canSubmit}>
                  {isSubmitting ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Send className="h-4 w-4" />
                  )}
                  {isSubmitting ? 'Posting...' : 'Post'}
                </Button>
              </div>
            </div>
          </div>
        </div>
      </form>
    </Card>
  )
}
