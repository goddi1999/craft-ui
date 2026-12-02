import {
  AnimatePresence,
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  type MotionValue,
} from 'motion/react'
import { ChevronRight, GalleryVerticalEnd, Menu } from 'lucide-react'
import { useRef, useState, type KeyboardEvent, type PointerEvent as ReactPointerEvent } from 'react'

import { cn } from '@/lib/utils'

import {
  ACCENT,
  CARD_CENTER_Y,
  CARD_H,
  CARD_LEFT,
  CARD_W,
  EASE_OUT,
  IMAGE_H,
  PREVIEW_OFFSET_X,
  PREVIEW_OFFSET_Y,
  PREVIEW_SPRING,
  PREVIEW_W,
  TIMELINE_BOTTOM,
  TIMELINE_TOP,
  type DeckTheme,
} from './post-deck.constants'
import type { PostDeckPost, PostDeckView } from './post-deck.types'
import { clamp, formatLong, formatMonth, formatRow, formatShort, stackPose } from './post-deck.utils'

type DeckCardProps = {
  post: PostDeckPost
  index: number
  active: boolean
  position: MotionValue<number>
  theme: DeckTheme
  onPick: (index: number) => void
}

/** One post in the pile. Its place, size, lean and haze all follow the deck's position. */
export function DeckCard({ post, index, active, position, theme, onPick }: DeckCardProps) {
  const pose = useTransform(position, (value) => stackPose(index - value))
  const transform = useTransform(pose, (value) => value.transform)
  const opacity = useTransform(pose, (value) => value.opacity)
  const zIndex = useTransform(pose, (value) => value.zIndex)
  const haze = useTransform(pose, (value) => value.haze)
  const visibility = useTransform(opacity, (value) => (value > 0 ? 'visible' : 'hidden'))

  return (
    <motion.button
      type="button"
      tabIndex={-1}
      aria-hidden={!active}
      aria-label={active ? `Open “${post.title}”` : undefined}
      onClick={() => onPick(index)}
      className="absolute flex origin-center flex-col items-stretch justify-start overflow-hidden p-0 text-left outline-none shadow-[0_2.4cqw_5cqw_-1.6cqw_rgb(0_0_0/.22),0_0_0_.07cqw_rgb(0_0_0/.04)] focus-visible:ring-2 focus-visible:ring-offset-2"
      style={{
        left: `${CARD_LEFT}cqw`,
        top: `${CARD_CENTER_Y - CARD_H / 2}cqw`,
        width: `${CARD_W}cqw`,
        height: `${CARD_H}cqw`,
        backgroundColor: theme.card,
        transform,
        opacity,
        zIndex,
        visibility,
        ['--tw-ring-color' as string]: ACCENT,
      }}
    >
      <img
        src={post.image}
        alt={post.imageAlt ?? ''}
        draggable={false}
        loading={Math.abs(index) < 6 ? 'eager' : 'lazy'}
        className="block w-full object-cover"
        style={{ height: `${IMAGE_H}cqw` }}
      />
      <span className="block px-[2.1cqw] pt-[5.4cqw]">
        <span className="block text-[1.9cqw] leading-tight tracking-[-0.01em]" style={{ color: theme.title }}>
          {post.title}
        </span>
        {post.excerpt ? (
          <span className="mt-[1cqw] block text-[1.3cqw] leading-snug" style={{ color: theme.muted }}>
            {post.excerpt}
          </span>
        ) : null}
        <span className="mt-[1cqw] block text-[1.15cqw]" style={{ color: theme.faint }}>
          {formatLong(post.date)}
        </span>
      </span>
      {/* older cards wash out towards the page */}
      <motion.span
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{ backgroundColor: theme.page, opacity: haze }}
      />
    </motion.button>
  )
}

type TimelineProps = {
  posts: PostDeckPost[]
  stops: number[]
  index: number
  position: MotionValue<number>
  theme: DeckTheme
  onScrub: (index: number) => void
}

const toTop = (stop: number) => TIMELINE_TOP + (TIMELINE_BOTTOM - TIMELINE_TOP) * stop

/** Ticks for every post along a ruler, oldest at the top; drag it or use the arrow keys. */
export function Timeline({ posts, stops, index, position, theme, onScrub }: TimelineProps) {
  const railRef = useRef<HTMLDivElement>(null)
  const [dragging, setDragging] = useState(false)
  const markerTop = useTransform(position, (value) => {
    const low = clamp(Math.floor(value), 0, stops.length - 1)
    const high = clamp(Math.ceil(value), 0, stops.length - 1)
    const stop = stops[low] + (stops[high] - stops[low]) * (value - low)
    return `${toTop(stop)}cqw`
  })

  const pickAt = (clientY: number) => {
    const rail = railRef.current?.getBoundingClientRect()
    if (!rail) return
    const fraction = clamp((clientY - rail.top) / rail.height, 0, 1)
    let best = 0
    stops.forEach((stop, i) => {
      if (Math.abs(stop - fraction) < Math.abs(stops[best] - fraction)) best = i
    })
    onScrub(best)
  }

  const onPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return
    event.currentTarget.setPointerCapture(event.pointerId)
    setDragging(true)
    pickAt(event.clientY)
  }

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const moves: Record<string, number> = {
      ArrowUp: index + 1,
      ArrowRight: index + 1,
      ArrowDown: index - 1,
      ArrowLeft: index - 1,
      Home: posts.length - 1,
      End: 0,
    }
    if (!(event.key in moves)) return
    event.preventDefault()
    event.stopPropagation()
    onScrub(clamp(moves[event.key], 0, posts.length - 1))
  }

  const post = posts[index]
  const ruler = Array.from({ length: 48 }, (_, i) => i / 47)

  return (
    <div
      role="slider"
      tabIndex={0}
      aria-label="Timeline"
      aria-orientation="vertical"
      aria-valuemin={0}
      aria-valuemax={posts.length - 1}
      aria-valuenow={index}
      aria-valuetext={post ? `${post.title}, ${formatLong(post.date)}` : undefined}
      onPointerDown={onPointerDown}
      onPointerMove={(event) => dragging && pickAt(event.clientY)}
      onPointerUp={() => setDragging(false)}
      onPointerCancel={() => setDragging(false)}
      onKeyDown={onKeyDown}
      className={cn(
        'absolute inset-y-0 right-0 w-[9cqw] touch-none select-none outline-none focus-visible:[&_[data-rail]]:outline-2 focus-visible:[&_[data-rail]]:outline-offset-4',
        dragging ? 'cursor-grabbing' : 'cursor-grab',
      )}
      style={{ ['--tw-outline-color' as string]: ACCENT, outlineColor: ACCENT }}
    >
      <span
        className="absolute right-[1.4cqw] text-[0.95cqw] tabular-nums"
        style={{ top: `${TIMELINE_TOP - 1.8}cqw`, color: theme.faint }}
      >
        {posts.length ? formatMonth(posts[posts.length - 1].date) : null}
      </span>

      <div
        ref={railRef}
        data-rail
        className="absolute right-[1.4cqw] w-[1.9cqw]"
        style={{ top: `${TIMELINE_TOP}cqw`, height: `${TIMELINE_BOTTOM - TIMELINE_TOP}cqw` }}
      >
        {ruler.map((stop) => (
          <span
            key={stop}
            aria-hidden
            className="absolute right-0 h-px w-[1.1cqw] opacity-50"
            style={{ top: `${stop * 100}%`, backgroundColor: theme.tick }}
          />
        ))}
        {stops.map((stop, i) => (
          <span
            key={posts[i].id}
            aria-hidden
            className="absolute right-0 flex w-full flex-col gap-[0.2cqw]"
            style={{ top: `calc(${stop * 100}% - 0.15cqw)` }}
          >
            <span className="h-px w-full" style={{ backgroundColor: theme.tick }} />
            <span className="h-px w-full" style={{ backgroundColor: theme.tick }} />
          </span>
        ))}
      </div>

      {/* the current post: a longer orange tick with its date */}
      <motion.span
        aria-hidden
        className="absolute right-[1.4cqw] flex -translate-y-1/2 items-center gap-[0.5cqw]"
        style={{ top: markerTop }}
      >
        <span className="text-[1cqw] font-semibold tabular-nums whitespace-nowrap" style={{ color: ACCENT }}>
          {post ? formatShort(post.date) : null}
        </span>
        <span className="h-[0.15cqw] w-[2.9cqw] rounded-full" style={{ backgroundColor: ACCENT }} />
      </motion.span>

      <span
        className="absolute right-[1.4cqw] text-[0.95cqw] font-semibold"
        style={{ top: `${TIMELINE_BOTTOM + 0.8}cqw`, color: ACCENT }}
      >
        Now
      </span>
    </div>
  )
}

type ViewToggleProps = {
  view: PostDeckView
  theme: DeckTheme
  onChange: (view: PostDeckView) => void
}

/** Two icon buttons in a pill; the pressed one sits on a raised chip. */
export function ViewToggle({ view, theme, onChange }: ViewToggleProps) {
  const options = [
    { value: 'stack' as const, label: 'Stack view', Icon: GalleryVerticalEnd },
    { value: 'list' as const, label: 'List view', Icon: Menu },
  ]
  return (
    <div
      role="group"
      aria-label="View"
      className="absolute right-[6.9cqw] top-[3cqw] z-[1100] flex gap-[0.3cqw] rounded-[1cqw] p-[0.3cqw] shadow-[inset_0_0_0_.07cqw_rgb(0_0_0/.04)]"
      style={{ backgroundColor: theme.pill }}
    >
      {options.map(({ value, label, Icon }) => {
        const pressed = view === value
        return (
          <button
            key={value}
            type="button"
            aria-label={label}
            aria-pressed={pressed}
            onClick={() => onChange(value)}
            className={cn(
              'grid h-[2.8cqw] w-[3.9cqw] place-items-center rounded-[0.7cqw] outline-none transition-[background-color,box-shadow,transform] duration-150 ease-out active:scale-[0.97] focus-visible:ring-2',
              pressed && 'shadow-[0_.1cqw_.3cqw_rgb(0_0_0/.1)]',
            )}
            style={{
              backgroundColor: pressed ? theme.pillActive : 'transparent',
              color: pressed ? theme.title : theme.muted,
              ['--tw-ring-color' as string]: ACCENT,
            }}
          >
            <Icon aria-hidden className="size-[1.55cqw] stroke-[1.6]" />
          </button>
        )
      })}
    </div>
  )
}

type ListViewProps = {
  posts: PostDeckPost[]
  index: number
  theme: DeckTheme
  reduced: boolean
  onOpen: (index: number) => void
}

/** Every post as a row. With a mouse, hovering a row floats its image beside the cursor. */
export function ListView({ posts, index, theme, reduced, onOpen }: ListViewProps) {
  const wrapRef = useRef<HTMLDivElement>(null)
  const [hovered, setHovered] = useState<number | null>(null)
  const pointerX = useMotionValue(0)
  const pointerY = useMotionValue(0)
  const x = useSpring(pointerX, reduced ? { duration: 0 } : PREVIEW_SPRING)
  const y = useSpring(pointerY, reduced ? { duration: 0 } : PREVIEW_SPRING)

  const track = (event: ReactPointerEvent) => {
    const box = wrapRef.current?.getBoundingClientRect()
    if (!box) return
    const cqw = box.width / 100
    const nextX = event.clientX - box.left + PREVIEW_OFFSET_X * cqw
    const nextY = event.clientY - box.top + PREVIEW_OFFSET_Y * cqw
    // the first hover places the preview at once; after that it trails
    if (hovered === null) {
      x.jump(nextX)
      y.jump(nextY)
    }
    pointerX.set(nextX)
    pointerY.set(nextY)
  }

  const preview = hovered === null ? null : posts[hovered]

  return (
    <div ref={wrapRef} className="absolute inset-0" onPointerLeave={() => setHovered(null)}>
      <ul
        aria-label="Posts"
        className="m-0 h-full list-none overflow-y-auto p-0 pt-[6.4cqw] [scrollbar-width:none]"
      >
        {posts.map((post, i) => (
          <li key={post.id}>
            <button
              type="button"
              aria-current={i === index ? 'true' : undefined}
              onClick={() => onOpen(i)}
              onPointerMove={(event) => {
                if (event.pointerType !== 'mouse') return
                track(event)
                if (hovered !== i) setHovered(i)
              }}
              className="grid w-full grid-cols-[8.3cqw_1fr_1fr_2cqw] items-center border-0 border-b border-solid py-[0.95cqw] pr-[3.5cqw] pl-[4.1cqw] text-left outline-none transition-colors duration-150 ease-out focus-visible:ring-2 focus-visible:ring-inset"
              style={{
                borderColor: theme.rule,
                backgroundColor: hovered === i ? theme.rowHover : 'transparent',
                ['--tw-ring-color' as string]: ACCENT,
              }}
            >
              <span className="text-[1.07cqw] tabular-nums" style={{ color: theme.faint }}>
                {formatRow(post.date)}
              </span>
              <span className="truncate text-[1.25cqw]" style={{ color: theme.title }}>
                {post.title}
              </span>
              <span className="truncate text-[1.07cqw]" style={{ color: theme.faint }}>
                {post.excerpt}
              </span>
              <ChevronRight aria-hidden className="size-[1.2cqw] justify-self-end" style={{ color: theme.muted }} />
            </button>
          </li>
        ))}
      </ul>

      <AnimatePresence>
        {preview ? (
          <motion.div
            key="preview"
            aria-hidden
            initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.12 } }}
            transition={{ duration: 0.18, ease: EASE_OUT }}
            className="pointer-events-none absolute top-0 left-0 z-10 overflow-hidden shadow-[0_2cqw_4cqw_-1cqw_rgb(0_0_0/.3)]"
            style={{ x, y, width: `${PREVIEW_W}cqw`, aspectRatio: '385 / 250' }}
          >
            <img src={preview.image} alt="" className="size-full object-cover" />
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  )
}
