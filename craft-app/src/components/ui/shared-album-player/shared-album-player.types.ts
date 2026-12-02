import type { ReactNode } from 'react'

/** One clip in the filmstrip. */
export type SharedAlbumThumbnail = {
  src: string
  alt: string
}

/**
 * The iOS shared-album video viewer, without a status bar: a glass back button, the date and
 * time, a blue trash and a more button; the media in the middle; play and mute over a scrubber;
 * a filmstrip; and the share · Add a Comment… · thumbs-up row.
 */
export type SharedAlbumPlayerProps = {
  /** Anything to show in the middle, e.g. a card. Takes precedence over `src`. */
  media?: ReactNode
  /** An image or video URL for the middle. A src ending in .mp4 or .webm plays as a real video. */
  src?: string
  /** Description of `src`. */
  alt?: string
  /** Big line in the top bar. @default '25. June' */
  title?: string
  /** Small grey line under it. @default '08:34' */
  time?: string
  thumbnails?: readonly SharedAlbumThumbnail[]
  /** Thumbnail shown as current. @default 0 */
  defaultIndex?: number
  /** Called when a thumbnail is picked. */
  onSelect?: (index: number) => void
  /** Seconds an image takes to "play" through. Ignored for a video. @default 15 */
  duration?: number
  /** Where the scrubber starts, 0 to 1. @default 0 */
  defaultProgress?: number
  /** Start playing. @default false */
  defaultPlaying?: boolean
  /** Start again at the end instead of stopping. @default true */
  loop?: boolean
  /** Start muted. @default true */
  defaultMuted?: boolean
  /** Start with the thumbs-up filled. @default false */
  defaultLiked?: boolean
  onPlayingChange?: (playing: boolean) => void
  onLikeChange?: (liked: boolean) => void
  onBack?: () => void
  onDelete?: () => void
  onMore?: () => void
  onShare?: () => void
  onComment?: () => void
  className?: string
}
