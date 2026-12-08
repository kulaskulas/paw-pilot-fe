import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { Bell } from 'lucide-react'
import { usePetStore } from '../../store'
import { Avatar, Badge } from '../ui'
import { AddPalButton } from './AddPalButton'

export function PalNotificationsMenu() {
  const incomingRequests = usePetStore((state) => state.incomingRequests)
  const pendingPalIds = usePetStore((state) => state.pendingPalIds)
  const confirmPal = usePetStore((state) => state.confirmPal)

  const [isOpen, setIsOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!isOpen) return

    function handleClickOutside(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false)
      }
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setIsOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    document.addEventListener('keydown', handleEscape)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('keydown', handleEscape)
    }
  }, [isOpen])

  const unreadCount = incomingRequests.length

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label="Pal request notifications"
        aria-expanded={isOpen}
        aria-haspopup="menu"
        className="relative inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50 hover:text-slate-900"
      >
        <Bell className="h-4 w-4" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-amber-500 px-1 text-[10px] font-bold text-white shadow-xs">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div
          role="menu"
          className="fixed top-16 right-4 left-4 z-30 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-lg sm:absolute sm:top-auto sm:right-0 sm:left-auto sm:mt-2 sm:w-80"
        >
          <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
            <span className="text-sm font-bold text-slate-900">
              Pal Requests
            </span>
            {unreadCount > 0 && (
              <Badge variant="amber">{unreadCount} pending</Badge>
            )}
          </div>

          {unreadCount === 0 ? (
            <div className="px-4 py-8 text-center">
              <p className="text-sm font-medium text-slate-500">
                No new pal requests
              </p>
              <p className="mt-1 text-xs text-slate-400">
                When another pet wants to be pals, you&apos;ll see it here.
              </p>
            </div>
          ) : (
            <ul className="max-h-80 divide-y divide-slate-100 overflow-y-auto p-2">
              {incomingRequests.map((request) => (
                <li
                  key={request.id}
                  className="flex items-center justify-between gap-2.5 rounded-xl p-2 transition hover:bg-slate-50"
                >
                  <Link
                    to={`/pals/${request.id}`}
                    onClick={() => setIsOpen(false)}
                    className="group flex min-w-0 flex-1 items-center gap-2.5"
                  >
                    <Avatar
                      name={request.name}
                      src={request.avatarUrl}
                      size="sm"
                      colorClass={`${request.avatarColor} text-white`}
                    />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-900 group-hover:text-emerald-700 group-hover:underline">
                        {request.name}
                      </p>
                      <p className="truncate text-xs text-slate-500">
                        wants to be pals &bull; {request.species}
                      </p>
                    </div>
                  </Link>

                  <AddPalButton
                    size="sm"
                    status="incoming"
                    isLoading={Boolean(pendingPalIds[request.id])}
                    onClick={() => void confirmPal(request.id)}
                  />
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  )
}

