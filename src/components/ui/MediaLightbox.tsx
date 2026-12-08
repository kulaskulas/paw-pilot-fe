import Lightbox, { type Slide } from 'yet-another-react-lightbox'
import Counter from 'yet-another-react-lightbox/plugins/counter'
import 'yet-another-react-lightbox/plugins/counter.css'
import Video from 'yet-another-react-lightbox/plugins/video'
import Zoom from 'yet-another-react-lightbox/plugins/zoom'
import 'yet-another-react-lightbox/styles.css'
import type { PostMedia } from '../../types/pet'

interface MediaLightboxProps {
  media: PostMedia[]
  currentIndex: number
  onClose: () => void
  onChangeIndex: (nextIndex: number) => void
}

export function MediaLightbox({
  media,
  currentIndex,
  onClose,
  onChangeIndex,
}: MediaLightboxProps) {
  const slides: Slide[] = media.map((item) =>
    item.type === 'video'
      ? {
          type: 'video',
          sources: [{ src: item.url, type: 'video/mp4' }],
        }
      : {
          src: item.url,
          alt: item.name,
        },
  )

  const hasMultiple = media.length > 1

  return (
    <Lightbox
      open={currentIndex >= 0}
      close={onClose}
      index={currentIndex}
      slides={slides}
      plugins={hasMultiple ? [Counter, Zoom, Video] : [Zoom, Video]}
      on={{
        view: ({ index }) => onChangeIndex(index),
      }}
      carousel={{ finite: !hasMultiple }}
      render={
        hasMultiple
          ? undefined
          : {
              buttonPrev: () => null,
              buttonNext: () => null,
            }
      }
    />
  )
}
