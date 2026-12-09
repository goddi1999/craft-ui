import { useLayoutEffect, useMemo, useRef, useState } from 'react'
import { useReducedMotion } from 'motion/react'

import { cn } from '@/lib/utils'

import {
  COLUMN_DEPTH,
  FLOOR_Y,
  HALF_WIDTH,
  PERSPECTIVE,
  SEARCH_DELAY_MS,
  STACK_MAX,
  WORD_DEPTH,
} from './tunnel-gallery.constants'
import { TunnelStack } from './tunnel-gallery-stack'
import { TunnelViewer } from './tunnel-gallery-viewer'
import type { TunnelGalleryProps } from './tunnel-gallery.types'
import { layoutTunnel } from './tunnel-gallery.utils'
import { useTunnelSearch } from './use-tunnel-search'
import { useTunnelWalk } from './use-tunnel-walk'

/** The corridor is drawn for this stage width and scaled down to fit smaller ones. */
const DESIGN_WIDTH = 1100

/**
 * A dark corridor lined with glowing screens, after a video-wall installation. Scroll, drag or
 * use the arrow keys to walk it; it drifts forward on its own when left alone, and loops so it
 * never ends. Screens come out of the dark ahead and fade as you pass them; the nearest one is
 * outlined and named. Pressing a screen flies its photo to the middle of the viewport; × flies it
 * back to its screen.
 */
export function TunnelGallery({
  items,
  floorText = 'THINK',
  speed = 70,
  length = 16,
  height = 560,
  onItemOpen,
  query = '',
  search,
  searchDelay = SEARCH_DELAY_MS,
  maxResults = STACK_MAX,
  showCaption = true,
  label = 'Gallery',
  className,
  style,
  ...props
}: TunnelGalleryProps) {
  const reduced = useReducedMotion() ?? false
  const stage = useRef<HTMLDivElement>(null)
  const screenRefs = useRef<(HTMLDivElement | null)[]>([])
  const wordRefs = useRef<(HTMLDivElement | null)[]>([])
  const [width, setWidth] = useState(DESIGN_WIDTH)
  const scale = Math.min(1, width / DESIGN_WIDTH)
  const [hovered, setHovered] = useState<number | null>(null)
  const [focused, setFocused] = useState(false)
  const [opened, setOpened] = useState<number | null>(null)
  const [closing, setClosing] = useState(false)

  const screens = useMemo(() => layoutTunnel(items, length), [items, length])
  const loop = length * COLUMN_DEPTH
  const words = floorText ? Math.round(loop / WORD_DEPTH) : 0

  useLayoutEffect(() => {
    const el = stage.current
    if (!el) return
    const observer = new ResizeObserver(([entry]) => {
      setWidth(entry?.contentRect.width ?? DESIGN_WIDTH)
    })
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  const found = useTunnelSearch({
    items,
    screens,
    query,
    delay: searchDelay,
    max: maxResults,
    stage,
    screenRefs,
  })
  const searching = found.decks.length > 0

  const { front, touched, handlers } = useTunnelWalk({
    screens,
    loop,
    words,
    floorY: FLOOR_Y,
    speed,
    reduced,
    paused: opened !== null || searching,
    stage,
    screenRefs,
    wordRefs,
  })

  const named = hovered ?? front

  const open = (index: number) => {
    const screen = screens[index]
    if (!screen || opened !== null) return
    setHovered(null)
    setClosing(false)
    setOpened(index)
    onItemOpen?.(screen.item)
  }
  const source = () =>
    opened === null ? null : (screenRefs.current[opened]?.getBoundingClientRect() ?? null)
  const handleClosed = () => {
    setOpened(null)
    setClosing(false)
    stage.current?.focus({ preventScroll: true })
  }
  const current = screens[named]?.item

  return (
    <div
      {...props}
      ref={stage}
      data-slot="tunnel-gallery"
      role="group"
      aria-roledescription="tunnel gallery"
      aria-label={`${label}. Scroll or use the arrow keys to walk, Enter opens the highlighted screen.`}
      tabIndex={0}
      {...handlers}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      onKeyDown={(event) => {
        // keys typed into the search or pressed on the results are theirs, not the corridor's
        if (event.target !== event.currentTarget) return
        handlers.onKeyDown(event)
        if ((event.key === 'Enter' || event.key === ' ') && screens[front]) {
          event.preventDefault()
          open(front)
        }
      }}
      className={cn(
        'relative cursor-grab touch-none overflow-hidden rounded-3xl bg-black outline-none select-none focus-visible:ring-2 focus-visible:ring-ring active:cursor-grabbing',
        className,
      )}
      style={{ height, ...style }}
    >
      {/* light at the far end of the corridor */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 30% 22% at 50% 44%, rgb(150 170 255 / 0.16), transparent 70%)',
        }}
      />

      <div
        className="absolute top-[44%] left-1/2 size-0"
        style={{ perspective: PERSPECTIVE, transform: `scale(${scale})` }}
      >
        <div className="relative transform-3d">
          {/* the floor, faintly lit near you and lost in the dark ahead */}
          <div
            aria-hidden
            className="absolute"
            style={{
              width: HALF_WIDTH * 2,
              height: loop,
              left: -HALF_WIDTH,
              top: -loop / 2,
              transform: `translate3d(0, ${FLOOR_Y + 1}px, ${-loop / 2 + 400}px) rotateX(90deg)`,
              background:
                'linear-gradient(to top, rgb(255 255 255 / 0.07), rgb(255 255 255 / 0.015) 30%, transparent 70%)',
            }}
          />

          {Array.from({ length: words }, (_, index) => (
            <div
              key={index}
              ref={(el) => {
                wordRefs.current[index] = el
              }}
              aria-hidden
              className="absolute top-0 left-0 w-[400px] text-center text-[44px] leading-none font-black tracking-[0.14em] text-white/45"
              style={{ marginLeft: -200, marginTop: -22 }}
            >
              {floorText}
            </div>
          ))}

          {screens.map((screen, index) => (
            <div
              key={screen.key}
              ref={(el) => {
                screenRefs.current[index] = el
              }}
              className="absolute top-0 left-0"
              style={{
                width: screen.width,
                height: screen.height,
                marginLeft: -screen.width / 2,
                marginTop: -screen.height / 2,
                visibility: 'hidden',
              }}
            >
              <button
                type="button"
                tabIndex={-1}
                aria-label={screen.item.title}
                onClick={() => open(index)}
                onPointerEnter={(event) => {
                  if (event.pointerType === 'mouse') setHovered(index)
                }}
                onPointerLeave={() => setHovered((value) => (value === index ? null : value))}
                data-front={index === named || undefined}
                data-open={index === opened || found.lent.has(index) || undefined}
                className="group size-full cursor-pointer overflow-hidden rounded-[6px] bg-neutral-950 shadow-[0_0_44px_-8px_rgb(200_215_255/0.35)] ring-[5px] ring-neutral-900 outline-none transition-[scale,box-shadow] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] data-front:shadow-[0_0_64px_-4px_rgb(220_230_255/0.55)] data-front:ring-neutral-700 data-open:opacity-0 motion-reduce:transition-none [@media(hover:hover)_and_(pointer:fine)]:hover:scale-[1.05]"
              >
                <img
                  src={screen.item.src}
                  alt=""
                  decoding="async"
                  draggable={false}
                  className="size-full object-cover brightness-90 group-data-front:brightness-110"
                />
                {/* scan lines, so it reads as a screen rather than a print */}
                <span
                  aria-hidden
                  className="pointer-events-none absolute inset-0 bg-[repeating-linear-gradient(to_bottom,rgb(0_0_0/0.18)_0_1px,transparent_1px_3px)]"
                />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* the dark closing in at the edges */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_75%_70%_at_50%_45%,transparent_55%,rgb(0_0_0/0.75))]"
      />

      {showCaption && !searching ? (
        <div
          aria-live={focused ? 'polite' : 'off'}
          className="pointer-events-none absolute right-5 bottom-5 left-5 flex items-end justify-between gap-4"
        >
          <div className="min-h-10 min-w-0">
            {current ? (
              <div
                key={screens[named]?.key}
                className="flex flex-col transition-[opacity,translate] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] starting:translate-y-1 starting:opacity-0"
              >
                <span className="font-mono text-[10px] tracking-[0.2em] text-white/50 uppercase">
                  Now showing
                </span>
                <span className="truncate text-sm font-semibold text-white">{current.title}</span>
                {current.subtitle ? (
                  <span className="truncate text-xs text-white/60">{current.subtitle}</span>
                ) : null}
              </div>
            ) : null}
          </div>
          <span
            className={cn(
              'shrink-0 rounded-full bg-white/10 px-3 py-1 text-xs text-white/80 backdrop-blur-md transition-opacity duration-300',
              touched && 'opacity-0',
            )}
          >
            Scroll or drag to walk
          </span>
        </div>
      ) : null}
      {found.decks.map((deck) => (
        <TunnelStack
          key={deck.id}
          id={deck.id}
          items={deck.items}
          ratios={found.ratios}
          stage={{ width, height }}
          leaving={deck.leaving}
          reduced={reduced}
          locate={found.locate}
          rectOf={found.rectOf}
          onClaim={found.claim}
          onLeft={found.release}
          onDismiss={found.dismiss}
        />
      ))}

      {found.empty ? (
        <p
          role="status"
          className="pointer-events-none absolute top-1/2 left-1/2 z-10 -translate-1/2 rounded-full bg-white/10 px-4 py-2 text-sm text-white/80 backdrop-blur-md transition-[opacity,scale] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] starting:scale-95 starting:opacity-0"
        >
          No photos match “{found.term}”
        </p>
      ) : null}

      {search ? (
        <div
          className="absolute inset-x-4 top-4 z-20 mx-auto max-w-xl"
          onPointerDown={(event) => event.stopPropagation()}
        >
          {search}
        </div>
      ) : null}

      {opened !== null && screens[opened] ? (
        <TunnelViewer
          item={screens[opened].item}
          ratio={screens[opened].width / screens[opened].height}
          source={source}
          reduced={reduced}
          closing={closing}
          onRequestClose={() => setClosing(true)}
          onClosed={handleClosed}
        />
      ) : null}
    </div>
  )
}
