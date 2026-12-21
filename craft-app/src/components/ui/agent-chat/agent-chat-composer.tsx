import { useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react'
import { ArrowUp, Check, Mic, X } from 'lucide-react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'

import { cn } from '@/lib/utils'

import { RECORD_BARS, RECORD_SPRING, WORD_SPRING } from './agent-chat.constants'
import type { DictationPart } from './agent-chat.utils'
import type { AgentChatState } from './use-agent-chat'

const ROUND_BUTTON =
  'grid size-9 shrink-0 place-items-center rounded-full outline-none transition-[background-color,color,transform] duration-150 focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.97] disabled:pointer-events-none'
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
        'max-h-72 overflow-y-auto text-[15px] leading-[22px] transition-colors duration-500 [scrollbar-width:none]',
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

/**
 * The input: write, or tap the mic and the demo dictates for you. While it records,
 * cancel and the red recording pill slide in and the mic turns into a check that stops it;
 * stopping tidies the transcript.
 */
export function AgentChatComposer({
  chat,
  placeholder,
}: {
  chat: AgentChatState
  placeholder: string
}) {
  const { phase, busy, draft } = chat
  const dictating = phase === 'listening' || phase === 'cleaning'
  const canSend = dictating ? chat.parts.length > 0 : draft.trim().length > 0 && !busy

  const handleSend = () => {
    if (phase === 'listening') chat.stopListening(true)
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
      className="flex flex-col gap-3 rounded-3xl bg-muted px-3 pt-4 pb-3"
    >
      <div className="px-1">
        {dictating ? (
          <DictationText
            before={draft}
            parts={chat.parts}
            swapped={chat.swapped}
            tidying={phase === 'cleaning'}
          />
        ) : (
          <textarea
            rows={3}
            value={draft}
            disabled={busy}
            onChange={(event) => chat.setDraft(event.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            aria-label={placeholder}
            className="field-sizing-content max-h-72 min-h-[66px] w-full resize-none bg-transparent text-[15px] leading-[22px] text-foreground caret-foreground outline-none [scrollbar-width:none] placeholder:text-muted-foreground disabled:opacity-60"
          />
        )}
      </div>

      <div className="flex h-9 items-center gap-2">
        <AnimatePresence initial={false}>
          {dictating && (
            <motion.div
              key="recording"
              className="flex items-center gap-2"
              initial={{ opacity: 0, x: 24, filter: 'blur(4px)' }}
              animate={{ opacity: 1, x: 0, filter: 'blur(0px)' }}
              exit={{ opacity: 0, x: 24, filter: 'blur(4px)' }}
              transition={RECORD_SPRING}
            >
              <button
                type="button"
                aria-label="Aufnahme verwerfen"
                onClick={chat.cancelListening}
                disabled={phase === 'cleaning'}
                className={cn(ROUND_BUTTON, QUIET_BUTTON)}
              >
                <X className="size-4" />
              </button>
              <RecordingPill
                speaking={phase === 'listening' && !chat.exhausted}
                elapsedMs={chat.elapsedMs}
                totalMs={chat.totalMs}
              />
            </motion.div>
          )}
        </AnimatePresence>
        <span className="flex-1" />
        {dictating ? (
          <button
            type="button"
            aria-label="Aufnahme beenden"
            onClick={() => chat.stopListening()}
            disabled={phase === 'cleaning'}
            className={cn(ROUND_BUTTON, QUIET_BUTTON)}
          >
            <Check className="size-4" />
          </button>
        ) : (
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
        <button
          type="button"
          aria-label="Senden"
          onClick={handleSend}
          disabled={!canSend}
          className={cn(
            ROUND_BUTTON,
            canSend ? 'bg-foreground text-background' : 'bg-foreground/10 text-muted-foreground',
          )}
        >
          <ArrowUp className="size-4" strokeWidth={2.4} />
        </button>
      </div>
    </div>
  )
}
