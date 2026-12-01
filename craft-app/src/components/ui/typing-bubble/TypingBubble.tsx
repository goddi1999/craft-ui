import { motion, useReducedMotion } from 'motion/react'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'

import { cn } from '@/lib/utils'

import {
  BUBBLE_BLUE,
  BUBBLE_GLOW,
  CHAR_MS,
  EASE_OUT,
  ENTER_DURATION,
  GROW_DURATION,
} from './typing-bubble.constants'
import type { TypingBubbleProps } from './typing-bubble.types'
import { useTypedCount } from './use-typed-count'

/**
 * A media card with a blue message bubble under it that types its text out and grows a line at
 * a time. Change the `key` to replay it.
 */
export function TypingBubble({
  text,
  media,
  charMs = CHAR_MS,
  startDelay = 300,
  onDone,
  className,
}: TypingBubbleProps) {
  const reduced = useReducedMotion() ?? false
  const count = useTypedCount(text.length, charMs, startDelay, reduced)
  const done = count >= text.length

  // the bubble height follows the text a line at a time instead of snapping
  const innerRef = useRef<HTMLDivElement>(null)
  const [height, setHeight] = useState<number | 'auto'>('auto')
  useLayoutEffect(() => {
    const inner = innerRef.current
    if (!inner) return
    const measure = () => setHeight(inner.offsetHeight)
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(inner)
    return () => observer.disconnect()
  }, [])

  const doneRef = useRef(onDone)
  useEffect(() => {
    doneRef.current = onDone
  })
  useEffect(() => {
    if (done) doneRef.current?.()
  }, [done])

  return (
    <figure
      data-slot="typing-bubble"
      className={cn('m-0 flex w-full max-w-[22rem] flex-col items-stretch gap-2', className)}
    >
      {media ? (
        <div className="overflow-hidden rounded-[1.1rem] shadow-[0_12px_40px_-12px_rgb(0_0_0/.6)]">
          {media}
        </div>
      ) : null}

      <motion.figcaption
        initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.92, filter: 'blur(6px)' }}
        animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
        transition={{ duration: ENTER_DURATION, ease: EASE_OUT }}
        className="relative origin-bottom-right"
      >
        <motion.div
          animate={{ height }}
          initial={false}
          transition={{ duration: reduced ? 0 : GROW_DURATION, ease: EASE_OUT }}
          className="overflow-hidden rounded-[1.15rem] text-white"
          style={{ backgroundColor: BUBBLE_BLUE, boxShadow: BUBBLE_GLOW }}
        >
          <div ref={innerRef} className="px-3.5 py-2 text-[15px] leading-[1.3]">
            <span className="sr-only">{text}</span>
            <span aria-hidden="true">
              {text.slice(0, count)}
              {done ? null : (
                <span className="ml-px inline-block h-[1.05em] w-[2px] translate-y-[.18em] rounded-full bg-white/85" />
              )}
              {/* an invisible copy of one character keeps the first line from collapsing */}
              {count === 0 ? <span className="invisible">i</span> : null}
            </span>
          </div>
        </motion.div>
        {/* the tail sits outside the clipped bubble, bottom right, same blue */}
        <svg
          aria-hidden="true"
          viewBox="0 0 16 20"
          className="absolute -right-[6px] bottom-0 h-5 w-4"
          fill={BUBBLE_BLUE}
        >
          <path d="M0 0h4c0 9 4 15 12 19.5C9 20.5 4 19 0 15.5Z" />
        </svg>
      </motion.figcaption>
    </figure>
  )
}
