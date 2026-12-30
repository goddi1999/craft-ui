import { motion } from 'motion/react'

import { cn } from '@/lib/utils'

import { DEFAULT_COPY, DEFAULT_MESSAGES } from './pull-to-unsend.constants'
import type { PullToUnsendProps } from './pull-to-unsend.types'
import { FlightStage } from './FlightStage'
import { MessageField } from './MessageField'
import { ThreadEntry } from './ThreadEntry'
import { useThread } from './use-thread'

const COLORS =
  '[--sent:#0b6bfa] [--sent-text:#0b64ea] [--glass:#abd4fb] [--received:#e6e6eb] [--field:#f1f1f3] dark:[--sent-text:#6aaaff] dark:[--glass:#24568a] dark:[--received:#2f2f34] dark:[--field:#2a2a2e]'

/** A chat where the last message can be pulled back into the field it came from. */
export function PullToUnsend({
  label = 'Chat',
  defaultMessages = DEFAULT_MESSAGES,
  onSend,
  onUnsend,
  threshold = 0.7,
  placeholder = 'Message',
  copy: ownCopy,
  className,
  ...props
}: PullToUnsendProps) {
  const copy = { ...DEFAULT_COPY, ...ownCopy }
  const thread = useThread({ defaultMessages, threshold, onSend, onUnsend })
  const { rootRef, listRef, bubbleRef, fieldRef, inputRef } = thread.refs
  const { flight } = thread
  const isBusy = flight?.phase === 'unsend' || flight?.phase === 'send'

  return (
    <section
      ref={rootRef}
      aria-label={label}
      data-slot="pull-to-unsend"
      className={cn(
        'relative isolate flex h-72 w-full max-w-90 flex-col overflow-hidden rounded-[28px] bg-card text-foreground',
        COLORS,
        className,
      )}
      {...props}
    >
      <motion.div
        ref={listRef}
        layoutScroll
        role="log"
        aria-label={label}
        tabIndex={0}
        className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-contain px-5 outline-none focus-visible:ring-2 focus-visible:ring-(--sent-text) focus-visible:ring-inset"
      >
        <div className="flex min-h-full flex-col justify-end gap-2 pt-5 pb-3">
          {thread.messages.map((message, index) => (
            <ThreadEntry
              key={message.id}
              message={message}
              isLast={index === thread.messages.length - 1}
              phase={flight?.message.id === message.id ? flight.phase : null}
              isArmed={thread.isArmed}
              copy={copy}
              bubbleRef={bubbleRef}
              pullHandlers={thread.pullHandlers(message)}
              onUnsend={() => thread.unsend(message)}
            />
          ))}
        </div>
      </motion.div>
      <MessageField
        fieldRef={fieldRef}
        inputRef={inputRef}
        value={thread.draft}
        placeholder={placeholder}
        sendLabel={copy.send}
        isBusy={isBusy || thread.isArmed}
        isSending={flight?.phase === 'send'}
        onChange={thread.setDraft}
        onSend={thread.send}
      />
      {flight && <FlightStage flight={flight} motion={thread.motion} />}
    </section>
  )
}
