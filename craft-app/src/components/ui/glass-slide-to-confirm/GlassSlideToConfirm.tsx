import { ChevronRight } from 'lucide-react'
import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
  type PanInfo,
} from 'motion/react'
import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react'

import { cn } from '@/lib/utils'

import {
  CONFIRM_AT,
  HELD_SCALE,
  LENS_ZOOM,
  SETTLE_SPRING,
  SIZES,
  THUMB_SPRING,
} from './glass-slide-to-confirm.constants'
import type { GlassSlideToConfirmProps } from './glass-slide-to-confirm.types'

/**
 * Slide to confirm with a liquid-glass thumb. The thumb is a clear lens: the label behind it
 * shows through magnified and bent at the rim. Release past 90% to confirm, short of it and it
 * springs back. Enter or Space confirms from the keyboard.
 */
export function GlassSlideToConfirm({
  children,
  onConfirm,
  size = 'lg',
  fill = true,
  fillClassName = 'bg-foreground text-background',
  mirror = false,
  icon = <ChevronRight className="size-6" strokeWidth={2.5} />,
  successLabel,
  resetAfter = 0,
  disabled = false,
  className,
  ...props
}: GlassSlideToConfirmProps) {
  const reduced = useReducedMotion() ?? false
  const { height, pad, text } = SIZES[size]
  const thumb = height - pad * 2

  const track = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(0)
  const [held, setHeld] = useState(false)
  const [done, setDone] = useState(false)
  const [rim, setRim] = useState<string | null>(null)

  // how far the thumb can travel, and where it is
  const travel = Math.max(width - thumb - pad * 2, 0)
  const x = useMotionValue(0)
  const progress = useTransform(x, (value) => (travel ? value / travel : 0))
  const labelOpacity = useTransform(progress, [0, 0.6], [1, 0])
  const fillWidth = useTransform(x, (value) => value + thumb + pad * 2)
  // the lens holds a full-width copy of the track, shifted so it lines up with the real one,
  // and zoomed about the thumb's centre
  const lensShift = useTransform(x, (value) => -(value + pad))
  const lensOrigin = useTransform(x, (value) => `${value + pad + thumb / 2}px 50%`)

  useLayoutEffect(() => {
    const element = track.current
    if (!element) return
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width))
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  // a finished slide waits, then comes home on its own
  useEffect(() => {
    if (!done || !resetAfter) return
    const timer = setTimeout(() => {
      setDone(false)
      animate(x, 0, reduced ? { duration: 0 } : SETTLE_SPRING)
    }, resetAfter)
    return () => clearTimeout(timer)
  }, [done, resetAfter, reduced, x])

  const confirm = () => {
    setDone(true)
    animate(x, travel, reduced ? { duration: 0 } : THUMB_SPRING)
    onConfirm()
  }

  const handlePress = () => {
    setHeld(true)
    if (!mirror) return
    if (typeof mirror === 'string') return setRim(mirror)
    // true: borrow the colour of whatever sits right above the track
    const above = track.current?.previousElementSibling
    setRim(above ? getComputedStyle(above).backgroundColor : null)
  }

  const handleRelease = (_: unknown, info: PanInfo) => {
    setHeld(false)
    const past = x.get() + Math.max(info.velocity.x, 0) * 0.1 >= travel * CONFIRM_AT
    if (past) confirm()
    else animate(x, 0, reduced ? { duration: 0 } : THUMB_SPRING)
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (done || (event.key !== 'Enter' && event.key !== ' ')) return
    event.preventDefault()
    confirm()
  }

  const label = done && successLabel ? successLabel : children
  // the label keeps clear of the thumb: after it at the start, before it once confirmed
  const labelInset = done ? { paddingRight: thumb + pad } : { paddingLeft: thumb + pad }
  const locked = disabled || done

  return (
    <div
      ref={track}
      data-slot="glass-slide-to-confirm"
      data-state={done ? 'confirmed' : held ? 'held' : 'idle'}
      className={cn(
        'relative w-full overflow-hidden rounded-full bg-muted select-none',
        disabled && 'opacity-50',
        className,
      )}
      style={{ height }}
      {...props}
    >
      {fill && (
        <motion.div
          aria-hidden
          className={cn('absolute inset-y-0 left-0 rounded-full', fillClassName)}
          style={{ width: fillWidth }}
        />
      )}

      <motion.span
        aria-hidden={!done}
        className={cn(
          'pointer-events-none absolute inset-0 grid place-items-center font-semibold text-foreground',
          text,
        )}
        style={{ opacity: done ? 1 : labelOpacity, ...labelInset }}
      >
        {label}
      </motion.span>

      <motion.button
        type="button"
        aria-label={typeof children === 'string' ? children : 'Bestätigen'}
        disabled={locked}
        drag={locked ? false : 'x'}
        dragConstraints={{ left: 0, right: travel }}
        dragElastic={0.04}
        dragMomentum={false}
        onPointerDown={locked ? undefined : handlePress}
        onPointerUp={() => setHeld(false)}
        onDragEnd={handleRelease}
        onKeyDown={handleKeyDown}
        animate={{ scale: held && !reduced ? HELD_SCALE : 1 }}
        transition={THUMB_SPRING}
        className="absolute grid cursor-grab touch-none place-items-center overflow-hidden rounded-full text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring active:cursor-grabbing disabled:cursor-default"
        style={{ x, top: pad, left: pad, width: thumb, height: thumb }}
      >
        {/* the lens: the track seen through clear glass, zoomed and bent at the rim */}
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 overflow-hidden rounded-full"
        >
          <motion.span
            className={cn(
              'absolute inset-y-0 grid place-items-center font-semibold text-foreground',
              text,
            )}
            style={{
              left: lensShift,
              width,
              ...labelInset,
              // at rest past the end there is nothing to read through the glass
              opacity: done ? 0 : 1,
              scale: LENS_ZOOM,
              transformOrigin: lensOrigin,
            }}
          >
            {label}
          </motion.span>
        </span>
        {/* glass: a faint body, a bright upper rim, a soft lower edge and a drop shadow */}
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 rounded-full bg-white/10 shadow-[inset_0_1px_1px_rgb(255_255_255/0.7),inset_0_-2px_6px_rgb(0_0_0/0.12),0_6px_16px_-6px_rgb(0_0_0/0.35)] backdrop-blur-[0.5px] dark:bg-white/5 dark:shadow-[inset_0_1px_1px_rgb(255_255_255/0.35),inset_0_-2px_6px_rgb(0_0_0/0.4),0_6px_16px_-6px_rgb(0_0_0/0.6)]"
        />
        {/* the borrowed colour, caught in the rim only while the thumb is held */}
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 rounded-full transition-opacity duration-200"
          style={{
            opacity: held && rim ? 1 : 0,
            boxShadow: rim ? `inset 0 3px 6px -1px ${rim}, inset 0 0 0 1.5px ${rim}` : undefined,
          }}
        />
        {/* the icon steps aside while held, so the glass shows the label it is passing */}
        <span
          className={cn(
            'relative grid place-items-center transition-opacity duration-150',
            held && 'opacity-0',
          )}
        >
          {icon}
        </span>
      </motion.button>
    </div>
  )
}
