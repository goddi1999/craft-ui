import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { Bookmark, EllipsisVertical, Heart, MessageCircle, Send, Volume2, VolumeX } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

import { cn } from '@/lib/utils'

import {
  BURST_HOLD_MS,
  BURST_IN,
  DOUBLE_TAP_MS,
  HEART_POP,
  HEART_POP_TIMES,
  LIKE_RED,
  STORY_RING,
} from './instagram-post.constants'
import { PostDrawer, PostMenu } from './instagram-post-sheets'
import type { InstagramPostProps } from './instagram-post.types'
import { formatCount } from './instagram-post.utils'
import { VerifiedBadge } from './VerifiedBadge'

const ICON = 'size-[5.7cqw] stroke-[1.9]'
const COUNT = 'text-[3.3cqw] font-medium tabular-nums'

/**
 * An Instagram feed post. Double-tap the photo or tap the heart to like it; the save and mute
 * buttons toggle too. Everything is sized from the post's own width.
 */
export function InstagramPost({
  username,
  avatarSrc,
  verified = false,
  story = true,
  mediaSrc,
  mediaAlt,
  ratio = 4 / 5,
  overlay,
  sound = true,
  likes,
  comments,
  shares,
  defaultLiked = false,
  caption,
  onLikeChange,
  onEdit,
  onDelete,
  className,
}: InstagramPostProps) {
  const reduced = useReducedMotion() ?? false
  const [liked, setLiked] = useState(defaultLiked)
  const [saved, setSaved] = useState(false)
  const [muted, setMuted] = useState(true)
  const [burst, setBurst] = useState(0)
  const [pops, setPops] = useState(0)
  const lastTap = useRef(0)
  const [menuOpen, setMenuOpen] = useState(false)
  const [drawer, setDrawer] = useState<'profile' | 'comments' | null>(null)

  // the double-tap heart clears itself after a short hold
  useEffect(() => {
    if (!burst) return
    const timer = window.setTimeout(() => setBurst(0), BURST_HOLD_MS)
    return () => window.clearTimeout(timer)
  }, [burst])

  const setLike = (next: boolean) => {
    setLiked(next)
    onLikeChange?.(next)
    if (next) setPops((count) => count + 1)
  }

  const shownLikes = likes + (liked && !defaultLiked ? 1 : 0) - (!liked && defaultLiked ? 1 : 0)

  return (
    <article
      data-slot="instagram-post"
      className={cn('w-full max-w-[25rem] bg-white font-sans text-[#0c1014] [container-type:inline-size]', className)}
    >
      <header className="mb-[2.8cqw] flex items-center gap-[2.4cqw] pl-[2cqw]">
        <button
          type="button"
          aria-label={`Open ${username}'s profile`}
          onClick={() => setDrawer('profile')}
          className="grid size-[8.6cqw] shrink-0 place-items-center rounded-full p-[.55cqw] transition-transform duration-150 ease-out active:scale-[0.94]"
          style={{ background: story ? STORY_RING : 'transparent' }}
        >
          <img
            src={avatarSrc}
            alt=""
            className="size-full rounded-full border-[.55cqw] border-white object-cover"
          />
        </button>
        <span className="flex min-w-0 items-center gap-[1.1cqw]">
          <span className="truncate text-[3.8cqw] font-semibold">{username}</span>
          {verified ? <VerifiedBadge className="size-[3.6cqw] shrink-0" /> : null}
        </span>
        <button
          type="button"
          aria-label="More options"
          aria-haspopup="dialog"
          onClick={() => setMenuOpen(true)}
          className="ml-auto grid size-[7cqw] place-items-center rounded-full transition-[background-color,scale] duration-150 ease-out hover:bg-black/[.04] active:scale-[0.92]"
        >
          <EllipsisVertical className="size-[4.6cqw] stroke-[2.4]" />
        </button>
      </header>

      <div
        className="relative overflow-hidden bg-neutral-100"
        style={{ aspectRatio: ratio }}
        onPointerUp={(event) => {
          if ((event.target as HTMLElement).closest('button')) return
          const now = event.timeStamp
          if (now - lastTap.current < DOUBLE_TAP_MS) {
            lastTap.current = 0
            if (!liked) setLike(true)
            setBurst((count) => count + 1)
          } else {
            lastTap.current = now
          }
        }}
      >
        <img src={mediaSrc} alt={mediaAlt} draggable={false} className="size-full select-none object-cover" />
        {overlay ? <div className="pointer-events-none absolute inset-0">{overlay}</div> : null}

        <AnimatePresence>
          {burst ? (
            <motion.span
              key={burst}
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 grid place-items-center"
              initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.2 }}
              animate={{ opacity: 1, scale: 1, transition: BURST_IN }}
              exit={
                reduced
                  ? { opacity: 0 }
                  : { opacity: 0, scale: 0.9, y: '-6cqw', transition: { duration: 0.24, ease: 'easeIn' } }
              }
            >
              <Heart className="size-[26cqw] fill-white stroke-none drop-shadow-[0_1cqw_4cqw_rgb(0_0_0/.25)]" />
            </motion.span>
          ) : null}
        </AnimatePresence>

        {sound ? (
          <button
            type="button"
            aria-label={muted ? 'Unmute' : 'Mute'}
            aria-pressed={!muted}
            onClick={() => setMuted((current) => !current)}
            className="absolute right-[2.6cqw] bottom-[2.6cqw] grid size-[6cqw] place-items-center rounded-full bg-neutral-800/80 text-white"
          >
            {muted ? <VolumeX className="size-[3.2cqw] stroke-[2.2]" /> : <Volume2 className="size-[3.2cqw] stroke-[2.2]" />}
          </button>
        ) : null}
      </div>

      <div className="mt-[3.8cqw] flex items-center gap-[4.4cqw] px-[3cqw]">
        <button
          type="button"
          aria-label={liked ? 'Unlike' : 'Like'}
          aria-pressed={liked}
          onClick={() => setLike(!liked)}
          className="flex items-center gap-[1.4cqw]"
        >
          <motion.span
            key={pops}
            className="grid place-items-center"
            animate={reduced || !pops ? undefined : HEART_POP}
            transition={{ duration: 0.4, times: HEART_POP_TIMES, ease: 'easeOut' }}
          >
            <Heart
              className={ICON}
              style={liked ? { color: LIKE_RED, fill: LIKE_RED } : undefined}
            />
          </motion.span>
          <span className={COUNT}>{formatCount(shownLikes)}</span>
        </button>
        <button
          type="button"
          aria-label="Comments"
          onClick={() => setDrawer('comments')}
          className="flex items-center gap-[1.4cqw]"
        >
          <MessageCircle className={cn(ICON, '-scale-x-100')} />
          <span className={COUNT}>{formatCount(comments)}</span>
        </button>
        <button type="button" aria-label="Share" className="flex items-center gap-[1.4cqw]">
          <Send className={ICON} />
          <span className={COUNT}>{formatCount(shares)}</span>
        </button>
        <button
          type="button"
          aria-label={saved ? 'Remove from saved' : 'Save'}
          aria-pressed={saved}
          onClick={() => setSaved((current) => !current)}
          className="ml-auto grid place-items-center"
        >
          <Bookmark className={ICON} fill={saved ? 'currentColor' : 'none'} />
        </button>
      </div>

      {caption ? (
        <p className="m-0 mt-[2.6cqw] px-[3cqw] text-[3.1cqw] text-neutral-500">{caption}</p>
      ) : null}

      <PostMenu open={menuOpen} onOpenChange={setMenuOpen} onEdit={onEdit} onDelete={onDelete} />
      <PostDrawer
        open={drawer === 'profile'}
        onOpenChange={(open) => setDrawer(open ? 'profile' : null)}
        label={`${username}'s profile`}
        title={
          <>
            {username}
            {verified ? <VerifiedBadge className="size-4" /> : null}
          </>
        }
      />
      <PostDrawer
        open={drawer === 'comments'}
        onOpenChange={(open) => setDrawer(open ? 'comments' : null)}
        label="Comments"
        title="Comments"
      />
    </article>
  )
}
