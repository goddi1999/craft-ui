import { motion, useReducedMotion } from 'motion/react'
import { useState, type CSSProperties, type KeyboardEvent } from 'react'

import { cn } from '@/lib/utils'

import { CountdownDigits, TrashGlyph } from './undo-delete-button-parts'
import {
  BADGE_OFFSET,
  DEFAULT_SECONDS,
  DISC_SPRING,
  EASE_OUT,
  LABEL_BLUR,
  PALE,
  RED,
  SWAP_DURATION,
  TICK_MS,
} from './undo-delete-button.constants'
import type { UndoDeleteButtonProps } from './undo-delete-button.types'
import { useCountdown } from './use-countdown'

const shown = { opacity: 1, filter: 'blur(0px)' }
const hidden = { opacity: 0, filter: `blur(${LABEL_BLUR}px)` }

/**
 * A delete pill with a grace period. Press it and it turns into a pale Cancel pill whose trash
 * disc flies up into a red countdown badge; when the badge reaches zero the delete commits.
 */
export function UndoDeleteButton({
  seconds = DEFAULT_SECONDS,
  onDelete,
  onCancel,
  onPendingChange,
  label = 'Delete',
  cancelLabel = 'Cancel',
  disabled,
  className,
}: UndoDeleteButtonProps) {
  const reduced = useReducedMotion() ?? false
  const [announcement, setAnnouncement] = useState('')

  const { remaining, start, stop } = useCountdown(seconds, TICK_MS, () => {
    setAnnouncement('Deleted')
    onPendingChange?.(false)
    onDelete?.()
  })
  const pending = remaining !== null

  const cancel = () => {
    stop()
    setAnnouncement('Delete cancelled')
    onPendingChange?.(false)
    onCancel?.()
  }

  const handleClick = () => {
    if (pending) return cancel()
    start()
    setAnnouncement(`Deleting in ${seconds} seconds. Press again to cancel.`)
    onPendingChange?.(true)
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === 'Escape' && pending) {
      event.preventDefault()
      cancel()
    }
  }

  const swap = { duration: reduced ? 0.12 : SWAP_DURATION, ease: EASE_OUT }

  return (
    <>
      <button
        type="button"
        data-slot="undo-delete-button"
        data-state={pending ? 'pending' : 'idle'}
        disabled={disabled}
        onClick={handleClick}
        onKeyDown={handleKeyDown}
        aria-label={pending ? `${cancelLabel} delete, ${remaining} seconds left` : label}
        className={cn(
          'relative inline-grid h-11 shrink-0 cursor-pointer select-none items-center rounded-full pr-[9px] pl-5 text-base font-semibold',
          'transition-[background-color,scale] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.97]',
          'outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[var(--udb-red)]/60 focus-visible:ring-offset-background',
          'disabled:pointer-events-none disabled:opacity-50',
          className,
        )}
        style={
          {
            '--udb-red': RED,
            backgroundColor: pending ? PALE : RED,
          } as CSSProperties
        }
      >
        {/* the delete label leaves room on its right for the disc */}
        <motion.span
          aria-hidden="true"
          className="col-start-1 row-start-1 pr-[36px] text-white"
          initial={false}
          animate={pending ? hidden : shown}
          transition={swap}
        >
          {label}
        </motion.span>
        <motion.span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex items-center justify-center"
          style={{ color: RED }}
          initial={false}
          animate={pending ? shown : hidden}
          transition={swap}
        >
          {cancelLabel}
        </motion.span>

        {/* one disc: white with the trash inside the pill, red with the count on the corner */}
        <motion.span
          aria-hidden="true"
          className="absolute top-1/2 right-[9px] -mt-[13px] grid size-[26px] place-items-center rounded-full text-[11px] font-bold shadow-[0_2px_6px_-1px_rgb(229_22_47/.35)]"
          initial={false}
          animate={{
            transform: pending
              ? `translate(${BADGE_OFFSET.x}px, ${BADGE_OFFSET.y}px)`
              : 'translate(0px, 0px)',
            backgroundColor: pending ? RED : '#ffffff',
            color: pending ? '#ffffff' : RED,
          }}
          transition={{
            transform: reduced ? { duration: 0 } : DISC_SPRING,
            backgroundColor: swap,
            color: swap,
          }}
        >
          <motion.span
            className="col-start-1 row-start-1"
            initial={false}
            animate={pending ? hidden : shown}
            transition={swap}
          >
            <TrashGlyph />
          </motion.span>
          <motion.span
            className="col-start-1 row-start-1"
            initial={false}
            animate={pending ? shown : hidden}
            transition={swap}
          >
            <CountdownDigits value={remaining ?? seconds} reduced={reduced} />
          </motion.span>
        </motion.span>
      </button>
      <span className="sr-only" role="status" aria-live="polite">
        {announcement}
      </span>
    </>
  )
}
