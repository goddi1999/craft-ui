import {
  animate,
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from 'motion/react'
import { useCallback, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'

import { cn } from '@/lib/utils'

import {
  BLOB_COLOR,
  BLOB_GROW_SPRING,
  BLOB_SPRING,
  MORPH_LETTER,
  MORPH_STAGGER,
} from './blob-card-rail.constants'
import type { BlobCardProps, LetterMorphCardProps } from './blob-card-rail.types'

/**
 * A big disc behind the card's text. Point at the card and it swells and trails the cursor
 * on a spring; leave and it drifts back. Fills its parent (use it inside a rail item).
 */
export function BlobCard({
  color = BLOB_COLOR,
  rest = [0.79, 0.44],
  size = 0.6,
  grow = 1.18,
  crosshair = true,
  className,
  children,
  ...props
}: BlobCardProps) {
  const reduced = useReducedMotion() ?? false
  const offsetX = useMotionValue(0)
  const offsetY = useMotionValue(0)
  const x = useSpring(offsetX, BLOB_SPRING)
  const y = useSpring(offsetY, BLOB_SPRING)
  const scale = useMotionValue(1)

  const follow = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (reduced) return
    const box = event.currentTarget.getBoundingClientRect()
    offsetX.set(event.clientX - (box.left + rest[0] * box.width))
    offsetY.set(event.clientY - (box.top + rest[1] * box.height))
  }

  const settle = () => {
    offsetX.set(0)
    offsetY.set(0)
    if (!reduced) animate(scale, 1, BLOB_GROW_SPRING)
  }

  return (
    <div
      data-slot="blob-card"
      onPointerEnter={(event) => {
        if (reduced) return
        animate(scale, grow, BLOB_GROW_SPRING)
        follow(event)
      }}
      onPointerMove={follow}
      onPointerLeave={settle}
      onPointerCancel={settle}
      className={cn('absolute inset-0 overflow-hidden [container-type:inline-size]', className)}
      {...props}
    >
      <motion.span
        aria-hidden
        className="pointer-events-none absolute grid aspect-square place-items-center rounded-full"
        style={{
          width: `${size * 100}cqw`,
          left: `calc(${rest[0] * 100}% - ${size * 50}cqw)`,
          top: `calc(${rest[1] * 100}% - ${size * 50}cqw)`,
          backgroundColor: color,
          x,
          y,
          scale,
        }}
      >
        {crosshair ? (
          <span className="relative block size-[2.4cqw]">
            <span className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-black/80" />
            <span className="absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-black/80" />
          </span>
        ) : null}
      </motion.span>
      <div className="relative">{children}</div>
    </div>
  )
}

/**
 * One big word that turns into the next, letter by letter from the left, when the card
 * scrolls into view, on hover, on focus and on click.
 */
export function LetterMorphCard({
  words,
  stagger = MORPH_STAGGER,
  className,
  onClick,
  onPointerEnter,
  onFocus,
  ...props
}: LetterMorphCardProps) {
  const reduced = useReducedMotion() ?? false
  const [shown, setShown] = useState(words[0] ?? '')
  const [target, setTarget] = useState(0)
  const ref = useRef<HTMLButtonElement>(null)
  const state = useRef({ shown: words[0] ?? '', target: 0, busy: false })
  const timers = useRef<ReturnType<typeof setTimeout>[]>([])

  useEffect(() => {
    state.current.shown = shown
  }, [shown])

  const morph = useCallback(() => {
    if (state.current.busy || words.length < 2) return
    const from = state.current.shown
    const next = (state.current.target + 1) % words.length
    const to = words[next]
    state.current.target = next
    state.current.busy = true
    setTarget(next)
    const steps = Math.max(from.length, to.length)
    const step = reduced ? 0 : stagger
    for (let i = 0; i < steps; i += 1) {
      timers.current.push(
        setTimeout(() => {
          setShown(to.slice(0, i + 1) + from.slice(i + 1))
          if (i === steps - 1) state.current.busy = false
        }, i * step),
      )
    }
  }, [reduced, stagger, words])

  // morph once each time the card comes into view
  useEffect(() => {
    const element = ref.current
    if (!element) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) morph()
      },
      { threshold: 0.6 },
    )
    observer.observe(element)
    return () => observer.disconnect()
  }, [morph])

  useEffect(() => {
    const pending = timers.current
    return () => pending.forEach(clearTimeout)
  }, [])

  return (
    <button
      ref={ref}
      type="button"
      data-slot="letter-morph-card"
      aria-label={`${words[target]}. Show next word`}
      onClick={(event) => {
        morph()
        onClick?.(event)
      }}
      onPointerEnter={(event) => {
        if (event.pointerType === 'mouse') morph()
        onPointerEnter?.(event)
      }}
      onFocus={(event) => {
        morph()
        onFocus?.(event)
      }}
      className={cn(
        'absolute inset-0 flex items-end overflow-hidden bg-transparent p-0 pb-[4cqw] pl-[3cqw] text-left outline-none [container-type:inline-size] focus-visible:ring-2 focus-visible:ring-black/40 focus-visible:ring-inset',
        className,
      )}
      {...props}
    >
      <span
        aria-hidden
        className="flex whitespace-pre text-[34cqw] leading-[0.74] font-medium tracking-[-0.05em]"
      >
        <AnimatePresence initial={false}>
          {shown.split('').map((letter, i) => (
            <motion.span
              key={`${i}-${letter}`}
              className="inline-block"
              initial={reduced ? { opacity: 0 } : { opacity: 0, transform: 'translateY(0.08em)', filter: 'blur(6px)' }}
              animate={{ opacity: 1, transform: 'translateY(0em)', filter: 'blur(0px)' }}
              transition={MORPH_LETTER}
            >
              {letter}
            </motion.span>
          ))}
        </AnimatePresence>
      </span>
    </button>
  )
}
