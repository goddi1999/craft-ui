import { useEffect, useRef, useState, type FormEvent } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { Check, X } from 'lucide-react'

import { cn } from '@/lib/utils'

import { EASE_OUT } from './new-folder.constants'
import type { NewFolderSize } from './new-folder.types'

type FolderNamingProps = {
  /** Compact puts field and buttons in one line, with icons for the words. */
  size?: NewFolderSize
  placeholder: string
  maxLength: number
  createLabel: string
  cancelLabel: string
  onCreate: (name: string) => void
  onCancel: () => void
}

const BUTTON =
  'flex items-center justify-center touch-manipulation rounded-xl text-sm font-medium transition-[background-color,opacity,transform] duration-150 outline-none select-none focus-visible:ring-2 focus-visible:ring-(--folder-ink) focus-visible:ring-offset-2 focus-visible:ring-offset-(--folder-front) active:scale-[0.97]'

/** The text field and the two buttons on the front of the folder. */
export function FolderNaming({
  size = 'default',
  placeholder,
  maxLength,
  createLabel,
  cancelLabel,
  onCreate,
  onCancel,
}: FolderNamingProps) {
  const reduced = useReducedMotion()
  const isCompact = size === 'compact'
  const input = useRef<HTMLInputElement>(null)
  const [name, setName] = useState('')
  const [isDone, setIsDone] = useState(false)

  useEffect(() => {
    input.current?.focus({ preventScroll: true })
  }, [])

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    if (!name.trim() || isDone) return
    setIsDone(true)
    // the field leaves with this form, so it lets go of the focus for the next outline
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur()
    onCreate(name.trim())
  }

  return (
    <motion.form
      onSubmit={handleSubmit}
      onKeyDown={(event) => {
        if (event.key === 'Escape') onCancel()
      }}
      initial={{ opacity: 0, transform: `translateY(${reduced ? 0 : 6}px)` }}
      animate={{
        opacity: 1,
        transform: 'translateY(0px)',
        transition: { duration: 0.2, delay: 0.06, ease: EASE_OUT },
      }}
      exit={{ opacity: 0, transition: { duration: 0.1 } }}
      className={cn(
        'pointer-events-auto absolute flex text-(--folder-ink)',
        isCompact ? 'inset-x-0 items-center gap-1' : 'inset-x-3.5 top-3 flex-col gap-2',
      )}
    >
      <input
        ref={input}
        type="text"
        autoComplete="off"
        enterKeyHint="done"
        aria-label={placeholder}
        placeholder={placeholder}
        maxLength={maxLength}
        value={name}
        onChange={(event) => setName(event.target.value)}
        className={cn(
          'w-full min-w-0 rounded-xl bg-(--folder-ink)/9 text-base font-medium outline-none placeholder:font-normal placeholder:text-(--folder-quiet) focus-visible:ring-2 focus-visible:ring-(--folder-ink)/35',
          isCompact ? 'h-10 px-2.5' : 'h-10.5 px-3.5',
          // the label takes over the name in the same place
          isDone && 'text-transparent caret-transparent',
        )}
      />
      <div className={cn('flex', isCompact ? 'gap-1' : 'gap-2')}>
        <button
          type="submit"
          disabled={!name.trim()}
          aria-label={createLabel}
          className={cn(
            BUTTON,
            isCompact ? 'size-9' : 'h-10 flex-1',
            'bg-(--folder-ink) text-(--folder-on-ink) disabled:opacity-35',
          )}
        >
          {isCompact ? <Check className="size-4.5" aria-hidden="true" /> : createLabel}
        </button>
        <button
          type="button"
          onClick={onCancel}
          aria-label={cancelLabel}
          className={cn(
            BUTTON,
            isCompact ? 'size-9' : 'h-10 flex-1',
            'bg-(--folder-ink)/8 [@media(hover:hover)]:hover:bg-(--folder-ink)/14',
          )}
        >
          {isCompact ? <X className="size-4.5" aria-hidden="true" /> : cancelLabel}
        </button>
      </div>
    </motion.form>
  )
}
