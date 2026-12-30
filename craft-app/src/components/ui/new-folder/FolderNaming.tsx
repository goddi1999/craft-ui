import { useEffect, useRef, useState, type FormEvent } from 'react'
import { motion, useReducedMotion } from 'motion/react'

import { cn } from '@/lib/utils'

import { EASE_OUT } from './new-folder.constants'

type FolderNamingProps = {
  placeholder: string
  maxLength: number
  createLabel: string
  cancelLabel: string
  onCreate: (name: string) => void
  onCancel: () => void
}

const BUTTON =
  'h-10 flex-1 touch-manipulation rounded-xl text-sm font-medium transition-[background-color,opacity,transform] duration-150 outline-none select-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-(--folder-front) active:scale-[0.97]'

/** The text field and the two buttons on the front of the folder. */
export function FolderNaming({
  placeholder,
  maxLength,
  createLabel,
  cancelLabel,
  onCreate,
  onCancel,
}: FolderNamingProps) {
  const reduced = useReducedMotion()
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
      className="pointer-events-auto absolute inset-x-3.5 top-3 flex flex-col gap-2"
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
          'h-10.5 w-full rounded-xl bg-foreground/7 px-3.5 text-base font-medium outline-none placeholder:font-normal placeholder:text-(--folder-quiet) focus-visible:ring-2 focus-visible:ring-foreground/25',
          // the label takes over the name in the same place
          isDone && 'text-transparent caret-transparent',
        )}
      />
      <div className="flex gap-2">
        <button
          type="submit"
          disabled={!name.trim()}
          className={cn(BUTTON, 'bg-foreground text-background disabled:opacity-35')}
        >
          {createLabel}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className={cn(BUTTON, 'bg-foreground/6 [@media(hover:hover)]:hover:bg-foreground/10')}
        >
          {cancelLabel}
        </button>
      </div>
    </motion.form>
  )
}
