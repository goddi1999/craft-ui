import { ChevronsLeftRight } from 'lucide-react'
import { motion, useTransform } from 'motion/react'
import { useRef } from 'react'

import { useElementSize } from '@/hooks'
import { cn } from '@/lib/utils'

import { DRIFT, LABELS, TAG_ROOM } from './jelly-compare.constants'
import type { JellyCompareProps } from './jelly-compare.types'
import { toCurve, toShare } from './jelly-compare.utils'
import { useJellyLine } from './use-jelly-line'

const LAYER =
  'absolute inset-0 [&>img]:size-full [&>img]:object-cover [&>video]:size-full [&>video]:object-cover'
const TAG =
  'pointer-events-none absolute top-3 rounded-full bg-black/40 px-2.5 py-1 text-xs font-medium text-white backdrop-blur-md'

/**
 * Two states of one picture and a line to drag across. The line is jelly: its ends trail the
 * knob, so a hard swing bows it, and the picture is cut along the same curve. A flick throws it
 * to the edge.
 */
export function JellyCompare({
  before,
  after,
  defaultPosition = 50,
  labels = LABELS,
  className,
  ...props
}: JellyCompareProps) {
  const root = useRef<HTMLDivElement>(null)
  const size = useElementSize(root)
  const { width, height } = size ?? { width: 0, height: 0 }
  const line = useJellyLine(toShare(defaultPosition / 100))
  const { knob, ends, share } = line

  const curve = useTransform(() => toCurve(knob.get(), ends.get(), width, height))
  const path = useTransform(() => `M ${curve.get()}`)
  const cut = useTransform(() => `path("M 0 0 L ${curve.get()} L 0 ${height} Z")`)
  const left = useTransform(() => `${knob.get() * 100}%`)
  const drift = useTransform(() => (line.reduced ? '0%' : `${(0.5 - knob.get()) * DRIFT}%`))
  const percent = Math.round(share * 100)

  return (
    <div
      aria-label="Before and after"
      {...props}
      {...line.handlers}
      ref={root}
      role="slider"
      tabIndex={0}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={percent}
      aria-valuetext={labels ? `${percent}% ${labels[0]}` : `${percent}%`}
      data-slot="jelly-compare"
      data-held={line.held || undefined}
      className={cn(
        'group relative aspect-3/4 w-68 max-w-full cursor-ew-resize touch-pan-y overflow-hidden rounded-3xl bg-muted outline-none select-none focus-visible:ring-3 focus-visible:ring-ring',
        className,
      )}
    >
      {/* a little larger than the frame, so the drift never shows its edge */}
      <motion.div className={LAYER} style={{ x: drift, scale: 1 + DRIFT / 100 }}>
        {after}
      </motion.div>
      <motion.div
        className={LAYER}
        // until the frame is measured, a straight cut stands in for the curve
        style={{ clipPath: size ? cut : `inset(0 ${100 - percent}% 0 0)` }}
      >
        {before}
      </motion.div>

      {labels && (
        <>
          <span className={cn(TAG, 'left-3', share < TAG_ROOM && 'invisible')}>{labels[0]}</span>
          <span className={cn(TAG, 'right-3', share > 1 - TAG_ROOM && 'invisible')}>
            {labels[1]}
          </span>
        </>
      )}

      <svg aria-hidden className="pointer-events-none absolute inset-0 size-full">
        <motion.path d={path} fill="none" stroke="white" strokeWidth={2} />
      </svg>
      <motion.span
        aria-hidden
        className="pointer-events-none absolute top-1/2 grid h-8 w-11 -translate-1/2 place-items-center rounded-full bg-white text-black shadow-md"
        style={{ left }}
      >
        <ChevronsLeftRight className="size-4.5 transition-transform duration-200 group-data-held:scale-x-125 motion-reduce:transition-none" />
      </motion.span>
    </div>
  )
}
