import { motion, useReducedMotion } from 'motion/react'
import type { ReactNode } from 'react'

import { cn } from '@/lib/utils'

import {
  BOX_DELAY_S,
  BOX_EVERY_S,
  DASH_BLUE,
  DOTS,
  EASE_OUT,
  FOLLOW_ROW,
  INDENT,
  LINE_PITCH,
  SETTLED,
  TONES,
} from './build-preview-card.constants'
import type { CodeLine, WireBox } from './build-preview-card.types'

/** The white window both cards share: three dots and an optional title. */
export function CardChrome({ title, active, children }: { title?: string; active: boolean; children: ReactNode }) {
  return (
    <div
      className="relative flex aspect-[38/29] w-[var(--card-w)] shrink-0 flex-col overflow-hidden rounded-[20px] border border-black/[.07] bg-[#fdfdfd] shadow-[0_10px_30px_-14px_rgb(0_0_0/.18)] transition-opacity duration-300 ease-out"
      style={{ opacity: active ? 1 : 0.45 }}
    >
      <div className="relative flex h-11 shrink-0 items-center gap-[5px] px-4">
        {DOTS.map((color) => (
          <span key={color} className="size-[9px] rounded-full" style={{ backgroundColor: color }} />
        ))}
        {title ? (
          <span className="absolute inset-x-0 text-center text-[12.5px] text-black/55">{title}</span>
        ) : null}
      </div>
      {children}
    </div>
  )
}

type EditorProps = { code: CodeLine[]; visible: number[]; typing: boolean }

/** Skeleton code: each line shows its first `visible[line]` tokens; the newest line stays in view. */
export function EditorBody({ code, visible, typing }: EditorProps) {
  const reduced = useReducedMotion() ?? false
  const current = visible.reduce((last, count, line) => (count > 0 ? line : last), -1)
  const offset = Math.max(0, current - FOLLOW_ROW) * LINE_PITCH

  return (
    <div
      className="relative min-h-0 flex-1 overflow-hidden"
      style={{
        maskImage:
          'linear-gradient(to bottom, transparent 0, #000 22px, #000 calc(100% - 18px), transparent), linear-gradient(to right, #000 78%, transparent)',
        maskComposite: 'intersect',
        WebkitMaskComposite: 'source-in',
      }}
    >
      <div
        className="px-5 pt-3"
        style={{
          transform: `translateY(${-offset}px)`,
          transition: reduced ? 'none' : 'transform 300ms cubic-bezier(0.77, 0, 0.175, 1)',
        }}
      >
        {code.map((line, index) => (
          <div key={index} className="flex items-center gap-1.5" style={{ height: LINE_PITCH, paddingLeft: line.indent * INDENT }}>
            {line.tokens.slice(0, visible[index]).map((token, i) =>
              token.tone === 'dot' ? (
                <motion.span
                  key={i}
                  className="size-3 shrink-0 rounded-full"
                  style={{ backgroundColor: TONES.dot, transformOrigin: 'left center' }}
                  initial={reduced ? false : { opacity: 0, scale: 0.4 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.14, ease: EASE_OUT }}
                />
              ) : (
                <motion.span
                  key={i}
                  className="h-[11px] shrink-0 rounded-full"
                  style={{ width: token.width ?? 32, backgroundColor: TONES[token.tone], transformOrigin: 'left center' }}
                  initial={reduced ? false : { opacity: 0, scaleX: 0.15 }}
                  animate={{ opacity: 1, scaleX: 1 }}
                  transition={{ duration: 0.16, ease: EASE_OUT }}
                />
              ),
            )}
            {typing && index === current ? (
              <span className="h-[13px] w-[2px] shrink-0 rounded-full bg-black/25" />
            ) : null}
          </div>
        ))}
      </div>
    </div>
  )
}

type PreviewProps = { title: string; boxes: WireBox[]; drawing: boolean }

/** The wireframe: an outlined heading, then boxes drawing in one after another. */
export function PreviewBody({ title, boxes, drawing }: PreviewProps) {
  const reduced = useReducedMotion() ?? false
  return (
    <div className="relative min-h-0 flex-1 px-5">
      <p
        className="m-0 mt-1 text-[28px] leading-none font-bold tracking-[-0.01em] text-[#fdfdfd]"
        style={{ WebkitTextStroke: '1.2px #cfd2d8', textShadow: '0 1px 0 rgb(0 0 0 / .04)' }}
      >
        {title}
      </p>
      <svg
        viewBox="0 0 340 232"
        className="mt-4 block w-full overflow-visible"
        style={{ maskImage: 'linear-gradient(to bottom, #000 60%, transparent 96%)' }}
        aria-hidden="true"
      >
        {drawing
          ? boxes.map((box, i) => <DrawnBox key={i} box={box} delay={BOX_DELAY_S + i * BOX_EVERY_S} reduced={reduced} />)
          : null}
      </svg>
    </div>
  )
}

function DrawnBox({ box, delay, reduced }: { box: WireBox; delay: number; reduced: boolean }) {
  const radius = box.radius ?? 12
  if (reduced) {
    return (
      <motion.rect
        x={box.x}
        y={box.y}
        width={box.width}
        height={box.height}
        rx={radius}
        fill="none"
        stroke={SETTLED}
        strokeWidth={1.8}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.3, delay: delay * 0.4 }}
      />
    )
  }
  // grow from the top-left corner dashed, hold, then go solid and fade to the settled grey
  const settle = { duration: 0.95, delay, times: [0, 0.5, 0.6, 1], ease: 'linear' as const }
  return (
    <motion.rect
      x={box.x}
      y={box.y}
      fill="none"
      strokeWidth={1.4}
      initial={{ width: 10, height: 10, rx: 4, opacity: 0, stroke: DASH_BLUE, strokeDasharray: '3 2.5' }}
      animate={{
        width: box.width,
        height: box.height,
        opacity: 1,
        rx: radius,
        stroke: [DASH_BLUE, DASH_BLUE, '#97a9da', SETTLED],
        strokeDasharray: ['3 2.5', '3 2.5', '40 0', '40 0'],
        strokeWidth: [1.4, 1.4, 1.6, 1.8],
      }}
      transition={{
        width: { duration: 0.32, delay, ease: EASE_OUT },
        height: { duration: 0.32, delay, ease: EASE_OUT },
        rx: { duration: 0.32, delay, ease: EASE_OUT },
        opacity: { duration: 0.06, delay },
        stroke: settle,
        strokeDasharray: settle,
        strokeWidth: settle,
      }}
      className={cn('[shape-rendering:geometricPrecision]')}
    />
  )
}
