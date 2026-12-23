import { Ellipsis } from 'lucide-react'
import { useEffect, useRef, useState, type FocusEvent } from 'react'

import { ClipPathTabs } from '@/components/ui/clip-path-tabs'
import { cn } from '@/lib/utils'

import { LEAVE_DELAY_MS } from './island-nav.constants'
import type { IslandNavProps } from './island-nav.types'

/**
 * A dark pill of icons. The active one shows its name, and the lighter pill behind it follows
 * the mouse. When `compact`, it folds down to the active item and a "more" button, and opens
 * again when the mouse or the keyboard comes to it.
 */
export function IslandNav({
  items,
  value,
  defaultValue,
  onValueChange,
  compact = false,
  moreLabel = 'Show all sections',
  'aria-label': ariaLabel = 'Main',
  className,
  ...props
}: IslandNavProps) {
  const root = useRef<HTMLElement>(null)
  const leaveTimer = useRef<number | undefined>(undefined)
  const [hovered, setHovered] = useState(false)
  // opened by a tap on "more" or by the keyboard: stays until something outside is pressed
  const [held, setHeld] = useState(false)
  const open = !compact || hovered || held

  useEffect(() => {
    if (!held) return
    const handlePointerDown = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setHeld(false)
    }
    document.addEventListener('pointerdown', handlePointerDown)
    return () => document.removeEventListener('pointerdown', handlePointerDown)
  }, [held])

  useEffect(() => () => window.clearTimeout(leaveTimer.current), [])

  const handlePointerLeave = () => {
    leaveTimer.current = window.setTimeout(() => setHovered(false), LEAVE_DELAY_MS)
  }

  const handleFocus = (event: FocusEvent<HTMLElement>) => {
    if (event.target.matches(':focus-visible')) setHeld(true)
  }

  const handleBlur = (event: FocusEvent<HTMLElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget)) setHeld(false)
  }

  const handleSelect = (id: string) => {
    setHeld(false)
    onValueChange?.(id)
  }

  return (
    <nav
      ref={root}
      data-slot="island-nav"
      data-state={open ? 'open' : 'compact'}
      aria-label={ariaLabel}
      onPointerEnter={(event) => {
        window.clearTimeout(leaveTimer.current)
        if (event.pointerType === 'mouse') setHovered(true)
      }}
      onPointerLeave={handlePointerLeave}
      onFocus={handleFocus}
      onBlur={handleBlur}
      className={cn(
        'inline-flex items-center rounded-full bg-neutral-900 p-1.5 ring-1 ring-white/10',
        'shadow-[0_10px_28px_-8px_rgb(0_0_0/0.45),0_2px_6px_rgb(0_0_0/0.2)]',
        // from the reference: the row is 96 % of the way after four frames at 24 fps
        '[--clip-tabs-duration:220ms] [--clip-tabs-ease:cubic-bezier(0.3,0.7,0.3,1)]',
        className,
      )}
      {...props}
    >
      <ClipPathTabs
        tabs={items}
        value={value}
        defaultValue={defaultValue}
        onValueChange={handleSelect}
        labels="current"
        density="compact"
        followPointer
        collapsed={!open}
        aria-label={ariaLabel}
        className="[--clip-tabs-ease:inherit] [--clip-tabs-on-pill:white] [--clip-tabs-pill:var(--color-neutral-700)] [--clip-tabs-text-hover:white] [--clip-tabs-text:var(--color-neutral-300)]"
      />
      <button
        type="button"
        aria-label={moreLabel}
        aria-expanded={open}
        inert={open}
        onClick={() => setHeld(true)}
        className={cn(
          'grid h-9 shrink-0 place-items-center overflow-hidden rounded-full text-neutral-300 outline-none',
          'transition-[width,margin,opacity,background-color,color] duration-(--clip-tabs-duration) ease-(--clip-tabs-ease) motion-reduce:transition-none',
          'focus-visible:ring-2 focus-visible:ring-white/70 active:scale-[0.97]',
          '[@media(hover:hover)_and_(pointer:fine)]:hover:bg-neutral-800 [@media(hover:hover)_and_(pointer:fine)]:hover:text-white',
          open ? 'ml-0 w-0 opacity-0' : 'ml-1 w-9 opacity-100',
        )}
      >
        <Ellipsis aria-hidden className="size-4 shrink-0" />
      </button>
    </nav>
  )
}
