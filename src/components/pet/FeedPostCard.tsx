import { Link } from 'react-router'
import {
  Globe,
  Heart,
  Lock,
  MessageCircle,
  PawPrint,
  Sparkles,
  Users,
} from 'lucide-react'
import type { FeedPost } from '../../types/pet'
import { Avatar, Badge, Card } from '../ui'

interface FeedPostCardProps {
  post: FeedPost
  petName: string
  petSpecies: string
  handle: string
  onToggleLike: (postId: string) => void
}

export function FeedPostCard({
  post,
  petName,
  petSpecies,
  handle,
  onToggleLike,
}: FeedPostCardProps) {
  const mediaList = post.media ?? []
  const authorName = post.author?.name ?? petName
  const authorSpecies = post.author?.species ?? petSpecies
  const authorHandle = post.author
    ? post.author.name.toLowerCase().replace(/[^a-z0-9]+/g, '') ||
      `pet${post.author.id}`
    : handle
  const authorProfilePath = post.author ? `/pals/${post.author.id}` : null

  return (
    <Card>
      <article>
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            {authorProfilePath ? (
              <Link to={authorProfilePath} className="shrink-0">
                <Avatar name={authorName} size="md" />
              </Link>
            ) : (
              <Avatar name={authorName} size="md" />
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
          <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-slate-700">
            {post.content}
          </p>
        )}

        {mediaList.length > 0 && (
          <div
            className={`mt-3 grid gap-2 ${
              mediaList.length === 1 ? 'grid-cols-1' : 'grid-cols-2'
            }`}
          >
            {mediaList.map((item) => (
              <div
                key={item.id}
                className="overflow-hidden rounded-xl border border-slate-200 bg-slate-100"
              >
                {item.type === 'video' ? (
                  <video
                    src={item.url}
                    controls
                    playsInline
                    className="max-h-96 w-full object-cover"
                  />
                ) : (
                  <img
                    src={item.url}
                    alt={item.name}
                    className="max-h-96 w-full object-cover"
                  />
                )}
              </div>
            ))}
          </div>
        )}

        <div className="mt-4 flex items-center gap-5 border-t border-slate-100 pt-3">
          <button
            type="button"
            onClick={() => onToggleLike(post.id)}
            className={`inline-flex items-center gap-1.5 text-xs font-medium transition ${
              post.liked
                ? 'text-rose-600'
                : 'text-slate-500 hover:text-rose-600'
            }`}
          >
            <Heart className={`h-4 w-4 ${post.liked ? 'fill-current' : ''}`} />
            {post.likes} {post.likes === 1 ? 'Paw' : 'Paws'}
          </button>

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
    </Card>
  )
}
