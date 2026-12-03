import type { ReactNode } from 'react'

/**
 * A pin card: a tall rounded image with a frosted back button and a visual-search button, the
 * heart / comment / share / more icons with a red Save button, the pinner and title, and a wide
 * Visit site button. An `overlay` can sit over the image and spill above its top edge.
 */
export type PinCardProps = {
  /** The pin itself: an image, a video, or a SplitMatchCut. It is sized to fill. */
  media: ReactNode
  /** Width / height of the image. @default 7 / 9 */
  ratio?: number
  username: string
  /** Avatar image. Leave out for a lettered disc. */
  avatarSrc?: string
  title?: string
  /** Label of the wide button under the title. Leave empty to hide it. @default 'Visit site' */
  visitLabel?: string
  /**
   * Drawn over the image without clipping, so a title can hang over the top edge. It does not
   * take pointer events.
   */
  overlay?: ReactNode
  /** Start saved. @default false */
  defaultSaved?: boolean
  /** Start with the heart filled. @default false */
  defaultLiked?: boolean
  onSaveChange?: (saved: boolean) => void
  onLikeChange?: (liked: boolean) => void
  onBack?: () => void
  onVisualSearch?: () => void
  onComment?: () => void
  onShare?: () => void
  onMore?: () => void
  onVisit?: () => void
  className?: string
}
