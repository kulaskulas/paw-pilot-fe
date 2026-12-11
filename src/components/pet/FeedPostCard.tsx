import { memo, useState } from 'react'
import { Link } from 'react-router'
import {
  Globe,
  Lock,
  MessageCircle,
  PawPrint,
  Sparkles,
  Users,
} from 'lucide-react'
import { getPetTheme } from '../../config/petThemes'
import type { FeedPost, PetThemeId } from '../../types/pet'
import { Avatar, Badge, Card, MediaLightbox, RichTextContent } from '../ui'

interface FeedPostCardProps {
  post: FeedPost
  petName: string
  petSpecies: string
  petAvatarUrl?: string | null
  petTheme?: PetThemeId | null
  handle: string
  isOwnPost?: boolean
  isPawPending?: boolean
  onToggleLike: (postId: string) => void
}

export const FeedPostCard = memo(function FeedPostCard({
  post,
  petName,
  petSpecies,
  petAvatarUrl,
  petTheme,
  handle,
  isOwnPost = false,
  isPawPending = false,
  onToggleLike,
}: FeedPostCardProps) {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null)
  const mediaList = post.media ?? []
  const authorName = post.author?.name ?? petName
  const authorSpecies = post.author?.species ?? petSpecies
  const authorAvatarUrl = post.author
    ? post.author.profile_picture_url
    : petAvatarUrl
  const authorTheme = getPetTheme(post.author?.theme ?? petTheme)
  const authorHandle = post.author
    ? post.author.name.toLowerCase().replace(/[^a-z0-9]+/g, '') ||
      `pet${post.author.id}`
    : handle
  const authorProfilePath = post.author
    ? isOwnPost
      ? `/pets/${post.author.id}/profile`
      : `/pals/${post.author.id}`
    : null

  return (
    <Card className="animate-feed-in">
      <article>
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            {authorProfilePath ? (
              <Link to={authorProfilePath} className="shrink-0">
                <Avatar
                  name={authorName}
                  src={authorAvatarUrl}
                  size="md"
                  colorClass={`${authorTheme.avatarBg} text-white`}
                />
              </Link>
            ) : (
              <Avatar
                name={authorName}
                src={authorAvatarUrl}
                size="md"
                colorClass={`${authorTheme.avatarBg} text-white`}
              />
            )}
            <div>
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                {authorProfilePath ? (
                  <Link
                    to={authorProfilePath}
                    className="font-semibold text-slate-900 transition hover:text-emerald-700 hover:underline"
                  >
                    {authorName}
                  </Link>
                ) : (
                  <span className="font-semibold text-slate-900">
                    {authorName}
                  </span>
                )}
                <span className="text-xs text-slate-400">@{authorHandle}</span>
              </div>
              <div className="flex items-center gap-1.5 text-xs text-slate-400">
                <span>{post.createdAt}</span>
                {post.visibility && (
                  <>
                    <span>&bull;</span>
                    <span className="inline-flex items-center gap-1 capitalize">
                      {post.visibility === 'private' ? (
                        <Lock className="h-3 w-3" />
                      ) : post.visibility === 'pals' ? (
                        <Users className="h-3 w-3" />
                      ) : (
                        <Globe className="h-3 w-3" />
                      )}
                      {post.visibility}
                    </span>
                  </>
                )}
              </div>
            </div>
          </div>

          <Badge variant="emerald" className="py-1">
            <Sparkles className="h-3 w-3" />
            {post.mood}
          </Badge>
        </div>

        {post.content && (
          <RichTextContent content={post.content} className="mt-3" />
        )}

        {mediaList.length > 0 && (
          <div
            className={`mt-3 grid gap-2 ${
              mediaList.length === 1 ? 'grid-cols-1' : 'grid-cols-2'
            }`}
          >
            {mediaList.map((item, index) => {
              const isFullWidth =
                mediaList.length === 1 ||
                (mediaList.length === 3 && index === 2)
              const mediaSizeClass = isFullWidth
                ? 'max-h-96 w-full object-cover'
                : 'h-56 w-full object-cover sm:h-64'

              return (
                <div
                  key={item.id}
                  className={`overflow-hidden rounded-xl border border-slate-200 bg-slate-100 ${
                    mediaList.length === 3 && index === 2 ? 'col-span-2' : ''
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
                    <button
                      type="button"
                      onClick={() => setLightboxIndex(index)}
                      aria-label={`Preview ${item.name}`}
                      className="block w-full cursor-zoom-in overflow-hidden focus:ring-2 focus:ring-emerald-500/40 focus:outline-none"
                    >
                      <img
                        src={item.url}
                        alt={item.name}
                        className={`${mediaSizeClass} transition duration-200 hover:scale-[1.02]`}
                      />
                    </button>
                  )}
                </div>
              )
            })}
          </div>
        )}

        <div className="mt-4 flex items-center gap-5 border-t border-slate-100 pt-3">
          {isOwnPost ? (
            <span
              title="You cannot paw your own post"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400"
            >
              <PawPrint className="h-4 w-4" />
              {post.likes} {post.likes === 1 ? 'Paw' : 'Paws'}
            </span>
          ) : (
            <button
              type="button"
              disabled={isPawPending}
              onClick={() => onToggleLike(post.id)}
              aria-pressed={post.liked}
              className={`inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium transition active:scale-95 disabled:cursor-wait disabled:opacity-60 ${
                post.liked
                  ? 'text-rose-600'
                  : 'text-slate-500 hover:text-rose-600'
              }`}
            >
              <PawPrint
                className={`h-4 w-4 ${post.liked ? 'fill-current' : ''}`}
              />
              {post.likes} {post.likes === 1 ? 'Paw' : 'Paws'}
            </button>
          )}

          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500">
            <MessageCircle className="h-4 w-4" />
            {post.comments} Comments
          </span>

          <span className="ml-auto inline-flex items-center gap-1 text-xs text-slate-400">
            <PawPrint className="h-3.5 w-3.5" />
            {authorSpecies}
          </span>
        </div>
      </article>

      {lightboxIndex !== null && (
        <MediaLightbox
          media={mediaList}
          currentIndex={lightboxIndex}
          onClose={() => setLightboxIndex(null)}
          onChangeIndex={setLightboxIndex}
        />
      )}
    </Card>
  )
})
