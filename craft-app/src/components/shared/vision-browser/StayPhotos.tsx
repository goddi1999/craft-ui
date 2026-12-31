import { REFERENCE_SET } from '@/components/shared/highlights-carousel'
import {
  HighlightsCaption,
  HighlightsCard,
  HighlightsCarousel,
  HighlightsControls,
  HighlightsGallery,
  HighlightsImage,
  HighlightsTrack,
} from '@/components/ui/highlights-carousel'

const { slides } = REFERENCE_SET

/** The colours around the pictures follow the theme. A picture keeps its own. */
const THEMED =
  '[--highlights-background:var(--background)] [--highlights-foreground:var(--foreground)] [--highlights-ring:var(--ring)] [--highlights-card-border:var(--border)] [--highlights-control:var(--muted)] [--highlights-control-foreground:var(--foreground)] [--highlights-control-hover:var(--accent)] [--highlights-control-pressed:var(--border)] [--highlights-dot:color-mix(in_oklab,var(--foreground)_32%,transparent)] [--highlights-dot-hover:color-mix(in_oklab,var(--foreground)_48%,transparent)] [--highlights-dot-active:var(--foreground)]'

/** The highlights carousel with pictures only. It fills the window, tall or low as a film. */
export const StayPhotos = () => (
  <HighlightsCarousel
    aria-label="Highlights"
    labels={slides.map(({ label }) => label)}
    className={`${THEMED} h-full`}
  >
    <HighlightsGallery className="flex h-full flex-col gap-4 py-5 @max-[1068px]:pb-5 @max-[734px]:pb-5">
      <HighlightsTrack className="min-h-0 flex-1">
        {slides.map(({ label, caption, placement, picture, mediaClassName }) => (
          <HighlightsCard
            key={label} // the bent window is made of copies: each lays out only the cards it shows
            className="h-full @max-[1068px]:h-full @max-[734px]:h-full"
          >
            <HighlightsCaption placement={placement}>{caption}</HighlightsCaption>
            <HighlightsImage src={picture.src} alt="" className={mediaClassName} />
          </HighlightsCard>
        ))}
      </HighlightsTrack>
      <HighlightsControls className="static mt-0 @max-[1068px]:mt-0 @max-[734px]:mt-0" />
    </HighlightsGallery>
  </HighlightsCarousel>
)
