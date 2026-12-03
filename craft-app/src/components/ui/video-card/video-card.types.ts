import type { ReactNode } from 'react'

/**
 * A video-platform watch card: the rounded 16:9 player with a mute button and optional
 * subtitle, the title and a views · age · hashtags line whose "…more" opens the description,
 * the channel row with a Subscribe pill, and the like / dislike, Share, comments and Remix pills.
 */
export type VideoCardProps = {
  /** What plays in the 16:9 frame: an image, a video, or a SplitMatchCut. It is sized to fill. */
  media: ReactNode
  /** Line of text drawn over the bottom of the video. */
  subtitle?: string
  title: string
  /** View count, shortened the usual way (7.5M). */
  views: number
  /** How long ago it was posted, e.g. '4yr ago'. */
  age: string
  /** Shown after the age, without the #. */
  hashtags?: readonly string[]
  /** Shown when "…more" is pressed. Leave out to hide "…more". */
  description?: string
  channel: string
  /** Avatar image. Leave out for a lettered disc. */
  channelAvatarSrc?: string
  subscribers: number
  /** Start subscribed. @default false */
  defaultSubscribed?: boolean
  likes: number
  /** Start liked. @default false */
  defaultLiked?: boolean
  comments: number
  /** Start muted. @default false */
  defaultMuted?: boolean
  onSubscribeChange?: (subscribed: boolean) => void
  onLikeChange?: (liked: boolean) => void
  onMuteChange?: (muted: boolean) => void
  onShare?: () => void
  onComments?: () => void
  onRemix?: () => void
  className?: string
}
