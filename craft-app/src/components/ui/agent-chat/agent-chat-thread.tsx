import { useEffect, useEffectEvent, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { Check, ChevronDown, Copy, RotateCcw } from 'lucide-react'
import { animate, motion, useMotionValue, useReducedMotion } from 'motion/react'

import { cn } from '@/lib/utils'

import {
  BUBBLE_LINE,
  BUBBLE_PAD_Y,
  REPLY_WORD_MS,
  SIZE_SPRING,
  WORD_SPRING,
} from './agent-chat.constants'
import type { ThinkingStep } from './agent-chat.types'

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
 * What the agent thought, folded above its reply. The live step shows in the prompt box's
 * status line; here each finished step can be tapped to show why it did that.
 */
export function ThinkingSteps({
  steps,
  className,
}: {
  steps: readonly ThinkingStep[]
  className?: string
}) {
  const reduced = useReducedMotion() ?? false
  const [open, setOpen] = useState(false)
  const [asked, setAsked] = useState<number | null>(null)

  return (
    <motion.div
      data-slot="agent-chat-thinking"
      className={cn('flex flex-col', className)}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.2 }}
    >
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="flex w-fit items-center gap-1.5 rounded-md text-sm font-medium text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
      >
        Nachgedacht · {steps.length} {steps.length === 1 ? 'Schritt' : 'Schritte'}
        <ChevronDown
          className={cn('size-4 transition-transform duration-200', open && 'rotate-180')}
        />
      </button>

      <Reveal open={open}>
        <ol className="mt-3 ml-[5px] flex flex-col border-l border-foreground/15 pl-4">
          {steps.map((step, index) => {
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
                  className="absolute top-[7px] -left-[21px] size-[9px] rounded-full bg-foreground ring-4 ring-background"
                />
                <button
                  type="button"
                  aria-expanded={isAsked}
                  onClick={() => setAsked(isAsked ? null : index)}
                  className="group flex w-full items-baseline gap-2 rounded-md text-left text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <span className="font-medium text-foreground">{step.title}</span>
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
    </motion.div>
  )
}

/**
 * The answer in a bubble, as in streaming-reply: words arrive one at a time, each
 * rising 6px out of a blur, and the bubble grows down to the line they land on.
 */
export function StreamedReply({
  text,
  stopped,
  onDone,
}: {
  text: string
  /** Stop was pressed: the rest of the answer lands at once. */
  stopped: boolean
  onDone: () => void
}) {
  const reduced = useReducedMotion() ?? false
  const words = text.split(' ')
  // the first word is there as the bubble opens, so it never shrinks to an empty line
  const [streamed, setStreamed] = useState(1)
  const count = stopped ? words.length : streamed
  const body = useRef<HTMLParagraphElement>(null)
  const height = useMotionValue(BUBBLE_LINE + BUBBLE_PAD_Y * 2)
  const finish = useEffectEvent(onDone)

  useEffect(() => {
    if (stopped) return
    // the last word gets time to settle before the turn counts as done
    const last = streamed >= words.length
    const timer = setTimeout(
      last ? finish : () => setStreamed((current) => current + 1),
      last ? 400 : REPLY_WORD_MS,
    )
    return () => clearTimeout(timer)
  }, [stopped, streamed, words.length])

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
      className="min-w-0 max-w-[90%] origin-bottom-left overflow-hidden rounded-3xl bg-muted px-3.5 pt-[9px]"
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

/** Copy the reply, or start the demo over. */
export function ReplyActions({
  text,
  onRestart,
  className,
}: {
  text: string
  onRestart: () => void
  className?: string
}) {
  const [copied, setCopied] = useState(false)
  const button =
    'grid size-8 place-items-center rounded-full text-muted-foreground outline-none transition-colors hover:bg-foreground/10 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring'

  return (
    <div className={cn('flex gap-1', className)}>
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
