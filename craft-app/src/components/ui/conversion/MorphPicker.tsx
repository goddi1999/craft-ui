import { Check, ChevronDown, Search } from 'lucide-react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react'

import { cn } from '@/lib/utils'

import type { PickerOption } from './conversion.types'

const GROW = { type: 'spring', visualDuration: 0.28, bounce: 0.12 } as const
const SHRINK = { duration: 0.16, ease: [0.23, 1, 0.32, 1] } as const

type MorphPickerProps = {
  /** What is chosen here, such as "Translate to". */
  label: string
  options: readonly PickerOption[]
  value: string
  onValueChange: (id: string) => void
  /** The side that stays in place while the pill grows. @default 'left' */
  align?: 'left' | 'right'
}

/** A pill that grows into a panel with a search field, and shrinks back onto the choice. */
export function MorphPicker({
  label,
  options,
  value,
  onValueChange,
  align = 'left',
}: MorphPickerProps) {
  const id = useId()
  const root = useRef<HTMLDivElement>(null)
  const pill = useRef<HTMLButtonElement>(null)
  const list = useRef<HTMLUListElement>(null)
  const reduced = useReducedMotion() === true
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const chosen = options.find((option) => option.id === value)
  const term = query.trim().toLowerCase()
  const found = options.filter(({ name, hint }) =>
    [name, hint].some((word) => word?.toLowerCase().includes(term)),
  )

  useEffect(() => {
    if (!open) return
    const handlePointerDown = (event: globalThis.PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener('pointerdown', handlePointerDown)
    return () => document.removeEventListener('pointerdown', handlePointerDown)
  }, [open])

  useEffect(() => {
    const row = list.current?.children[active] as HTMLElement | undefined
    if (!open || !row || !list.current) return
    // keeps the row in view without moving the page
    const { offsetTop: top, offsetHeight: height } = row
    const { scrollTop, clientHeight } = list.current
    if (top < scrollTop) list.current.scrollTop = top
    else if (top + height > scrollTop + clientHeight)
      list.current.scrollTop = top + height - clientHeight
  }, [open, active])

  const handleOpen = () => {
    setQuery('')
    setActive(options.findIndex((option) => option.id === value))
    setOpen(true)
  }

  const handleClose = () => {
    setOpen(false)
    pill.current?.focus({ preventScroll: true })
  }

  const handleChoose = (next: string) => {
    onValueChange(next)
    handleClose()
  }

  const handleKeyDown = (event: KeyboardEvent) => {
    const step = { ArrowDown: 1, ArrowUp: -1 }[event.key]
    if (step && found.length) {
      event.preventDefault()
      setActive((active + step + found.length) % found.length)
    }
    if (event.key === 'Enter' && found[active]) {
      event.preventDefault()
      handleChoose(found[active].id)
    }
    if (event.key === 'Escape') {
      event.preventDefault()
      handleClose()
    }
    if (event.key === 'Tab') setOpen(false)
  }

  // the panel lies under the pill's own outline until it grows out of it
  const folded = { opacity: 0, scale: reduced ? 1 : 0.9, filter: reduced ? 'blur(0px)' : 'blur(4px)' }

  return (
    <div ref={root} data-slot="morph-picker" className="relative w-fit">
      <button
        ref={pill}
        type="button"
        aria-label={`${label}: ${chosen?.name}`}
        aria-haspopup="listbox"
        aria-expanded={open}
        className="flex h-8 items-center gap-2 rounded-full bg-muted px-1.5 pr-2.5 text-sm text-muted-foreground transition-[color,scale] duration-150 ease-out outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring active:scale-97 not-has-data-[slot=mark]:pl-3"
        onClick={handleOpen}
      >
        {chosen?.mark && <Mark>{chosen.mark}</Mark>}
        {chosen?.name}
        <ChevronDown aria-hidden className="size-3.5" />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            className={cn(
              'absolute top-0 z-30 w-60 overflow-hidden rounded-2xl border bg-popover text-popover-foreground shadow-lg',
              align === 'left' ? 'left-0 origin-top-left' : 'right-0 origin-top-right',
            )}
            initial={folded}
            animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
            exit={{ ...folded, transition: SHRINK }}
            transition={reduced ? SHRINK : GROW}
          >
            <label className="flex h-9 items-center gap-2 border-b px-3 text-muted-foreground">
              <Search aria-hidden className="size-4" />
              <input
                autoFocus
                role="combobox"
                aria-label={label}
                aria-expanded
                aria-controls={`${id}-list`}
                aria-activedescendant={found[active] && `${id}-${found[active].id}`}
                aria-autocomplete="list"
                placeholder="Search"
                value={query}
                // 16 px on phones, or iOS zooms the page
                className="w-full bg-transparent text-foreground outline-none placeholder:text-muted-foreground max-sm:text-base sm:text-sm"
                onChange={(event) => {
                  setQuery(event.target.value)
                  setActive(0)
                }}
                onKeyDown={handleKeyDown}
              />
            </label>
            <ul
              ref={list}
              id={`${id}-list`}
              role="listbox"
              aria-label={label}
              className="relative max-h-52 overflow-y-auto overscroll-contain p-1"
            >
              {found.map((option, i) => (
                <li
                  key={option.id}
                  id={`${id}-${option.id}`}
                  role="option"
                  aria-selected={option.id === value}
                  data-active={i === active || undefined}
                  className="flex h-8 cursor-default items-center gap-2 rounded-xl px-2 text-sm select-none data-active:bg-accent"
                  onPointerMove={() => setActive(i)}
                  onClick={() => handleChoose(option.id)}
                >
                  {option.mark && <Mark>{option.mark}</Mark>}
                  {option.name}
                  <span className="truncate text-muted-foreground">{option.hint}</span>
                  {option.id === value && <Check aria-hidden className="ml-auto size-4 shrink-0" />}
                </li>
              ))}
            </ul>
            {found.length === 0 && (
              <p role="status" className="px-3 pb-3 text-sm text-muted-foreground">
                Nothing found
              </p>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function Mark({ children }: { children: string }) {
  return (
    <span
      data-slot="mark"
      aria-hidden
      className="grid size-5 shrink-0 place-items-center rounded-full bg-foreground text-[9px] font-semibold text-background"
    >
      {children}
    </span>
  )
}
