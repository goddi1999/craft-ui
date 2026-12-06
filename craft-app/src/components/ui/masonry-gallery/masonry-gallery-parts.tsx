import { Link2, Maximize2 } from 'lucide-react'
import { motion, useReducedMotion } from 'motion/react'
import { useState } from 'react'

import { cn } from '@/lib/utils'

import {
  EASE_OUT,
  ENTER_STAGGER,
  ENTER_STAGGER_MAX,
  SAVE_RED,
  SKELETON_RATIOS,
} from './masonry-gallery.constants'
import type { MasonryCardProps } from './masonry-gallery.types'

const CHIP = 'truncate rounded-full px-2.5 py-1 text-[11px] font-semibold backdrop-blur-md'
const ROUND_BUTTON =
  'grid size-8 place-items-center rounded-full bg-white/90 text-neutral-900 shadow-xs outline-none transition-[background-color,scale] duration-150 ease-out hover:bg-white focus-visible:ring-2 focus-visible:ring-white active:scale-[0.94]'

/**
 * One pin: the image in a rounded frame that keeps its ratio before it loads, a hover/focus
 * overlay with category, Save, author and quick actions, and the title underneath.
 */
export function MasonryCard({
  item,
  saved,
  show,
  enterIndex,
  onToggleSave,
  onOpen,
  onCopyLink,
}: MasonryCardProps) {
  const reduced = useReducedMotion() ?? false
  const [loaded, setLoaded] = useState(false)

  const category = show.category && item.category ? item.category : null
  const author = show.author && item.author ? item.author : null
  const copyLink = show.copyLink ? onCopyLink : undefined
  const expand = show.expand ? onOpen : undefined
  const hasTop = Boolean(category) || show.save
  const hasBottom = Boolean(author || copyLink || expand)
  const hasFooter = (show.title && item.title) || author

  return (
    <motion.article
      data-slot="masonry-card"
      initial={reduced ? { opacity: 0 } : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.32,
        ease: EASE_OUT,
        delay: Math.min(enterIndex * ENTER_STAGGER, ENTER_STAGGER_MAX),
      }}
      className="group relative flex flex-col"
    >
      <div
        className="relative w-full overflow-hidden rounded-2xl bg-muted shadow-xs"
        style={{ aspectRatio: `${item.width} / ${item.height}` }}
      >
        <img
          src={item.src}
          alt={item.title}
          width={item.width}
          height={item.height}
          loading="lazy"
          decoding="async"
          draggable={false}
          onLoad={() => setLoaded(true)}
          className={cn(
            'absolute inset-0 size-full object-cover transition-[opacity,scale] duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] select-none',
            loaded ? 'opacity-100 group-hover:scale-[1.03]' : 'opacity-0',
            'motion-reduce:group-hover:scale-100',
          )}
        />

        {/* The whole image opens the item; the overlay controls sit above this button. */}
        {onOpen ? (
          <button
            type="button"
            onClick={onOpen}
            aria-label={`Open ${item.title}`}
            className="absolute inset-0 cursor-zoom-in rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
          />
        ) : null}

        {hasTop || hasBottom ? (
          <div className="pointer-events-none absolute inset-0 flex flex-col justify-between bg-linear-to-b from-black/45 via-black/10 to-black/55 p-3 opacity-0 transition-opacity duration-200 group-focus-within:opacity-100 group-hover:opacity-100 [@media(hover:none)]:hidden">
            <div className={cn('flex items-center justify-between gap-2', !hasTop && 'invisible')}>
              {category ? (
                <span className={cn(CHIP, 'max-w-[55%] bg-black/45 text-white')}>{category}</span>
              ) : (
                <span />
              )}
              {show.save ? (
                <button
                  type="button"
                  onClick={onToggleSave}
                  aria-pressed={saved}
                  className={cn(
                    'pointer-events-auto rounded-full px-4 py-2 text-xs font-bold text-white shadow-md outline-none transition-[background-color,scale] duration-150 ease-out focus-visible:ring-2 focus-visible:ring-white active:scale-[0.95]',
                    saved && 'bg-neutral-900 hover:bg-neutral-800',
                  )}
                  style={saved ? undefined : { backgroundColor: SAVE_RED }}
                >
                  {saved ? 'Saved' : 'Save'}
                </button>
              ) : null}
            </div>

            <div
              className={cn('flex items-center justify-between gap-2', !hasBottom && 'invisible')}
            >
              {author ? (
                <span className={cn(CHIP, 'max-w-[60%] bg-white/90 text-neutral-900 shadow-xs')}>
                  {author}
                </span>
              ) : (
                <span />
              )}
              <div className="pointer-events-auto flex items-center gap-1.5">
                {copyLink ? (
                  <button
                    type="button"
                    onClick={copyLink}
                    aria-label="Copy image link"
                    className={ROUND_BUTTON}
                  >
                    <Link2 className="size-3.5" aria-hidden />
                  </button>
                ) : null}
                {expand ? (
                  <button
                    type="button"
                    onClick={expand}
                    aria-label="Expand image"
                    className={ROUND_BUTTON}
                  >
                    <Maximize2 className="size-3.5" aria-hidden />
                  </button>
                ) : null}
              </div>
            </div>
          </div>
        ) : null}
      </div>

      {hasFooter ? (
        <div className="min-w-0 px-1 pt-2">
          {show.title ? (
            <h3 className="line-clamp-2 text-[13px] leading-snug font-semibold text-foreground">
              {item.title}
            </h3>
          ) : null}
          {author ? (
            <p className="mt-0.5 truncate text-[11px] text-muted-foreground">{author}</p>
          ) : null}
        </div>
      ) : null}
    </motion.article>
  )
}

/** A loading placeholder shaped like a card, one ratio per column so the row looks uneven. */
export function MasonrySkeleton({ lane }: { lane: number }) {
  const ratio = SKELETON_RATIOS[lane % SKELETON_RATIOS.length]

  return (
    <div aria-hidden className="flex flex-col gap-2">
      <div
        className="w-full animate-pulse rounded-2xl bg-muted motion-reduce:animate-none"
        style={{ aspectRatio: `1 / ${ratio}` }}
      />
      <div className="h-3 w-3/4 animate-pulse rounded-full bg-muted motion-reduce:animate-none" />
    </div>
  )
}
