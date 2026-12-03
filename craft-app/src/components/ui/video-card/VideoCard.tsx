import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { Forward, MessageSquareText, Sparkles, ThumbsDown, ThumbsUp, Volume2, VolumeX } from 'lucide-react'
import { useId, useState } from 'react'

import { RollingNumber } from '@/components/ui/rolling-number'
import { cn } from '@/lib/utils'

import { ActionPill, SubscribeButton } from './video-card-parts'
import { EASE_OUT, INK, MUTED_INK, PILL_BG, POP, SUBTITLE_SHADOW } from './video-card.constants'
import type { VideoCardProps } from './video-card.types'
import { formatCompact } from './video-card.utils'

const ICON = 'size-[3.5cqw] stroke-[2]'

/**
 * A video watch card. Like rolls the count and fills the thumb, Subscribe morphs into Subscribed,
 * "…more" opens the description, and the glass button mutes. Sized from the card's own width.
 */
export function VideoCard({
  media,
  subtitle,
  title,
  views,
  age,
  hashtags = [],
  description,
  channel,
  channelAvatarSrc,
  subscribers,
  defaultSubscribed = false,
  likes,
  defaultLiked = false,
  comments,
  defaultMuted = false,
  onSubscribeChange,
  onLikeChange,
  onMuteChange,
  onShare,
  onComments,
  onRemix,
  className,
}: VideoCardProps) {
  const reduced = useReducedMotion() ?? false
  const descriptionId = useId()
  const [subscribed, setSubscribed] = useState(defaultSubscribed)
  const [vote, setVote] = useState<'up' | 'down' | null>(defaultLiked ? 'up' : null)
  const [muted, setMuted] = useState(defaultMuted)
  const [expanded, setExpanded] = useState(false)

  const liked = vote === 'up'
  const shownLikes = likes + (liked && !defaultLiked ? 1 : 0) - (!liked && defaultLiked ? 1 : 0)

  const castVote = (next: 'up' | 'down') => {
    const value = vote === next ? null : next
    setVote(value)
    if ((value === 'up') !== liked) onLikeChange?.(value === 'up')
  }

  return (
    <article
      data-slot="video-card"
      className={cn('w-full max-w-[24rem] bg-white pb-[3cqw] font-sans [container-type:inline-size]', className)}
      style={{ color: INK }}
    >
      {/* the player */}
      <div className="relative aspect-video overflow-hidden rounded-[3.1cqw] bg-black [&>[data-media]>*]:size-full">
        <div data-media className="absolute inset-0">
          {media}
        </div>
        {subtitle ? (
          <p
            className="pointer-events-none absolute inset-x-[8cqw] bottom-[2.6cqw] m-0 text-center text-[4.3cqw] font-medium leading-tight tracking-[.04em] text-white"
            style={{ textShadow: SUBTITLE_SHADOW }}
          >
            {subtitle}
          </p>
        ) : null}
        <button
          type="button"
          aria-label={muted ? 'Unmute' : 'Mute'}
          aria-pressed={!muted}
          onClick={() => {
            setMuted(!muted)
            onMuteChange?.(!muted)
          }}
          className="absolute right-[2.6cqw] bottom-[2.6cqw] grid size-[6.4cqw] place-items-center rounded-full bg-black/35 text-white shadow-[inset_0_0_0_.5px_rgb(255_255_255/.2)] backdrop-blur-md transition-[background-color,scale] duration-150 ease-out hover:bg-black/50 active:scale-[0.92]"
        >
          {muted ? <VolumeX className="size-[3.4cqw]" /> : <Volume2 className="size-[3.4cqw]" />}
        </button>
      </div>

      <div className="pr-[2.6cqw] pl-[4.1cqw]">
        {/* title and meta */}
        <h3 className="m-0 mt-[3.4cqw] text-[4.2cqw] leading-tight font-bold tracking-[-.01em]">{title}</h3>
        <p className="m-0 mt-[1.1cqw] flex min-w-0 items-baseline gap-[1.4cqw] text-[2.95cqw] whitespace-nowrap" style={{ color: MUTED_INK }}>
          <span className="shrink-0">{formatCompact(views)} views</span>
          <span className="shrink-0">{age}</span>
          {hashtags.length ? <span className="min-w-0 truncate">{hashtags.map((tag) => `#${tag}`).join(' ')}</span> : null}
          {description && !expanded ? (
            <button
              type="button"
              aria-expanded={false}
              aria-controls={descriptionId}
              onClick={() => setExpanded(true)}
              className="ml-[1cqw] shrink-0 font-semibold hover:underline"
              style={{ color: INK }}
            >
              …more
            </button>
          ) : null}
        </p>
        <AnimatePresence initial={false}>
          {description && expanded ? (
            <motion.div
              id={descriptionId}
              key="description"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: reduced ? 0 : 0.24, ease: EASE_OUT }}
              className="overflow-hidden"
            >
              <p className="m-0 mt-[1.6cqw] text-[3cqw] leading-snug whitespace-pre-line">{description}</p>
              <button
                type="button"
                aria-expanded
                aria-controls={descriptionId}
                onClick={() => setExpanded(false)}
                className="mt-[1cqw] text-[3cqw] font-semibold hover:underline"
              >
                Show less
              </button>
            </motion.div>
          ) : null}
        </AnimatePresence>

        {/* channel */}
        <div className="mt-[4cqw] flex items-center gap-[3.2cqw]">
          {channelAvatarSrc ? (
            <img src={channelAvatarSrc} alt="" className="size-[8.2cqw] shrink-0 rounded-full object-cover" />
          ) : (
            <span
              aria-hidden="true"
              className="grid size-[8.2cqw] shrink-0 place-items-center rounded-full bg-black text-[3.6cqw] font-bold text-white"
            >
              {channel.charAt(0)}
            </span>
          )}
          <span className="min-w-0 truncate text-[3.4cqw] font-semibold tracking-[.01em]">{channel}</span>
          <span className="shrink-0 text-[2.95cqw]" style={{ color: MUTED_INK }}>
            {formatCompact(subscribers)}
          </span>
          <SubscribeButton
            channel={channel}
            subscribed={subscribed}
            onToggle={() => {
              setSubscribed(!subscribed)
              onSubscribeChange?.(!subscribed)
            }}
          />
        </div>

        {/* actions */}
        <div className="mt-[3.6cqw] flex items-center gap-[2.6cqw]">
          <div className="flex h-[7.8cqw] shrink-0 items-center rounded-full text-[3cqw] font-semibold" style={{ backgroundColor: PILL_BG }}>
            <button
              type="button"
              aria-pressed={liked}
              aria-label={liked ? 'Remove like' : 'Like'}
              onClick={() => castVote('up')}
              className="flex h-full items-center gap-[1.6cqw] rounded-l-full pr-[2.4cqw] pl-[3cqw] transition-[background-color] duration-150 ease-out hover:bg-black/[.05] active:bg-black/[.08]"
            >
              <motion.span
                key={liked ? 'on' : 'off'}
                initial={reduced || !liked ? false : { transform: 'scale(0.7) rotate(-12deg)' }}
                animate={{ transform: 'scale(1) rotate(0deg)' }}
                transition={POP}
                className="grid place-items-center"
              >
                <ThumbsUp className={ICON} fill={liked ? 'currentColor' : 'none'} />
              </motion.span>
              <RollingNumber value={formatCompact(shownLikes)} />
            </button>
            <span aria-hidden="true" className="h-[4cqw] w-px bg-black/15" />
            <button
              type="button"
              aria-pressed={vote === 'down'}
              aria-label="Dislike"
              onClick={() => castVote('down')}
              className="flex h-full items-center rounded-r-full pr-[3cqw] pl-[2.4cqw] transition-[background-color] duration-150 ease-out hover:bg-black/[.05] active:bg-black/[.08]"
            >
              <ThumbsDown className={ICON} fill={vote === 'down' ? 'currentColor' : 'none'} />
            </button>
          </div>
          <ActionPill onClick={onShare}>
            <Forward className={ICON} />
            Share
          </ActionPill>
          <ActionPill
            onClick={onComments}
            aria-label={`${comments} comments`}
            className={cn(comments === 0 && 'opacity-55')}
          >
            <MessageSquareText className={ICON} />
            {formatCompact(comments)}
          </ActionPill>
          <ActionPill onClick={onRemix}>
            <Sparkles className={ICON} />
            Remix
          </ActionPill>
        </div>
      </div>
    </article>
  )
}
