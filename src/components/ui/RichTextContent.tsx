import { useEffect, useRef, useState } from 'react'
import DOMPurify from 'dompurify'

interface RichTextContentProps {
  content: string
  className?: string
  collapsible?: boolean
  collapsedMaxHeightPx?: number
}

const ALLOWED_TAGS = [
  'p',
  'br',
  'strong',
  'b',
  'em',
  'i',
  'u',
  's',
  'ul',
  'ol',
  'li',
  'a',
  'blockquote',
]

const HTML_TAG_PATTERN = /<\/?[a-z][\s\S]*>/i

export function RichTextContent({
  content,
  className = '',
  collapsible = true,
  collapsedMaxHeightPx = 144,
}: RichTextContentProps) {
  const contentRef = useRef<HTMLDivElement>(null)
  const [isExpanded, setIsExpanded] = useState(false)
  const [isOverflowing, setIsOverflowing] = useState(false)

  useEffect(() => {
    const el = contentRef.current
    if (!el || !collapsible) {
      return
    }

    function checkOverflow() {
      const node = contentRef.current
      if (!node) return
      setIsOverflowing(node.scrollHeight > collapsedMaxHeightPx + 4)
    }

    checkOverflow()

    const observer = new ResizeObserver(checkOverflow)
    observer.observe(el)
    return () => observer.disconnect()
  }, [content, collapsible, collapsedMaxHeightPx])

  if (!content) {
    return null
  }

  const isHtml = HTML_TAG_PATTERN.test(content)
  const sanitized = isHtml
    ? DOMPurify.sanitize(content, {
        ALLOWED_TAGS,
        ALLOWED_ATTR: ['href', 'target', 'rel'],
      })
    : ''

  const showCollapsed = collapsible && isOverflowing && !isExpanded

  return (
    <div className={className}>
      <div
        ref={contentRef}
        style={
          showCollapsed ? { maxHeight: `${collapsedMaxHeightPx}px` } : undefined
        }
        className={`relative ${showCollapsed ? 'overflow-hidden' : ''}`}
      >
        {isHtml ? (
          <div
            className="rich-text text-sm leading-relaxed text-slate-700"
            // Sanitized via DOMPurify with strict tag and attribute allowlist
            dangerouslySetInnerHTML={{ __html: sanitized }}
          />
        ) : (
          <p className="whitespace-pre-wrap text-sm leading-relaxed text-slate-700">
            {content}
          </p>
        )}

        {showCollapsed && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute right-0 bottom-0 left-0 h-10 bg-gradient-to-t from-white via-white/80 to-transparent"
          />
        )}
      </div>

      {collapsible && isOverflowing && (
        <button
          type="button"
          onClick={() => setIsExpanded((prev) => !prev)}
          className="mt-1.5 text-xs font-semibold text-emerald-600 transition hover:text-emerald-700 hover:underline"
        >
          {isExpanded ? 'Show less' : 'Read more'}
        </button>
      )}
    </div>
  )
}
