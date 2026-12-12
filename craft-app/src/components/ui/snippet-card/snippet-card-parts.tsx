import { AnimatePresence, motion } from 'motion/react'
import { useMemo, type CSSProperties } from 'react'
import { ShikiMagicMovePrecompiled } from 'shiki-magic-move/react'
import type { KeyedTokensInfo } from 'shiki-magic-move/types'

import { cn } from '@/lib/utils'

import { CODE_PAD_X, CODE_PAD_Y, TITLE_BAR_HEIGHT, TRAFFIC_LIGHTS } from './snippet-card.constants'
import type { SnippetStep } from './snippet-card.types'
import { toBands, withAlpha, type PhaseTimings } from './snippet-card.utils'

const EASE_OUT = [0.22, 1, 0.36, 1] as const
const EASE = [0.25, 0.1, 0.25, 1] as const

/** Crossfades text in two halves (out, then in), with a light blur like a video caption. */
export function CaptionSwap({
  id,
  timings,
  reduced,
  className,
  children,
}: {
  id: string | number
  timings: PhaseTimings
  reduced: boolean
  className?: string
  children: React.ReactNode
}) {
  const hidden = reduced ? { opacity: 0 } : { opacity: 0, filter: 'blur(4px)', y: 4 }
  return (
    <div className={cn('grid', className)}>
      <AnimatePresence initial={false}>
        <motion.div
          key={id}
          className="col-start-1 row-start-1 min-w-0"
          initial={hidden}
          animate={{
            opacity: 1,
            filter: reduced ? undefined : 'blur(0px)',
            y: 0,
            transition: { ...timings.captionIn, ease: 'easeInOut' },
          }}
          exit={{
            ...hidden,
            y: reduced ? 0 : -2,
            transition: { ...timings.captionOut, ease: EASE },
          }}
        >
          {children}
        </motion.div>
      </AnimatePresence>
    </div>
  )
}

export function TitleBar({
  title,
  titleKey,
  windowControls,
  badge,
  fg,
  border,
  timings,
  reduced,
}: {
  title?: string
  titleKey: string
  windowControls: boolean
  badge?: string
  fg: string
  border: string
  timings: PhaseTimings
  reduced: boolean
}) {
  return (
    <div
      data-slot="snippet-card-title-bar"
      className="relative flex shrink-0 items-center gap-2 px-4 select-none"
      style={{ height: TITLE_BAR_HEIGHT, borderBottom: `1px solid ${border}` }}
    >
      {windowControls ? (
        <div className="flex items-center gap-2" aria-hidden>
          {TRAFFIC_LIGHTS.map((color) => (
            <span
              key={color}
              className="size-3 rounded-full"
              style={{
                background: color,
                boxShadow: `inset 0 0 0 0.5px ${withAlpha('#000000', 0.18)}`,
              }}
            />
          ))}
        </div>
      ) : null}
      {title ? (
        <CaptionSwap
          id={titleKey}
          timings={timings}
          reduced={reduced}
          className="pointer-events-none absolute inset-x-24 text-center text-xs font-medium tracking-tight"
        >
          <span className="block truncate" style={{ color: withAlpha(fg, 0.62) }}>
            {title}
          </span>
        </CaptionSwap>
      ) : null}
      {badge ? (
        <span
          className="ml-auto rounded-md px-1.5 py-0.5 font-sans text-[10px] font-semibold tracking-wide tabular-nums"
          style={{ color: withAlpha(fg, 0.6), background: withAlpha(fg, 0.08) }}
        >
          {badge}
        </span>
      ) : null}
    </div>
  )
}

type CodeBodyProps = {
  tokens: KeyedTokensInfo[] | null
  codes: readonly string[]
  step: number
  lineCount: number
  lineHeight: number
  gutterWidth: number
  gutterDigits: number
  lineNumbers: boolean
  focus: Set<number>
  highlight: Set<number>
  highlightHex: string
  mutedOpacity: number
  bg: string
  fg: string
  dark: boolean
  timings: PhaseTimings
  codeChanged: boolean
  stagger: number
  easing: string
  style: CSSProperties
}

/**
 * The code itself (shiki-magic-move once highlighted, plain text before), plus three layers
 * kept in step with it: highlight bands behind, the gutter, and per-row mute veils on top.
 */
export function CodeBody({
  tokens,
  codes,
  step,
  lineCount,
  lineHeight,
  gutterWidth,
  gutterDigits,
  lineNumbers,
  focus,
  highlight,
  highlightHex,
  mutedOpacity,
  bg,
  fg,
  dark,
  timings,
  codeChanged,
  stagger,
  easing,
  style,
}: CodeBodyProps) {
  const options = useMemo(
    () => ({ stagger, animateContainer: false, containerStyle: false, lineNumbers: false }),
    [stagger],
  )
  const rows = Array.from({ length: lineCount }, (_, i) => i + 1)
  const bands = toBands(new Set([...highlight].filter((line) => line <= lineCount)))
  const band = codeChanged ? timings.highlightAfterMorph : timings.highlight
  const ms = (s: number) => `${Math.round(s * 1000)}ms`

  const vars = {
    '--sc-move-ms': ms(timings.move.duration),
    '--sc-move-delay': ms(timings.move.delay),
    '--sc-leave-ms': ms(timings.leave.duration),
    '--sc-leave-delay': ms(timings.leave.delay),
    '--sc-enter-ms': ms(timings.enter.duration),
    '--sc-enter-delay': ms(timings.enter.delay),
    '--sc-ease': easing,
  } as CSSProperties

  return (
    <div
      data-slot="snippet-card-code"
      className="relative w-max min-w-full"
      style={{
        ...style,
        ...vars,
        lineHeight: `${lineHeight}px`,
        padding: `${CODE_PAD_Y}px ${CODE_PAD_X}px ${CODE_PAD_Y}px ${CODE_PAD_X + gutterWidth}px`,
        color: fg,
      }}
    >
      <AnimatePresence initial={false}>
        {bands.map((b, i) => (
          <motion.div
            key={i}
            aria-hidden
            className="pointer-events-none absolute inset-x-0 top-0 z-0"
            style={{
              background: withAlpha(highlightHex, dark ? 0.2 : 0.13),
              boxShadow: `inset 2px 0 0 ${highlightHex}`,
            }}
            initial={{
              opacity: 0,
              y: CODE_PAD_Y + (b.start - 1) * lineHeight,
              height: b.length * lineHeight,
            }}
            animate={{
              opacity: 1,
              y: CODE_PAD_Y + (b.start - 1) * lineHeight,
              height: b.length * lineHeight,
            }}
            exit={{ opacity: 0, transition: { duration: timings.mute.duration } }}
            transition={{ ...band, ease: EASE_OUT }}
          />
        ))}
      </AnimatePresence>

      {lineNumbers ? (
        <div
          aria-hidden
          className="pointer-events-none absolute top-0 z-[1] select-none"
          style={{ left: CODE_PAD_X }}
        >
          <AnimatePresence initial={false}>
            {rows.map((line) => (
              <motion.span
                key={line}
                className="absolute left-0 tabular-nums"
                style={{ top: CODE_PAD_Y + (line - 1) * lineHeight }}
                initial={{ opacity: 0 }}
                animate={{
                  opacity: highlight.has(line) ? 1 : 0.4,
                  color: highlight.has(line) ? highlightHex : fg,
                }}
                exit={{ opacity: 0, transition: timings.leave }}
                transition={{
                  opacity: timings.enter,
                  color: band,
                }}
              >
                {String(line).padStart(gutterDigits, '0')}
              </motion.span>
            ))}
          </AnimatePresence>
        </div>
      ) : null}

      <div className="relative z-[1]">
        {tokens ? (
          <ShikiMagicMovePrecompiled steps={tokens} step={step} options={options} />
        ) : (
          <pre className="shiki-magic-move-container">{codes[step]}</pre>
        )}
      </div>

      {focus.size > 0
        ? rows.map((line) => (
            <motion.div
              key={line}
              aria-hidden
              className="pointer-events-none absolute inset-x-0 z-[2]"
              style={{
                top: CODE_PAD_Y + (line - 1) * lineHeight,
                height: lineHeight,
                background: bg,
              }}
              initial={false}
              animate={{ opacity: focus.has(line) ? 0 : 1 - mutedOpacity }}
              transition={{ ...timings.mute, ease: 'easeInOut' }}
            />
          ))
        : null}
    </div>
  )
}

/** Story-style segments: past ones full, the current one filling with the timer. */
export function OverlayExplainer({
  step,
  current,
  tone,
  timings,
  reduced,
}: {
  step: number
  current: SnippetStep
  tone: 'dark' | 'light' | 'auto'
  timings: PhaseTimings
  reduced: boolean
}) {
  if (!current.title && !current.description) return null
  // `auto` follows the page theme: page text on a scrim of the plain stage's own grey
  const scrim =
    tone === 'auto'
      ? (alpha: number) => `color-mix(in srgb, var(--sc-surface) ${alpha * 100}%, transparent)`
      : (alpha: number) => `rgba(${tone === 'dark' ? '10,10,12' : '255,255,255'},${alpha})`
  return (
    <div
      data-slot="snippet-card-explainer"
      className={cn(
        'pointer-events-none absolute inset-x-0 bottom-0 z-10 px-5 pt-10 pb-4',
        tone === 'auto' && 'text-foreground',
      )}
      style={{
        background: `linear-gradient(to top, ${scrim(tone === 'auto' ? 0.92 : 0.55)}, ${scrim(tone === 'auto' ? 0.5 : 0.25)} 55%, transparent)`,
        color: tone === 'auto' ? undefined : tone === 'dark' ? '#ffffff' : '#0a0a0c',
      }}
    >
      <CaptionSwap id={step} timings={timings} reduced={reduced}>
        {current.title ? (
          <p className="text-[17px] leading-snug font-semibold tracking-tight text-balance">
            {current.title}
          </p>
        ) : null}
        {current.description ? (
          <p className="mt-0.5 line-clamp-1 text-[13px] leading-snug opacity-80">
            {current.description}
          </p>
        ) : null}
      </CaptionSwap>
    </div>
  )
}

export function BelowExplainer({
  step,
  count,
  current,
  timings,
  reduced,
}: {
  step: number
  count: number
  current: SnippetStep
  timings: PhaseTimings
  reduced: boolean
}) {
  return (
    <div data-slot="snippet-card-explainer" className="px-1">
      <CaptionSwap id={step} timings={timings} reduced={reduced}>
        <p className="font-mono text-[11px] text-muted-foreground tabular-nums">
          Step {step + 1} of {count}
        </p>
        <p className="mt-1 text-base font-semibold tracking-tight text-foreground">
          {current.title ?? `Step ${step + 1}`}
        </p>
        {current.description ? (
          <p className="mt-1 text-sm text-pretty text-muted-foreground">{current.description}</p>
        ) : null}
      </CaptionSwap>
    </div>
  )
}

export function SideExplainer({
  steps,
  step,
  onSelect,
  reduced,
}: {
  steps: readonly SnippetStep[]
  step: number
  onSelect: (step: number) => void
  reduced: boolean
}) {
  return (
    <ol data-slot="snippet-card-explainer" className="flex flex-col gap-1">
      {steps.map((item, i) => {
        const active = i === step
        return (
          <li key={i}>
            <button
              type="button"
              tabIndex={-1}
              onClick={() => onSelect(i)}
              aria-current={active ? 'step' : undefined}
              className={cn(
                'relative w-full overflow-hidden rounded-xl px-3.5 py-2.5 text-left transition-[background-color,transform] duration-200 active:scale-[0.98] motion-reduce:active:scale-100',
                active ? 'bg-muted' : 'hover:bg-muted/50',
              )}
            >
              <span
                className={cn(
                  'block text-sm font-semibold tracking-tight transition-colors duration-200',
                  active ? 'text-foreground' : 'text-muted-foreground',
                )}
              >
                {item.title ?? `Step ${i + 1}`}
              </span>
              <AnimatePresence initial={false}>
                {active && item.description ? (
                  <motion.span
                    key="body"
                    className="block overflow-hidden text-[13px] text-pretty text-muted-foreground"
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={
                      reduced
                        ? { duration: 0.15 }
                        : { type: 'spring', visualDuration: 0.3, bounce: 0 }
                    }
                  >
                    <span className="block pt-1">{item.description}</span>
                  </motion.span>
                ) : null}
              </AnimatePresence>
            </button>
          </li>
        )
      })}
    </ol>
  )
}
