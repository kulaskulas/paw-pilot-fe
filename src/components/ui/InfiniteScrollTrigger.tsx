import { useEffect, useRef } from 'react'
import { Loader2 } from 'lucide-react'

interface InfiniteScrollTriggerProps {
  hasMore: boolean
  isLoading: boolean
  onLoadMore: () => void
  endLabel?: string
}

export function InfiniteScrollTrigger({
  hasMore,
  isLoading,
  onLoadMore,
  endLabel = "You've reached the end",
}: InfiniteScrollTriggerProps) {
  const sentinelRef = useRef<HTMLDivElement>(null)
  const triggerTimerRef = useRef<number | null>(null)

  useEffect(() => {
    const node = sentinelRef.current
    if (!node || !hasMore || isLoading) {
      return
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          if (triggerTimerRef.current !== null) {
            window.clearTimeout(triggerTimerRef.current)
          }
          triggerTimerRef.current = window.setTimeout(() => {
            onLoadMore()
          }, 150)
        } else if (triggerTimerRef.current !== null) {
          window.clearTimeout(triggerTimerRef.current)
          triggerTimerRef.current = null
        }
      },
      { rootMargin: '120px' },
    )

    observer.observe(node)
    return () => {
      observer.disconnect()
      if (triggerTimerRef.current !== null) {
        window.clearTimeout(triggerTimerRef.current)
        triggerTimerRef.current = null
      }
    }
  }, [hasMore, isLoading, onLoadMore])

  return (
    <div ref={sentinelRef} className="space-y-4 py-4">
      {isLoading ? (
        <>
          {[1, 2].map((item) => (
            <div
              key={item}
              className="animate-pulse rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
            >
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-full bg-slate-200" />
                <div className="space-y-2">
                  <div className="h-3.5 w-28 rounded bg-slate-200" />
                  <div className="h-2.5 w-20 rounded bg-slate-100" />
                </div>
              </div>
              <div className="mt-4 space-y-2">
                <div className="h-3 w-full rounded bg-slate-100" />
                <div className="h-3 w-4/5 rounded bg-slate-100" />
              </div>
            </div>
          ))}
          <div className="flex items-center justify-center gap-2 pt-1 text-xs font-medium text-slate-500">
            <Loader2 className="h-4 w-4 animate-spin text-emerald-600" />
            Loading more posts...
          </div>
        </>
      ) : !hasMore ? (
        <p className="text-center text-xs text-slate-400">{endLabel}</p>
      ) : null}
    </div>
  )
}
