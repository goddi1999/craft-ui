import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react'
import { Check, Mic, X } from 'lucide-react'
import { AnimatePresence, motion, useMotionValue, useReducedMotion } from 'motion/react'

import {
  HEIGHT_SPRING,
  LINE_HEIGHT,
  LINGER_MS,
  MAX_HEIGHT,
  MORPH_SPRING,
  SendButton,
  STATUS_SPRING,
  StatusLine,
  springTo,
} from '@/components/ui/prompt-box'

import { cn } from '@/lib/utils'

import { RECORD_BARS, RECORD_SPRING, WORD_SPRING } from './agent-chat.constants'
import type { ThinkingStep } from './agent-chat.types'
import type { DictationPart } from './agent-chat.utils'
import type { AgentChatState } from './use-agent-chat'

const ROUND_BUTTON =
  'grid size-8 shrink-0 place-items-center rounded-full outline-none transition-[background-color,color,transform] duration-150 focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.97] disabled:pointer-events-none'
const QUIET_BUTTON = 'bg-foreground/10 text-foreground hover:bg-foreground/15'

/** Random keyframes per bar so the bars don't pulse in lockstep, as in voice-note. */
const barKeyframes = () =>
  Array.from({ length: RECORD_BARS }, () => [
    6 + Math.random() * 4,
    12 + Math.random() * 6,
    8 + Math.random() * 5,
    16 + Math.random() * 4,
    7 + Math.random() * 4,
  ])

const seconds = (ms: number) => `0:${String(Math.floor(ms / 1000)).padStart(2, '0')}`

/**
 * The red recording pill from voice-note: bouncing bars, the elapsed time, and a ring
 * that closes over the length of the demo dictation. The bars rest once it has said everything.
 */
function RecordingPill({
  speaking,
  elapsedMs,
  totalMs,
}: {
  speaking: boolean
  elapsedMs: number
  totalMs: number
}) {
  const reduced = useReducedMotion() ?? false
  // rolled once so the bars keep their shape across re-renders
  const [keyframes] = useState(barKeyframes)
  const moving = speaking && !reduced

  return (
    <div className="relative flex h-9 items-center gap-2.5 rounded-full bg-[#FEE5E4] px-4 dark:bg-[#441010]">
      <svg aria-hidden className="pointer-events-none absolute inset-0 size-full overflow-visible">
        <motion.rect
          x="1"
          y="1"
          rx="17"
          width="calc(100% - 2px)"
          height="calc(100% - 2px)"
          fill="none"
          stroke="#ef4444"
          strokeWidth="2"
          pathLength={1}
          strokeDasharray="1"
          strokeLinecap="round"
          initial={{ strokeDashoffset: 1 }}
          animate={{ strokeDashoffset: 0 }}
          transition={{ duration: totalMs / 1000, ease: 'linear' }}
        />
      </svg>
      <div aria-hidden className="flex h-5 items-center gap-1">
        {keyframes.map((frames, index) => (
          <motion.span
            key={index}
            className="w-1 rounded-full bg-[#FC3229]"
            animate={{ height: moving ? frames : 4 }}
            transition={
              moving
                ? { duration: 1, repeat: Infinity, ease: 'linear', delay: index * 0.08 }
                : { duration: 0.2 }
            }
          />
        ))}
      </div>
      <span className="text-sm font-semibold text-[#C21F18] tabular-nums dark:text-[#FF8A84]">
        {seconds(elapsedMs)}
      </span>
    </div>
  )
}

/** The dictation in the field: heard words muted and arriving one by one, then swapped for the tidied text. */
function DictationText({
  before,
  parts,
  swapped,
  tidying,
}: {
  before: string
  parts: readonly DictationPart[]
  swapped: number
  tidying: boolean
}) {
  const reduced = useReducedMotion() ?? false
  const box = useRef<HTMLParagraphElement>(null)
  const blur = reduced ? {} : { filter: 'blur(4px)', y: 4 }
  const wordCount = parts.reduce((count, part) => count + part.words.length, 0)
  // the tidy pass counts through the parts it changes, in the order they were spoken
  const swapOrder = new Map(
    parts.filter((part) => part.clean !== null).map((part, index) => [part.segment, index]),
  )

  // keep the newest words in view once the dictation is longer than the field
  useLayoutEffect(() => {
    const element = box.current
    if (element) element.scrollTop = element.scrollHeight
  }, [wordCount])

  return (
    <p
      ref={box}
      aria-live="polite"
      className={cn(
        'max-h-[88px] overflow-y-auto text-[15px] leading-[22px] transition-colors duration-500 [scrollbar-width:none]',
        tidying ? 'text-foreground' : 'text-muted-foreground',
      )}
    >
      {before && <span className="text-foreground">{before} </span>}
      {parts.map((part) => {
        const clean = tidying && (swapOrder.get(part.segment) ?? Infinity) < swapped
        return (
          <motion.span
            // a new key per swap, so the tidied text sharpens in where the heard one was
            key={clean ? `clean-${part.segment}` : `heard-${part.segment}`}
            initial={clean ? { opacity: 0, ...blur } : false}
            animate={{ opacity: 1, filter: 'blur(0px)', y: 0 }}
            transition={WORD_SPRING}
            className="inline"
          >
            {clean
              ? `${part.clean} `
              : part.words.map((word, index) => (
                  <motion.span
                    key={index}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.25 }}
                  >
                    {word}{' '}
                  </motion.span>
                ))}
          </motion.span>
        )
      })}
    </p>
  )
}

/** What the status line says: the step the agent is on, then writing, then how the turn ended. */
function statusLabel(chat: AgentChatState, steps: readonly ThinkingStep[]) {
  if (chat.phase === 'thinking') return steps[chat.activeStep]?.title ?? 'Denkt nach'
  if (chat.phase === 'replying') return 'Schreibt'
  return chat.stopped ? 'Gestoppt' : 'Fertig'
}

/**
 * The prompt box with a mic. Its status line opens on top while the agent thinks and
 * names each step, the field grows on prompt-box's spring, and Send turns into Stop.
 * Tap the mic and the demo dictates: cancel and the red recording pill appear under the
 * text, the mic turns into a check that stops it, and stopping tidies the transcript.
 */
export function AgentChatComposer({
  chat,
  steps,
  placeholder,
}: {
  chat: AgentChatState
  steps: readonly ThinkingStep[]
  placeholder: string
}) {
  const reduced = useReducedMotion() ?? false
  const { phase, busy, draft } = chat
  const dictating = phase === 'listening' || phase === 'cleaning'
  const ready = busy || (dictating ? chat.parts.length > 0 : draft.trim().length > 0)
  const field = useRef<HTMLTextAreaElement>(null)

  // a finished turn keeps the line open a moment to say how it went, as in prompt-box
  const [wasBusy, setWasBusy] = useState(busy)
  const [lingering, setLingering] = useState(false)
  if (busy !== wasBusy) {
    setWasBusy(busy)
    setLingering(!busy)
  }

  const height = useMotionValue(LINE_HEIGHT)
  const statusOpen = useMotionValue(0)
  const morph = useMotionValue(0)

  useEffect(() => {
    if (!lingering) return
    const fold = setTimeout(() => setLingering(false), LINGER_MS)
    return () => clearTimeout(fold)
  }, [lingering])

  // measure at auto height, put the old height back, then spring to the new one
  useLayoutEffect(() => {
    const element = field.current
    if (!element) return
    element.style.height = 'auto'
    const next = Math.min(element.scrollHeight, MAX_HEIGHT)
    element.style.height = `${height.get()}px`
    springTo(height, next, HEIGHT_SPRING, reduced)
  }, [draft, dictating, height, reduced])

  useEffect(() => {
    springTo(statusOpen, busy || lingering ? 1 : 0, STATUS_SPRING, reduced)
  }, [busy, lingering, statusOpen, reduced])

  useEffect(() => {
    springTo(morph, busy ? 1 : 0, MORPH_SPRING, reduced)
  }, [busy, morph, reduced])

  useEffect(
    () => () => [height, statusOpen, morph].forEach((value) => value.stop()),
    [height, statusOpen, morph],
  )

  const handleSend = () => {
    if (busy) chat.stop()
    else if (phase === 'listening') chat.stopListening(true)
    else if (phase === 'idle' || phase === 'done') chat.send()
  }

  // Enter sends, Shift+Enter is a new line; leave IME composition alone
  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key !== 'Enter' || event.shiftKey || event.nativeEvent.isComposing) return
    event.preventDefault()
    handleSend()
  }

  return (
    <div
      data-slot="agent-chat-composer"
      data-phase={phase}
      className="w-full rounded-3xl bg-muted py-2.5 pr-2.5 pl-[18px]"
    >
      <StatusLine
        open={statusOpen}
        thinking={busy}
        reduced={reduced}
        label={statusLabel(chat, steps)}
      />
      <div className="flex items-end gap-2">
        <div className="mb-[5px] min-w-0 flex-1">
          {dictating ? (
            <DictationText
              before={draft}
              parts={chat.parts}
              swapped={chat.swapped}
              tidying={phase === 'cleaning'}
            />
          ) : (
            <motion.textarea
              ref={field}
              rows={1}
              value={draft}
              disabled={busy}
              onChange={(event) => chat.setDraft(event.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={placeholder}
              aria-label={placeholder}
              className="block w-full resize-none overflow-y-auto bg-transparent p-0 text-[15px] leading-[22px] text-foreground caret-foreground outline-none [scrollbar-width:none] placeholder:text-muted-foreground disabled:opacity-60"
              style={{ height }}
            />
          )}
        </div>
        {!dictating && (
          <button
            type="button"
            aria-label="Diktieren"
            onClick={chat.startListening}
            disabled={busy}
            className={cn(ROUND_BUTTON, QUIET_BUTTON)}
          >
            <Mic className="size-4" />
          </button>
        )}
        <SendButton
          morph={morph}
          ready={ready}
          onClick={handleSend}
          aria-label={busy ? 'Stopp' : 'Senden'}
          aria-disabled={!ready || undefined}
        />
      </div>

      <AnimatePresence initial={false}>
        {dictating && (
          <motion.div
            key="recording"
            className="flex items-center gap-2 pt-2"
            initial={{ opacity: 0, y: -6, filter: 'blur(4px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            exit={{ opacity: 0, y: -6, filter: 'blur(4px)' }}
            transition={RECORD_SPRING}
          >
            <button
              type="button"
              aria-label="Aufnahme verwerfen"
              onClick={chat.cancelListening}
              disabled={phase === 'cleaning'}
              className={cn(ROUND_BUTTON, QUIET_BUTTON, 'size-8')}
            >
              <X className="size-4" />
            </button>
            <RecordingPill
              speaking={phase === 'listening' && !chat.exhausted}
              elapsedMs={chat.elapsedMs}
              totalMs={chat.totalMs}
            />
            {/* stop sits with the recording it ends, not up by Send */}
            <button
              type="button"
              aria-label="Aufnahme beenden"
              onClick={() => chat.stopListening()}
              disabled={phase === 'cleaning'}
              className={cn(ROUND_BUTTON, QUIET_BUTTON)}
            >
              <Check className="size-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
