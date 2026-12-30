import { useState, type ComponentProps, type RefObject } from 'react'
import { motion, useReducedMotion } from 'motion/react'

import { cn } from '@/lib/utils'

import { EASE_OUT } from './pull-to-unsend.constants'
import type { FlightPhase, PullToUnsendCopy, ThreadMessage } from './pull-to-unsend.types'
import { MessageBubble } from './MessageBubble'
import { PullHint } from './PullHint'

type ThreadEntryProps = {
  message: ThreadMessage
  isLast: boolean
  /** The way of this message, if it is the one in the air. */
  phase: FlightPhase | null
  isArmed: boolean
  copy: PullToUnsendCopy
  bubbleRef: RefObject<HTMLDivElement | null>
  pullHandlers: ComponentProps<'div'>
  onUnsend: () => void
}

/** One line of the thread. Only the last sent message can be pulled. */
export function ThreadEntry({
  message,
  isLast,
  phase,
  isArmed,
  copy,
  bubbleRef,
  pullHandlers,
  onUnsend,
}: ThreadEntryProps) {
  const reduced = useReducedMotion()
  const [isOpen, setIsOpen] = useState(false)
  const canPull = isLast && message.kind === 'sent'

  return (
    <motion.div
      layout={reduced ? false : 'position'}
      transition={{ type: 'spring', duration: 0.42, bounce: 0 }}
      className={cn(
        'relative shrink-0',
        // the note keeps the room of its message until something new is sent
        message.kind === 'unsent' && (isLast ? 'h-15' : 'h-6'),
      )}
    >
      {message.kind === 'unsent' ? (
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.2, delay: reduced ? 0 : 0.3, ease: EASE_OUT }}
          className="grid h-6 place-items-center text-xs text-muted-foreground"
        >
          {copy.unsent}
        </motion.p>
      ) : (
        <MessageBubble
          side={message.kind}
          text={message.text}
          isAway={phase !== null}
          ref={canPull ? bubbleRef : undefined}
          className={cn(canPull && 'cursor-grab touch-none select-none active:cursor-grabbing')}
          onClick={canPull && !phase ? () => setIsOpen((open) => !open) : undefined}
          // a press must not take the focus out of the field, or put it on the thread
          onMouseDown={canPull ? (event) => event.preventDefault() : undefined}
          {...(canPull && pullHandlers)}
        />
      )}
      {canPull && (
        <>
          <PullHint
            isShown={phase === 'pull'}
            isArmed={isArmed}
            pull={copy.pull}
            release={copy.release}
          />
          <div
            className={cn(
              'group/status relative mt-0.5 h-6 text-right text-xs select-none transition-opacity duration-150',
              phase ? 'opacity-0' : 'opacity-100 delay-100',
              // a new message has not been delivered yet, so there is nothing to fade out
              phase === 'send' && 'transition-none',
            )}
          >
            <span
              className={cn(
                'absolute inset-y-0 right-1 flex items-center text-muted-foreground transition-opacity duration-150 group-focus-within/status:opacity-0',
                isOpen && 'opacity-0',
              )}
            >
              {copy.delivered}
            </span>
            <button
              type="button"
              onClick={onUnsend}
              className={cn(
                'absolute inset-y-0 right-0 rounded-md px-1.5 font-medium text-(--sent-text) opacity-0 transition-opacity duration-150 outline-none focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-(--sent-text)',
                isOpen ? 'opacity-100' : 'pointer-events-none',
              )}
            >
              {copy.unsend}
            </button>
          </div>
        </>
      )}
    </motion.div>
  )
}
