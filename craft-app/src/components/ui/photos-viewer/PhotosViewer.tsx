import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import {
  ChevronLeft,
  Ellipsis,
  Heart,
  Info,
  Share,
  SlidersHorizontal,
  Trash2,
} from 'lucide-react'
import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'

import { cn } from '@/lib/utils'

import {
  EASE_OUT,
  GLASS,
  LONG_PRESS_MS,
  MENU_ITEMS,
  SYSTEM_BLUE,
  THUMB_ACTIVE_MARGIN,
  THUMB_ACTIVE_W,
  THUMB_GAP,
  THUMB_W,
} from './photos-viewer.constants'
import type { PhotosViewerProps } from './photos-viewer.types'

const ICON = 'size-[4.4cqw] stroke-[1.9]'

/** Where the filmstrip has to sit so the current thumbnail is under the centre, in cqw. */
function stripOffset(index: number) {
  const before = index * (THUMB_W + THUMB_GAP) + THUMB_ACTIVE_MARGIN
  return 50 - (before + THUMB_ACTIVE_W / 2)
}

/**
 * An iOS Photos single-photo screen. Tap a thumbnail or use the arrow keys to change photo,
 * press and hold (or right-click) the photo for the copy menu, tap the heart to favourite it.
 */
export function PhotosViewer({
  photos,
  defaultIndex = 0,
  menuItems = MENU_ITEMS,
  onMenuSelect,
  onBack,
  onShare,
  onInfo,
  onAdjust,
  onDelete,
  className,
}: PhotosViewerProps) {
  const reduced = useReducedMotion() ?? false
  const [index, setIndex] = useState(() => Math.min(defaultIndex, Math.max(photos.length - 1, 0)))
  const [favourites, setFavourites] = useState<ReadonlySet<number>>(new Set())
  const [menu, setMenu] = useState<{ x: number; y: number } | null>(null)

  const mediaRef = useRef<HTMLDivElement>(null)
  const pressRef = useRef<{ timer: number; x: number; y: number } | null>(null)

  const photo = photos[index]
  const favourite = favourites.has(index)

  const go = (next: number) => {
    setMenu(null)
    setIndex(Math.max(0, Math.min(photos.length - 1, next)))
  }

  // close the menu on any press outside it or on Escape
  useEffect(() => {
    if (!menu) return
    const close = (event: Event) => {
      if (event instanceof KeyboardEvent && event.key !== 'Escape') return
      setMenu(null)
    }
    window.addEventListener('keydown', close)
    window.addEventListener('pointerdown', close)
    return () => {
      window.removeEventListener('keydown', close)
      window.removeEventListener('pointerdown', close)
    }
  }, [menu])

  const openMenuAt = (clientX: number, clientY: number) => {
    const box = mediaRef.current?.getBoundingClientRect()
    if (!box) return
    setMenu({ x: (clientX - box.left) / box.width, y: (clientY - box.top) / box.height })
  }

  const cancelPress = () => {
    if (pressRef.current) window.clearTimeout(pressRef.current.timer)
    pressRef.current = null
  }

  const startPress = (event: ReactPointerEvent) => {
    if (event.button !== 0) return
    const { clientX, clientY } = event
    cancelPress()
    pressRef.current = {
      x: clientX,
      y: clientY,
      timer: window.setTimeout(() => openMenuAt(clientX, clientY), LONG_PRESS_MS),
    }
  }

  const movePress = (event: ReactPointerEvent) => {
    const press = pressRef.current
    if (press && Math.hypot(event.clientX - press.x, event.clientY - press.y) > 8) cancelPress()
  }

  if (!photo) return null

  return (
    <section
      data-slot="photos-viewer"
      aria-label="Photo viewer"
      tabIndex={0}
      onKeyDown={(event) => {
        if (event.key === 'ArrowRight') go(index + 1)
        if (event.key === 'ArrowLeft') go(index - 1)
      }}
      className={cn(
        'relative aspect-[9/16] w-full max-w-[24rem] select-none overflow-hidden rounded-[7cqw] bg-white font-sans text-black outline-none [container-type:inline-size] focus-visible:ring-2 focus-visible:ring-[#0a7aff]/40',
        className,
      )}
      style={{ color: SYSTEM_BLUE }}
    >
      {/* top bar: back, date and time, more */}
      <header className="absolute inset-x-[7.4cqw] top-[29.6cqw] flex items-center justify-between">
        <button
          type="button"
          aria-label="Back"
          onClick={onBack}
          className={cn('grid size-[6.6cqw] place-items-center rounded-full', GLASS)}
        >
          <ChevronLeft className="size-[4cqw] stroke-[2.4]" />
        </button>
        <div className="text-center leading-tight">
          <p className="m-0 text-[3.2cqw] font-semibold text-black">{photo.title ?? 'Today'}</p>
          {photo.time ? (
            <p className="m-0 text-[2.25cqw] text-[#8a8a8e] tabular-nums">{photo.time}</p>
          ) : null}
        </div>
        <button
          type="button"
          aria-label="More"
          className={cn('grid size-[6.6cqw] place-items-center rounded-full', GLASS)}
        >
          <Ellipsis className="size-[4cqw] stroke-[2.6]" />
        </button>
      </header>

      {/* the photo, centred with even margins */}
      <div
        ref={mediaRef}
        className="absolute inset-x-[10cqw] top-1/2 -translate-y-1/2"
        onPointerDown={startPress}
        onPointerMove={movePress}
        onPointerUp={cancelPress}
        onPointerLeave={cancelPress}
        onContextMenu={(event) => {
          event.preventDefault()
          openMenuAt(event.clientX, event.clientY)
        }}
      >
        <AnimatePresence initial={false} mode="popLayout">
          <motion.img
            key={photo.src}
            src={photo.src}
            alt={photo.alt}
            draggable={false}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduced ? 0 : 0.2, ease: EASE_OUT }}
            className="block max-h-[100cqw] w-full rounded-[2.4cqw] object-cover"
          />
        </AnimatePresence>

        <AnimatePresence>
          {menu ? (
            <motion.div
              role="menu"
              aria-label="Photo actions"
              key="menu"
              onPointerDown={(event) => event.stopPropagation()}
              initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.9, y: '0.8cqw' }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, transition: { duration: 0.1 } }}
              transition={{ duration: 0.16, ease: EASE_OUT }}
              className="absolute z-10 flex origin-bottom -translate-x-1/2 -translate-y-full overflow-hidden rounded-[2.6cqw] bg-white text-[2.1cqw] text-black shadow-[0_0_0_.5px_rgb(0_0_0/.08),0_1cqw_4cqw_rgb(0_0_0/.18)]"
              style={{
                left: `clamp(22%, ${menu.x * 100}%, 78%)`,
                top: `max(6cqw, calc(${menu.y * 100}% - 2cqw))`,
              }}
            >
              {menuItems.map((label, itemIndex) => (
                <button
                  key={label}
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    onMenuSelect?.(label, itemIndex)
                    setMenu(null)
                  }}
                  className="whitespace-nowrap px-[2.4cqw] py-[1.5cqw] not-last:border-r not-last:border-black/10 hover:bg-black/5 active:bg-black/10"
                >
                  {label}
                </button>
              ))}
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>

      {/* filmstrip: the current photo opens wider and slides under the centre */}
      <div className="absolute inset-x-0 top-[144.5cqw] h-[6.1cqw] overflow-hidden" aria-label="Photos">
        <div
          className="flex h-full motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-[cubic-bezier(.22,1,.36,1)]"
          style={{ transform: `translateX(${stripOffset(index)}cqw)`, gap: `${THUMB_GAP}cqw` }}
        >
          {photos.map((item, itemIndex) => {
            const active = itemIndex === index
            return (
              <button
                key={`${item.src}-${itemIndex}`}
                type="button"
                aria-label={item.alt}
                aria-current={active ? 'true' : undefined}
                onClick={() => go(itemIndex)}
                className="h-full shrink-0 overflow-hidden motion-safe:transition-[width,margin] motion-safe:duration-300 motion-safe:ease-[cubic-bezier(.22,1,.36,1)]"
                style={{
                  width: `${active ? THUMB_ACTIVE_W : THUMB_W}cqw`,
                  marginInline: active ? `${THUMB_ACTIVE_MARGIN}cqw` : 0,
                }}
              >
                <img src={item.src} alt="" draggable={false} className="size-full object-cover" />
              </button>
            )
          })}
        </div>
      </div>

      {/* bottom bar: share, a pill of favourite / info / adjust, delete */}
      <footer className="absolute inset-x-[16.3cqw] top-[154.3cqw] flex items-center justify-between">
        <button
          type="button"
          aria-label="Share"
          onClick={() => onShare?.(index)}
          className={cn('grid size-[9cqw] place-items-center rounded-full', GLASS)}
        >
          <Share className={ICON} />
        </button>
        <div className={cn('flex h-[9cqw] items-center gap-[3.4cqw] rounded-full px-[4.6cqw]', GLASS)}>
          <button
            type="button"
            aria-label={favourite ? 'Unfavourite' : 'Favourite'}
            aria-pressed={favourite}
            onClick={() =>
              setFavourites((current) => {
                const next = new Set(current)
                if (next.has(index)) next.delete(index)
                else next.add(index)
                return next
              })
            }
            className="grid place-items-center"
          >
            <motion.span
              key={favourite ? 'on' : 'off'}
              initial={reduced || !favourite ? false : { scale: 0.7 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', duration: 0.35, bounce: 0.45 }}
              className="grid place-items-center"
            >
              <Heart className={ICON} fill={favourite ? 'currentColor' : 'none'} />
            </motion.span>
          </button>
          <button type="button" aria-label="Info" onClick={() => onInfo?.(index)} className="grid place-items-center">
            <Info className={ICON} />
          </button>
          <button type="button" aria-label="Adjust" onClick={() => onAdjust?.(index)} className="grid place-items-center">
            <SlidersHorizontal className={ICON} />
          </button>
        </div>
        <button
          type="button"
          aria-label="Delete"
          onClick={() => onDelete?.(index)}
          className={cn('grid size-[9cqw] place-items-center rounded-full', GLASS)}
        >
          <Trash2 className={ICON} />
        </button>
      </footer>
    </section>
  )
}
