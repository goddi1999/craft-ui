import type { ReactNode } from 'react'

/**
 * An Instagram feed post: avatar with the story ring, username and verified badge, the photo
 * with a mute button, the like / comment / share counts with the save button, and the caption.
 * Double-tap the photo to like it. The ⋮ button opens an Edit / Delete menu; the avatar and
 * the comment button open bottom drawers.
 */
export type InstagramPostProps = {
  username: string
  avatarSrc: string
  /** Blue verified badge after the name. @default false */
  verified?: boolean
  /** Coloured story ring around the avatar. @default true */
  story?: boolean
  mediaSrc: string
  mediaAlt: string
  /** Width / height of the photo. @default 4 / 5 */
  ratio?: number
  /** Drawn on top of the photo, e.g. a title. Does not block the double-tap. */
  overlay?: ReactNode
  /** Show the mute button in the corner, as on a video post. @default true */
  sound?: boolean
  likes: number
  comments: number
  shares: number
  /** Start liked. @default false */
  defaultLiked?: boolean
  caption?: string
  onLikeChange?: (liked: boolean) => void
  /** Called from the ⋮ menu's Edit item, after the menu closes. */
  onEdit?: () => void
  /** Called from the ⋮ menu's Delete item, after the menu closes. */
  onDelete?: () => void
  className?: string
}
