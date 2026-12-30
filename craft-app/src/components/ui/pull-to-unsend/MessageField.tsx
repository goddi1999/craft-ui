import type { RefObject } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowUp } from 'lucide-react'

import { cn } from '@/lib/utils'

import { EASE_OUT } from './pull-to-unsend.constants'

type MessageFieldProps = {
  fieldRef: RefObject<HTMLDivElement | null>
  inputRef: RefObject<HTMLInputElement | null>
  value: string
  placeholder: string
  sendLabel: string
  /** Clears the line while a message comes in or goes out. */
  isBusy: boolean
  isSending: boolean
  onChange: (value: string) => void
  onSend: () => void
}

export function MessageField({
  fieldRef,
  inputRef,
  value,
  placeholder,
  sendLabel,
  isBusy,
  isSending,
  onChange,
  onSend,
}: MessageFieldProps) {
  return (
    <form
      className="relative mx-3 mb-3 h-11 shrink-0"
      onSubmit={(event) => {
        event.preventDefault()
        onSend()
      }}
    >
      <div ref={fieldRef} className="absolute inset-0 rounded-full bg-(--field)" />
      <input
        ref={inputRef}
        type="text"
        enterKeyHint="send"
        autoComplete="off"
        aria-label={placeholder}
        placeholder={placeholder}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={cn(
          'relative z-20 size-full rounded-full bg-transparent pr-12 pl-4 text-base caret-(--sent-text) outline-none selection:bg-(--glass) selection:text-foreground placeholder:text-muted-foreground placeholder:transition-opacity placeholder:duration-150 focus-visible:ring-2 focus-visible:ring-(--sent-text)',
          isBusy && 'placeholder:opacity-0',
          isBusy && 'text-transparent caret-transparent',
          isSending && 'placeholder:transition-none',
        )}
      />
      <AnimatePresence>
        {value.trim() && (
          <motion.button
            type="submit"
            aria-label={sendLabel}
            initial={{ opacity: 0, transform: 'scale(0.9)' }}
            animate={{ opacity: 1, transform: 'scale(1)' }}
            exit={{ opacity: 0, transform: 'scale(0.9)' }}
            transition={{ duration: 0.15, ease: EASE_OUT }}
            className="group absolute top-0 right-0 z-20 grid size-11 touch-manipulation place-items-center rounded-full outline-none"
          >
            <span className="grid size-8 place-items-center rounded-full bg-(--sent) text-white transition-transform duration-150 group-focus-visible:ring-2 group-focus-visible:ring-(--sent-text) group-focus-visible:ring-offset-2 group-focus-visible:ring-offset-(--field) group-active:scale-[0.92]">
              <ArrowUp className="size-4.5" strokeWidth={2.6} aria-hidden="true" />
            </span>
          </motion.button>
        )}
      </AnimatePresence>
    </form>
  )
}
