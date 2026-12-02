import { useReducedMotion } from 'motion/react'
import { useId, useRef, type KeyboardEvent, type PointerEvent as ReactPointerEvent } from 'react'

import { cn } from '@/lib/utils'

import { ACCENT, BAR_SPACE, CAPTION_SPACE } from './image-strip.constants'
import type { ImageStripProps } from './image-strip.types'
import { useImageStrip } from './use-image-strip'

const caption = (label: string, i: number, numbered: boolean) =>
  numbered ? `${String(i + 1).padStart(2, '0')}. ${label}` : label

/**
 * A strip of tall image panels you drag, flick or scroll sideways. Panels swell as they near
 * the focus and shrink towards the edges. Click a panel to bring it to the focus; with the
 * strip focused, the arrow keys step through it and Home / End jump to the ends.
 */
export function ImageStrip({
  items,
  panelWidth = 32,
  aspect = 2 / 3,
  minScale = 0.24,
  focus = 0.45,
  defaultIndex = 0,
  numbered = true,
  onIndexChange,
  className,
  style,
  ...props
}: ImageStripProps) {
  const reduced = useReducedMotion() ?? false
  const hintId = useId()
  const pressed = useRef<number | null>(null)
  const { rootRef, panels, captions, thumbRef, index, go, handlers } = useImageStrip({
    count: items.length,
    defaultIndex,
    panelWidth,
    aspect,
    minScale,
    focus,
    reduced,
    onIndexChange,
  })

  const onKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    const moves: Record<string, number> = {
      ArrowRight: index + 1,
      ArrowLeft: index - 1,
      Home: 0,
      End: items.length - 1,
    }
    if (!(event.key in moves)) return
    event.preventDefault()
    go(moves[event.key])
  }

  const onPointerDown = (event: ReactPointerEvent<HTMLElement>) => {
    const hit = (event.target as HTMLElement).closest<HTMLElement>('[data-strip-index]')
    pressed.current = hit ? Number(hit.dataset.stripIndex) : null
    handlers.onPointerDown(event)
  }

  const onPointerUp = (event: ReactPointerEvent<HTMLElement>) => {
    const tapped = handlers.onPointerUp(event)
    if (tapped && pressed.current !== null) go(pressed.current)
    pressed.current = null
  }

  const current = items[index]
  const height = panelWidth / aspect + CAPTION_SPACE + BAR_SPACE

  return (
    <section
      ref={rootRef}
      data-slot="image-strip"
      aria-roledescription="carousel"
      aria-label={props['aria-label'] ?? 'Image strip'}
      aria-describedby={hintId}
      tabIndex={0}
      onKeyDown={onKeyDown}
      onPointerDown={onPointerDown}
      onPointerMove={handlers.onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      className={cn(
        'relative w-full cursor-grab touch-pan-y select-none overflow-hidden outline-none [container-type:inline-size] active:cursor-grabbing focus-visible:ring-2 focus-visible:ring-white/40',
        className,
      )}
      style={{ aspectRatio: `100 / ${height}`, ...style }}
      {...props}
    >
      <ul className="m-0 list-none p-0">
        {items.map((item, i) => (
          <li
            key={item.id}
            data-strip-index={i}
            aria-current={i === index ? 'true' : undefined}
            aria-label={caption(item.label, i, numbered)}
          >
            <span
              ref={(element) => {
                captions.current[i] = element
              }}
              aria-hidden
              className="absolute bottom-0 left-0 whitespace-nowrap text-[1.05cqw] font-medium uppercase leading-none tracking-[0.02em] text-white will-change-transform"
            >
              {caption(item.label, i, numbered)}
            </span>
            <span
              ref={(element) => {
                panels.current[i] = element
              }}
              className="absolute left-0 block origin-bottom-left overflow-hidden bg-white/5 will-change-transform"
              style={{
                bottom: `${BAR_SPACE}cqw`,
                width: `${panelWidth}cqw`,
                height: `${panelWidth / aspect}cqw`,
              }}
            >
              <img
                src={item.image}
                alt={item.alt ?? ''}
                draggable={false}
                className="pointer-events-none size-full object-cover"
              />
            </span>
          </li>
        ))}
      </ul>

      {/* scroll bar: a red thumb on a faint track */}
      <span aria-hidden className="absolute inset-x-0 bottom-[0.6cqw] h-[0.3cqw] bg-white/10">
        <span
          ref={thumbRef}
          className="absolute inset-y-0 left-0 block will-change-transform"
          style={{ backgroundColor: ACCENT }}
        />
      </span>

      <p id={hintId} className="sr-only">
        Drag or scroll sideways, or use the arrow keys.
      </p>
      <p className="sr-only" aria-live="polite">
        {current ? caption(current.label, index, numbered) : null}
      </p>
    </section>
  )
}
