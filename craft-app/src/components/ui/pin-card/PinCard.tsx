import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { ChevronLeft, Ellipsis, Heart, MessageCircle, ScanSearch, Upload } from 'lucide-react'
import { useState } from 'react'

import { cn } from '@/lib/utils'

import {
  DEFAULT_RATIO,
  EASE_OUT,
  INK,
  MUTED_INK,
  PHOTO_GLASS,
  POP,
  SAVE_RED,
  SAVED_INK,
} from './pin-card.constants'
import type { PinCardProps } from './pin-card.types'

const ICON = 'size-[5.4cqw] stroke-[1.9]'
const ICON_BUTTON =
  'grid size-[8cqw] place-items-center rounded-full transition-[background-color,scale] duration-150 ease-out hover:bg-black/[.05] active:scale-[0.9]'

/**
 * A pin card. Save turns into Saved, the heart fills, and the frosted buttons on the photo go
 * back or start a visual search. Sized from the card's own width.
 */
export function PinCard({
  media,
  ratio = DEFAULT_RATIO,
  username,
  avatarSrc,
  title,
  visitLabel = 'Visit site',
  overlay,
  defaultSaved = false,
  defaultLiked = false,
  onSaveChange,
  onLikeChange,
  onBack,
  onVisualSearch,
  onComment,
  onShare,
  onMore,
  onVisit,
  className,
}: PinCardProps) {
  const reduced = useReducedMotion() ?? false
  const [saved, setSaved] = useState(defaultSaved)
  const [liked, setLiked] = useState(defaultLiked)

  return (
    <article
      data-slot="pin-card"
      className={cn('relative w-full max-w-[24rem] font-sans [container-type:inline-size]', className)}
      style={{ color: INK }}
    >
      {/* the photo; the overlay shares its box but is not clipped by it */}
      <div className="relative" style={{ aspectRatio: ratio }}>
        <div className="absolute inset-0 overflow-hidden rounded-[5.4cqw] bg-neutral-200 shadow-[0_1cqw_4cqw_-1cqw_rgb(0_0_0/.25)] [&>*]:size-full">
          {media}
        </div>
        <button
          type="button"
          aria-label="Back"
          onClick={onBack}
          className={cn(
            'absolute top-[3.3cqw] left-[5cqw] grid size-[14.2cqw] place-items-center rounded-[2.8cqw] transition-[background-color,scale] duration-150 ease-out active:scale-[0.95]',
            PHOTO_GLASS,
          )}
        >
          <ChevronLeft className="size-[6.4cqw] stroke-[1.8]" />
        </button>
        <button
          type="button"
          aria-label="Search inside this image"
          onClick={onVisualSearch}
          className={cn(
            'absolute right-[4cqw] bottom-[4.9cqw] grid size-[14.2cqw] place-items-center rounded-[2.8cqw] transition-[background-color,scale] duration-150 ease-out active:scale-[0.95]',
            PHOTO_GLASS,
          )}
        >
          <ScanSearch className="size-[6.4cqw] stroke-[1.8]" />
        </button>
        {overlay ? <div className="pointer-events-none absolute inset-0 z-10">{overlay}</div> : null}
      </div>

      {/* actions */}
      <div className="mt-[5.4cqw] flex items-center pr-[1.8cqw] pl-[.6cqw]">
        <div className="flex items-center gap-[6.4cqw]">
          <button
            type="button"
            aria-label={liked ? 'Remove reaction' : 'React'}
            aria-pressed={liked}
            onClick={() => {
              setLiked(!liked)
              onLikeChange?.(!liked)
            }}
            className={ICON_BUTTON}
          >
            <motion.span
              key={liked ? 'on' : 'off'}
              initial={reduced || !liked ? false : { transform: 'scale(0.7)' }}
              animate={{ transform: 'scale(1)' }}
              transition={POP}
              className="grid place-items-center"
              style={{ color: liked ? SAVE_RED : undefined }}
            >
              <Heart className={ICON} fill={liked ? 'currentColor' : 'none'} />
            </motion.span>
          </button>
          <button type="button" aria-label="Comments" onClick={onComment} className={ICON_BUTTON}>
            <MessageCircle className={ICON} />
          </button>
          <button type="button" aria-label="Share" onClick={onShare} className={ICON_BUTTON}>
            <Upload className={ICON} />
          </button>
          <button type="button" aria-label="More options" onClick={onMore} className={ICON_BUTTON}>
            <Ellipsis className={ICON} />
          </button>
        </div>
        <button
          type="button"
          aria-pressed={saved}
          aria-label={saved ? 'Saved, tap to remove' : 'Save'}
          onClick={() => {
            setSaved(!saved)
            onSaveChange?.(!saved)
          }}
          className="relative ml-auto grid h-[9cqw] w-[20.4cqw] place-items-center overflow-hidden rounded-[2.4cqw] text-[3.7cqw] font-semibold text-white shadow-[0_.3cqw_1cqw_rgb(0_0_0/.12)] transition-[background-color,scale] duration-200 ease-out active:scale-[0.95]"
          style={{ backgroundColor: saved ? SAVED_INK : SAVE_RED }}
        >
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={saved ? 'saved' : 'save'}
              initial={reduced ? { opacity: 0 } : { opacity: 0, filter: 'blur(3px)', transform: 'translateY(45%) scale(.9)' }}
              animate={{ opacity: 1, filter: 'blur(0px)', transform: 'translateY(0%) scale(1)' }}
              exit={reduced ? { opacity: 0 } : { opacity: 0, filter: 'blur(3px)', transform: 'translateY(-45%) scale(.9)' }}
              transition={{ duration: 0.2, ease: EASE_OUT }}
              className="col-start-1 row-start-1"
            >
              {saved ? 'Saved' : 'Save'}
            </motion.span>
          </AnimatePresence>
        </button>
      </div>

      {/* pinner and title */}
      <div className="mt-[3.2cqw] pl-[2.3cqw] text-[3.7cqw] leading-[1.35] tracking-[-.01em]">
        <p className="m-0 flex items-center gap-[1.6cqw]">
          {avatarSrc ? (
            <img src={avatarSrc} alt="" className="size-[5.8cqw] rounded-full object-cover" />
          ) : (
            <span
              aria-hidden="true"
              className="grid size-[5.8cqw] place-items-center rounded-full bg-neutral-300 text-[2.8cqw] font-semibold"
            >
              {username.charAt(0).toUpperCase()}
            </span>
          )}
          <span className="truncate">{username}</span>
        </p>
        {title ? (
          <p className="m-0 mt-[.6cqw] truncate" style={{ color: MUTED_INK }}>
            {title}
          </p>
        ) : null}
      </div>

      {visitLabel ? (
        <button
          type="button"
          onClick={onVisit}
          className="mx-auto mt-[6.2cqw] block h-[12.3cqw] w-[93.2cqw] rounded-[3.4cqw] bg-[#e6e6e6] text-[3.7cqw] font-semibold shadow-[0_.4cqw_1.2cqw_rgb(0_0_0/.08)] transition-[background-color,scale] duration-150 ease-out hover:bg-[#dcdcdc] active:scale-[0.98]"
        >
          {visitLabel}
        </button>
      ) : null}
    </article>
  )
}
