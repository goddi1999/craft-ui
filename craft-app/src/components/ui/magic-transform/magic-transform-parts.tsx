import type { CSSProperties } from 'react'

import {
  CHIP_ALPHA,
  CHIP_HEIGHT,
  CHIP_WIDTH,
  DITHER_CELL,
  DITHER_COLS,
  DITHER_ROWS,
  TABLE_ROWS,
  TABLE_WIDTH,
} from './magic-transform.constants'
import type { DocumentKind, Particle, ResultPose } from './magic-transform.types'
import { DITHER_MASK, SQUIGGLE_MASK, hexAlpha } from './magic-transform.utils'

// card content is laid out on a 320 px tall card and scales with the card height
const DESIGN_HEIGHT = 320

const squiggle: CSSProperties = {
  maskImage: SQUIGGLE_MASK,
  WebkitMaskImage: SQUIGGLE_MASK,
  maskSize: '6px 3px',
  WebkitMaskSize: '6px 3px',
  maskRepeat: 'repeat-x',
  WebkitMaskRepeat: 'repeat-x',
}

const dither: CSSProperties = {
  maskImage: DITHER_MASK,
  WebkitMaskImage: DITHER_MASK,
  maskSize: `${DITHER_COLS * DITHER_CELL}px ${DITHER_ROWS * DITHER_CELL}px`,
  WebkitMaskSize: `${DITHER_COLS * DITHER_CELL}px ${DITHER_ROWS * DITHER_CELL}px`,
}

function top(y: number) {
  return `${(y / DESIGN_HEIGHT) * 100}%`
}

function Lines({
  from,
  count,
  widths,
}: {
  from: number
  count: number
  widths?: readonly number[]
}) {
  return Array.from({ length: count }, (_, index) => (
    <span
      key={index}
      className="absolute left-0 h-[3px] -translate-y-1/2 bg-foreground/[0.09]"
      style={{ ...squiggle, top: top(from + index * 10), width: `${widths?.[index] ?? 100}%` }}
    />
  ))
}

function Box({
  y,
  left,
  width,
  filled,
}: {
  y: number
  left: number
  width: number
  filled?: boolean
}) {
  return (
    <span
      className={
        filled
          ? 'absolute h-[11px] rounded-[2px] bg-foreground/[0.1]'
          : 'absolute h-[11px] rounded-[2px] border border-foreground/[0.12]'
      }
      style={{ top: top(y), left: `${left}%`, width: `${width}%` }}
    />
  )
}

const IMAGE_LINES = [89, 85, 97, 82, 80, 94, 91, 95, 94] as const

/** A placeholder document: a form, or a page with a dithered picture. */
export function DocumentCard({
  kind,
  width,
  height,
  right,
}: {
  kind: DocumentKind
  width: number
  height: number
  right: number
}) {
  return (
    <div
      className="absolute top-1/2 -translate-y-1/2 overflow-hidden rounded-[14px] border bg-card shadow-xs dark:shadow-none"
      style={{ width, height, right }}
    >
      <div className="absolute inset-x-4 inset-y-0">
        <span
          className="absolute left-0 h-1.5 w-1/4 rounded-[2px] bg-foreground/15"
          style={{ top: top(16) }}
        />
        {kind === 'image' ? (
          <>
            <span
              className="absolute inset-x-0 bg-foreground/80"
              style={{ ...dither, top: top(39), height: top(128) }}
            />
            <Lines from={184} count={9} widths={IMAGE_LINES} />
          </>
        ) : (
          <>
            <Lines from={37} count={7} />
            <Box y={115} left={0} width={35.6} />
            <Box y={115} left={40} width={17.6} />
            <Lines from={140} count={6} />
            <Box y={206} left={0} width={27.7} />
            <Box y={206} left={32.4} width={23.4} filled />
            <Lines from={230} count={4} />
          </>
        )}
      </div>
    </div>
  )
}

/** A coloured tag sitting on a small table: one structured result. */
export function ResultGroup({ pose }: { pose: ResultPose }) {
  return (
    <div
      data-mt="result"
      className="absolute top-0 left-0 will-change-transform"
      style={{ transform: pose.to, transformOrigin: `${CHIP_WIDTH / 2}px ${CHIP_HEIGHT / 2}px` }}
    >
      <span
        className="relative z-10 block rounded-full"
        style={{
          width: CHIP_WIDTH,
          height: CHIP_HEIGHT,
          backgroundColor: hexAlpha(pose.color, CHIP_ALPHA),
        }}
      />
      <span
        className="absolute top-[18px] -left-0.5 flex flex-col gap-[3.5px] rounded-[12px] border bg-card p-[11px]"
        style={{ width: TABLE_WIDTH }}
      >
        {Array.from({ length: TABLE_ROWS }, (_, row) => (
          <span key={row} className="flex gap-1">
            <span className="h-1.5 w-[50px] rounded-[2px] bg-foreground/20" />
            <span className="h-1.5 flex-1 rounded-[2px] bg-foreground/[0.08]" />
          </span>
        ))}
      </span>
    </div>
  )
}

export function ParticleDot({ particle }: { particle: Particle }) {
  return (
    <span
      data-mt="particle"
      className="absolute top-0 left-0 rounded-[2px] will-change-transform"
      style={{
        width: particle.size,
        height: particle.size,
        transform: particle.to,
        backgroundColor: hexAlpha(particle.color, particle.alpha),
      }}
    />
  )
}
