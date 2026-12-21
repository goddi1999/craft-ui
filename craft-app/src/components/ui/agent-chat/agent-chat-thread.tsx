import { useEffect, useEffectEvent, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { Check, ChevronDown, Copy, RotateCcw } from 'lucide-react'
import { animate, motion, useMotionValue, useReducedMotion } from 'motion/react'

import { cn } from '@/lib/utils'

import {
  BUBBLE_LINE,
  BUBBLE_PAD_Y,
  EASE_OUT,
  REPLY_WORD_MS,
  SIZE_SPRING,
  VERDICT_BANDS,
  WORD_SPRING,
} from './agent-chat.constants'
import type { ReplyVerdict, ThinkingStep } from './agent-chat.types'

const SHIMMER =
  'bg-[linear-gradient(90deg,var(--muted-foreground)_20%,var(--foreground)_50%,var(--muted-foreground)_80%)] bg-[length:200%_100%] bg-clip-text text-transparent'

/** Opens to its content height; an accordion is the one place height may animate. */
function Reveal({ open, children }: { open: boolean; children: ReactNode }) {
  return (
    <div
      className={cn(
        'grid transition-[grid-template-rows,opacity] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)]',
        open ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0',
      )}
    >
      <div className="min-h-0 overflow-hidden">{children}</div>
    </div>
  )
}

/**
 * The agent's steps, one at a time while it thinks. Each step can be tapped, during
 * and after, to show why it did that.
 */
export function ThinkingSteps({
  steps,
  shown,
  active,
  thinking,
}: {
  steps: readonly ThinkingStep[]
  shown: number
  active: number
  thinking: boolean
}) {
  const reduced = useReducedMotion() ?? false
  // folds once the answer starts; tapping the header opens it again
  const [openOverride, setOpenOverride] = useState<boolean | null>(null)
  const [asked, setAsked] = useState<number | null>(null)
  const open = openOverride ?? thinking

  return (
    <div data-slot="agent-chat-thinking" className="flex flex-col">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpenOverride(!open)}
        className="flex w-fit items-center gap-1.5 rounded-md text-sm font-medium text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
      >
        <motion.span
          className={cn(thinking && !reduced && SHIMMER)}
          animate={{ backgroundPosition: thinking && !reduced ? ['0% 0%', '-200% 0%'] : '0% 0%' }}
          transition={
            thinking && !reduced
              ? { duration: 1.4, ease: 'linear', repeat: Infinity }
              : { duration: 0 }
          }
        >
          {thinking ? 'Denkt nach' : `Nachgedacht · ${steps.length} Schritte`}
        </motion.span>
        <ChevronDown
          className={cn('size-4 transition-transform duration-200', open && 'rotate-180')}
        />
      </button>

      <Reveal open={open}>
        <ol className="mt-3 ml-[5px] flex flex-col border-l border-foreground/15 pl-4">
          {steps.slice(0, shown).map((step, index) => {
            const running = index === active
            const isAsked = asked === index
            return (
              <motion.li
                key={step.title}
                initial={reduced ? { opacity: 0 } : { opacity: 0, y: 6, filter: 'blur(4px)' }}
                animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                transition={WORD_SPRING}
                className="relative pb-3 last:pb-0"
              >
                <span
                  aria-hidden
                  className={cn(
                    'absolute top-[7px] -left-[21px] size-[9px] rounded-full ring-4 ring-background',
                    running ? 'bg-muted-foreground' : 'bg-foreground',
                    running && !reduced && 'animate-pulse',
                  )}
                />
                <button
                  type="button"
                  aria-expanded={isAsked}
                  onClick={() => setAsked(isAsked ? null : index)}
                  className="group flex w-full items-baseline gap-2 rounded-md text-left text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <span
                    className={cn(
                      'font-medium',
                      running ? 'text-muted-foreground' : 'text-foreground',
                    )}
                  >
                    {step.title}
                  </span>
                  <span className="text-xs text-muted-foreground opacity-70 transition-opacity group-hover:opacity-100">
                    {isAsked ? 'Ausblenden' : 'Warum?'}
                  </span>
                </button>
                <Reveal open={isAsked}>
                  <p className="pt-1 text-sm leading-[1.45] text-muted-foreground">{step.why}</p>
                </Reveal>
              </motion.li>
            )
          })}
        </ol>
      </Reveal>
    </div>
  )
}

/**
 * The answer in a bubble, as in streaming-reply: words arrive one at a time, each
 * rising 6px out of a blur, and the bubble grows down to the line they land on.
 */
export function StreamedReply({ text, onDone }: { text: string; onDone: () => void }) {
  const reduced = useReducedMotion() ?? false
  const words = text.split(' ')
  // the first word is there as the bubble opens, so it never shrinks to an empty line
  const [count, setCount] = useState(1)
  const body = useRef<HTMLParagraphElement>(null)
  const height = useMotionValue(BUBBLE_LINE + BUBBLE_PAD_Y * 2)
  const finish = useEffectEvent(onDone)

  useEffect(() => {
    // the last word gets time to settle before the turn counts as done
    const last = count >= words.length
    const timer = setTimeout(
      last ? finish : () => setCount((current) => current + 1),
      last ? 400 : REPLY_WORD_MS,
    )
    return () => clearTimeout(timer)
  }, [count, words.length])

  // the text keeps its full width from the first word, so it never re-wraps while the bubble grows
  useLayoutEffect(() => {
    const element = body.current
    if (!element) return
    const target = element.offsetHeight + BUBBLE_PAD_Y * 2
    const controls = animate(height, target, reduced ? { duration: 0 } : SIZE_SPRING)
    return () => controls.stop()
  }, [count, height, reduced])

  return (
    <motion.div
      data-slot="agent-chat-reply"
      className="max-w-[90%] origin-top-left self-start overflow-hidden rounded-3xl bg-muted px-3.5 pt-[9px]"
      initial={reduced ? { opacity: 0 } : { opacity: 0, y: 14, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={WORD_SPRING}
      style={{ height }}
    >
      <p ref={body} className="text-[15px] leading-[22px] text-foreground">
        {words.slice(0, count).map((word, index) => (
          <motion.span
            key={index}
            className="inline-block whitespace-pre"
            initial={reduced ? { opacity: 0 } : { opacity: 0, y: 6, filter: 'blur(4px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            transition={WORD_SPRING}
          >
            {index < words.length - 1 ? `${word} ` : word}
          </motion.span>
        ))}
        {/* holds the full width, so the bubble is as wide as the finished answer from the start */}
        <span aria-hidden className="block h-0 overflow-hidden">
          {text}
        </span>
      </p>
      <span className="sr-only" role="status">
        {count >= words.length ? text : 'Antwortet…'}
      </span>
    </motion.div>
  )
}

/**
 * How good the draft is, as a bar of light filling to its level with the band it
 * lands in lit above. Neutral on purpose: no green for good, no red for weak.
 */
export function VerdictMeter({ verdict, length }: { verdict: ReplyVerdict; length: number }) {
  const reduced = useReducedMotion() ?? false
  const level = Math.max(0, Math.min(100, verdict.level))
  const band = Math.min(VERDICT_BANDS.length - 1, Math.floor(level / (100 / VERDICT_BANDS.length)))

  return (
    <motion.div
      data-slot="agent-chat-verdict"
      initial={{ opacity: 0, y: reduced ? 0 : 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, ease: EASE_OUT }}
      className="flex flex-col gap-2 rounded-2xl bg-muted p-4"
    >
      <div className="flex items-baseline justify-between text-sm">
        <span className="font-medium text-foreground">Einschätzung</span>
        <span className="text-muted-foreground tabular-nums">{length} Zeichen</span>
      </div>
      <div className="grid grid-cols-4 text-xs text-muted-foreground">
        {VERDICT_BANDS.map((name, index) => (
          <span
            key={name}
            className={cn(
              'transition-colors duration-300',
              index === band && 'font-medium text-foreground',
            )}
          >
            {name}
          </span>
        ))}
      </div>
      <div
        role="meter"
        aria-label="Einschätzung"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={level}
        aria-valuetext={VERDICT_BANDS[band]}
        className="h-2 overflow-hidden rounded-full bg-foreground/10"
      >
        <motion.div
          className="h-full origin-left rounded-full bg-foreground shadow-[0_0_12px_var(--foreground)]"
          initial={{ scaleX: 0 }}
          animate={{ scaleX: level / 100 }}
          transition={reduced ? { duration: 0 } : { duration: 0.9, ease: EASE_OUT, delay: 0.1 }}
        />
      </div>
      <p className="text-sm leading-[1.45] text-muted-foreground">{verdict.note}</p>
    </motion.div>
  )
}

/** Copy the reply, or start the demo over. */
export function ReplyActions({ text, onRestart }: { text: string; onRestart: () => void }) {
  const [copied, setCopied] = useState(false)
  const button =
    'grid size-8 place-items-center rounded-full text-muted-foreground outline-none transition-colors hover:bg-foreground/10 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring'

  return (
    <div className="flex gap-1">
      <button
        type="button"
        aria-label={copied ? 'Kopiert' : 'Antwort kopieren'}
        className={button}
        onClick={() => {
          void navigator.clipboard?.writeText(text)
          setCopied(true)
          setTimeout(() => setCopied(false), 1500)
        }}
      >
        {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
      </button>
      <button type="button" aria-label="Von vorn" className={button} onClick={onRestart}>
        <RotateCcw className="size-4" />
      </button>
    </div>
  )
}
