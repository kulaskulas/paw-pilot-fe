import { useState, type FormEvent } from 'react'
import { Send } from 'lucide-react'
import { Avatar, Button, Card } from '../ui'

const MOOD_OPTIONS = [
  'Playtime',
  'Walk',
  'Treats',
  'Nap time',
  'Adventure',
  'Vet visit',
]

interface PostComposerCardProps {
  petName: string
  onPublish: (content: string, mood: string) => void
}

export function PostComposerCard({
  petName,
  onPublish,
}: PostComposerCardProps) {
  const [postText, setPostText] = useState('')
  const [selectedMood, setSelectedMood] = useState(MOOD_OPTIONS[0])

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const trimmed = postText.trim()
    if (!trimmed) return

    onPublish(trimmed, selectedMood)
    setPostText('')
  }

  return (
    <Card>
      <form onSubmit={handleSubmit}>
        <div className="flex gap-3">
          <Avatar name={petName} size="md" />
          <div className="flex-1">
            <textarea
              rows={3}
              value={postText}
              onChange={(e) => setPostText(e.target.value)}
              placeholder={`What's ${petName} up to today?`}
              className="w-full resize-none rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:ring-2 focus:ring-emerald-500/20 focus:outline-none"
            />

            <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-1.5">
                {MOOD_OPTIONS.map((mood) => (
                  <button
                    key={mood}
                    type="button"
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

              <Button
                type="submit"
                variant="pet"
                disabled={!postText.trim()}
              >
                <Send className="h-4 w-4" />
                Post
              </Button>
            </div>
          </div>
        </div>
      </form>
    </Card>
  )
}

