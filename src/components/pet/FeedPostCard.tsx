import { Heart, MessageCircle, PawPrint, Sparkles } from 'lucide-react'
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
  return (
    <Card>
      <article>
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <Avatar name={petName} size="md" />
            <div>
              <div className="flex items-center gap-2">
                <span className="font-semibold text-slate-900">{petName}</span>
                <span className="text-xs text-slate-400">@{handle}</span>
              </div>
              <p className="text-xs text-slate-400">{post.createdAt}</p>
            </div>
          </div>

          <Badge variant="emerald" className="py-1">
            <Sparkles className="h-3 w-3" />
            {post.mood}
          </Badge>
        </div>

        <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-slate-700">
          {post.content}
        </p>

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
            {petSpecies}
          </span>
        </div>
      </article>
    </Card>
  )
}

