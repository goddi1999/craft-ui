import { motion, useMotionValue, useReducedMotion, useSpring, useTransform, type MotionValue } from 'motion/react'
import {
  useCallback,
  useLayoutEffect,
  useRef,
  useState,
  type FocusEvent,
  type KeyboardEvent,
  type PointerEvent,
} from 'react'

import { cn } from '@/lib/utils'

import {
  ACCENT,
  DOT_SIZE,
  HIT_SLOP_Y,
  LABEL_FADE,
  LINE_OVERHANG_BOTTOM,
  LINE_OVERHANG_TOP,
  LINE_W,
  MARKER_SPRING,
  PAD_BOTTOM,
  PAD_TOP,
} from './activity-bars.constants'
import type { ActivityBarsDatum, ActivityBarsProps } from './activity-bars.types'
import { clamp, formatClock, formatDay } from './activity-bars.utils'
import { useNow } from './use-now'

type Geometry = { left: number; top: number; width: number; height: number; rootW: number; rootH: number }

/** A spring that can also be jumped straight to its target, for reduced motion. */
function useSprung(initial: number) {
  const raw = useMotionValue(initial)
  const sprung = useSpring(raw, MARKER_SPRING)
  return [raw, sprung] as const
}

/**
 * A dense chart of thin grey bars with one orange marker. Over the bars it is a scrub line with
 * the day's read-out; off them it pulls up through a capsule into a dot that follows the pointer
 * and shows the live time.
 */
export function ActivityBars({
  data,
  height = 160,
  color = ACCENT,
  idleLabel,
  label = 'Activity per day',
  onActiveChange,
  className,
}: ActivityBarsProps) {
  const reduced = useReducedMotion() ?? false
  const rootRef = useRef<HTMLDivElement>(null)
  const barsRef = useRef<HTMLDivElement>(null)
  const geo = useRef<Geometry>({ left: 0, top: PAD_TOP, width: 0, height, rootW: 0, rootH: 0 })
  const dotAt = useRef<{ x: number; y: number } | null>(null)
  const activeRef = useRef<number | null>(null)

  const [active, setActive] = useState<number | null>(null)
  // the line read-out keeps the last day while it fades out
  const [shown, setShown] = useState(0)

  const [rawX, x] = useSprung(0)
  const [rawY, y] = useSprung(PAD_TOP / 2)
  const [rawW, w] = useSprung(DOT_SIZE)
  const [rawH, h] = useSprung(DOT_SIZE)

  const place = useCallback(
    (nx: number, ny: number, nw: number, nh: number, jump = false) => {
      const pairs: [MotionValue<number>, MotionValue<number>, number][] = [
        [rawX, x, nx],
        [rawY, y, ny],
        [rawW, w, nw],
        [rawH, h, nh],
      ]
      for (const [raw, sprung, value] of pairs) {
        raw.set(value)
        if (jump || reduced) sprung.jump(value)
      }
    },
    [rawX, rawY, rawW, rawH, x, y, w, h, reduced],
  )

  const placeLine = useCallback(
    (index: number, jump = false) => {
      const g = geo.current
      const slot = g.width / Math.max(1, data.length)
      const top = g.top - LINE_OVERHANG_TOP
      const bottom = g.top + g.height + LINE_OVERHANG_BOTTOM
      place(g.left + (index + 0.5) * slot, (top + bottom) / 2, LINE_W, bottom - top, jump)
    },
    [data.length, place],
  )

  const placeDot = useCallback(
    (px: number, py: number, jump = false) => {
      const g = geo.current
      const r = DOT_SIZE / 2
      const nx = clamp(px, r, Math.max(r, g.rootW - r))
      const ny = clamp(py, r + 14, Math.max(r, g.rootH - r - 14))
      dotAt.current = { x: nx, y: ny }
      place(nx, ny, DOT_SIZE, DOT_SIZE, jump)
    },
    [place],
  )

  const setActiveIndex = useCallback(
    (index: number | null) => {
      if (activeRef.current === index) return
      activeRef.current = index
      setActive(index)
      if (index !== null) setShown(index)
      onActiveChange?.(index)
    },
    [onActiveChange],
  )

  // measure, park the dot top-left on first layout, and keep the marker on its bar on resize
  useLayoutEffect(() => {
    const root = rootRef.current
    const bars = barsRef.current
    if (!root || !bars) return
    let first = true
    const measure = () => {
      geo.current = {
        left: bars.offsetLeft,
        top: bars.offsetTop,
        width: bars.offsetWidth,
        height: bars.offsetHeight,
        rootW: root.offsetWidth,
        rootH: root.offsetHeight,
      }
      if (activeRef.current !== null) placeLine(activeRef.current, true)
      else if (first || !dotAt.current) placeDot(bars.offsetLeft + DOT_SIZE / 2, PAD_TOP / 2, true)
      else placeDot(dotAt.current.x, dotAt.current.y, true)
      first = false
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(root)
    return () => observer.disconnect()
  }, [placeDot, placeLine])

  const indexAt = (px: number, py: number) => {
    const g = geo.current
    const inX = px >= g.left && px <= g.left + g.width
    const inY = py >= g.top - HIT_SLOP_Y && py <= g.top + g.height + HIT_SLOP_Y
    if (!inX || !inY || data.length === 0) return null
    return clamp(Math.floor(((px - g.left) / g.width) * data.length), 0, data.length - 1)
  }

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect()
    const px = event.clientX - rect.left
    const py = event.clientY - rect.top
    const index = indexAt(px, py)
    if (index === null) placeDot(px, py)
    else placeLine(index)
    setActiveIndex(index)
  }

  const onPointerLeave = (event: PointerEvent<HTMLDivElement>) => {
    if (activeRef.current === null) return
    const rect = event.currentTarget.getBoundingClientRect()
    placeDot(event.clientX - rect.left, event.clientY - rect.top)
    setActiveIndex(null)
  }

  const parkDot = () => {
    const at = dotAt.current
    placeDot(at?.x ?? geo.current.left + DOT_SIZE / 2, at?.y ?? PAD_TOP / 2)
    setActiveIndex(null)
  }

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const last = data.length - 1
    if (last < 0) return
    const from = activeRef.current ?? last
    let next: number | null = null
    if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') next = from - 1
    else if (event.key === 'ArrowRight' || event.key === 'ArrowUp') next = from + 1
    else if (event.key === 'PageDown') next = from - 7
    else if (event.key === 'PageUp') next = from + 7
    else if (event.key === 'Home') next = 0
    else if (event.key === 'End') next = last
    else if (event.key === 'Escape') {
      event.preventDefault()
      parkDot()
      return
    }
    if (next === null) return
    event.preventDefault()
    next = clamp(next, 0, last)
    placeLine(next)
    setActiveIndex(next)
  }

  const onFocus = (event: FocusEvent<HTMLDivElement>) => {
    // only keyboard focus starts scrubbing; a click is already handled by the pointer
    if (!event.currentTarget.matches(':focus-visible')) return
    if (activeRef.current !== null || data.length === 0) return
    placeLine(data.length - 1)
    setActiveIndex(data.length - 1)
  }

  const mode = active === null ? 'dot' : 'line'
  const now = useNow(mode === 'dot' && !idleLabel)
  const idle = idleLabel ?? { top: formatClock(now), bottom: formatDay(now) }

  const left = useTransform([x, w], ([cx, cw]: number[]) => cx - cw / 2)
  const top = useTransform([y, h], ([cy, ch]: number[]) => cy - ch / 2)
  const radius = useTransform(w, (cw) => cw / 2)
  // the dot is a softer tint of the line colour
  const wash = useTransform(w, [LINE_W, DOT_SIZE], [0, 0.26])
  const labelTop = useTransform([y, h], ([cy, ch]: number[]) => cy - ch / 2 - 6)
  const labelBottom = useTransform([y, h], ([cy, ch]: number[]) => cy + ch / 2 + 6)

  const max = Math.max(1, ...data.map((d) => d.values.reduce((sum, v) => sum + v, 0)))
  const day = data[shown]
  const valueText = day ? [day.label, ...(day.lines ?? []).map((line) => line.text)].join(', ') : undefined
  const fade = reduced ? { duration: 0.12 } : LABEL_FADE
  const blurOut = reduced ? 'blur(0px)' : 'blur(4px)'

  return (
    <div
      ref={rootRef}
      data-slot="activity-bars"
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
      className={cn('relative w-full touch-pan-y select-none font-mono text-[10px]', className)}
      style={{ paddingTop: PAD_TOP, paddingBottom: PAD_BOTTOM }}
    >
      <div
        ref={barsRef}
        role="slider"
        tabIndex={0}
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={Math.max(0, data.length - 1)}
        aria-valuenow={active ?? undefined}
        aria-valuetext={active === null ? 'Not scrubbing' : valueText}
        onKeyDown={onKeyDown}
        onFocus={onFocus}
        onBlur={parkDot}
        className="flex items-end rounded-[2px] outline-none focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:ring-offset-8 focus-visible:ring-offset-background"
        style={{ height }}
      >
        {data.map((datum, index) => (
          <Bar key={index} datum={datum} max={max} />
        ))}
      </div>

      {/* the one marker: line over the bars, capsule in between, dot off them */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-0 overflow-hidden"
        style={{ x: left, y: top, width: w, height: h, borderRadius: radius, backgroundColor: color }}
      >
        <motion.div className="absolute inset-0 bg-white" style={{ opacity: wash }} />
      </motion.div>

      <motion.div aria-hidden="true" className="pointer-events-none absolute top-0 left-0" style={{ x, y: labelTop }}>
        <div className="relative -translate-x-1/2 -translate-y-full whitespace-nowrap">
          <motion.div
            initial={false}
            animate={{ opacity: mode === 'line' ? 1 : 0, filter: mode === 'line' ? 'blur(0px)' : blurOut }}
            transition={fade}
            className="flex flex-col items-center gap-0.5 text-foreground"
          >
            {day?.lines?.length ? (
              day.lines.map((line, index) => (
                <span key={index} className="flex items-center gap-1 [&_svg]:size-[11px]">
                  {line.icon}
                  {line.text}
                </span>
              ))
            ) : (
              <span>&nbsp;</span>
            )}
          </motion.div>
          <motion.span
            initial={false}
            animate={{ opacity: mode === 'dot' ? 1 : 0, filter: mode === 'dot' ? 'blur(0px)' : blurOut }}
            transition={fade}
            className="absolute bottom-0 left-1/2 -translate-x-1/2 text-muted-foreground tabular-nums"
          >
            {idle.top}
          </motion.span>
        </div>
      </motion.div>

      <motion.div aria-hidden="true" className="pointer-events-none absolute top-0 left-0" style={{ x, y: labelBottom }}>
        <div className="relative -translate-x-1/2 whitespace-nowrap">
          <motion.span
            initial={false}
            animate={{ opacity: mode === 'line' ? 1 : 0, filter: mode === 'line' ? 'blur(0px)' : blurOut }}
            transition={fade}
            className="block text-muted-foreground"
          >
            {day?.label ?? ' '}
          </motion.span>
          <motion.span
            initial={false}
            animate={{ opacity: mode === 'dot' ? 1 : 0, filter: mode === 'dot' ? 'blur(0px)' : blurOut }}
            transition={fade}
            className="absolute top-0 left-1/2 -translate-x-1/2 text-muted-foreground/60"
          >
            {idle.bottom}
          </motion.span>
        </div>
      </motion.div>
    </div>
  )
}

function Bar({ datum, max }: { datum: ActivityBarsDatum; max: number }) {
  const total = datum.values.reduce((sum, v) => sum + v, 0)
  const tone = datum.faded
    ? 'bg-neutral-300/70 dark:bg-neutral-700/70'
    : datum.accent
      ? 'bg-[#f2b19c] dark:bg-[#a9563c]'
      : 'bg-neutral-400 dark:bg-neutral-500'

  return (
    <div className="flex h-full min-w-0 flex-1 items-end justify-center">
      {total === 0 ? (
        <div className={cn('h-[6px] w-[1.5px] opacity-50', tone)} />
      ) : (
        <div className="flex w-[1.5px] flex-col-reverse gap-[2px]" style={{ height: `${(total / max) * 100}%` }}>
          {datum.values.map((value, index) => (
            <div key={index} className={cn('min-h-px', tone)} style={{ flexGrow: value, flexBasis: 0 }} />
          ))}
        </div>
      )}
    </div>
  )
}
