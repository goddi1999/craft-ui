import { useReducedMotion } from 'motion/react'
import { useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react'

import { cn } from '@/lib/utils'

import { ACTIVE_BLUE, EASE_OUT, MOVE_DURATION_MS } from './clip-path-tabs.constants'
import type { ClipPathTab, ClipPathTabsProps } from './clip-path-tabs.types'

const tabClass =
  'flex h-9 shrink-0 items-center gap-2 rounded-full px-3.5 text-[15px] font-medium whitespace-nowrap [&_svg]:size-[17px] [&_svg]:shrink-0'

function TabContent({ tab }: { tab: ClipPathTab }) {
  const Icon = tab.icon
  return (
    <>
      {Icon ? <Icon aria-hidden="true" strokeWidth={1.8} /> : null}
      {tab.label}
    </>
  )
}

/**
 * Tabs whose blue pill slides from tab to tab. The pill is a blue copy of the row clipped to the
 * active tab with `clip-path: inset(… round …)`, so labels turn white exactly where it covers them.
 */
export function ClipPathTabs({
  tabs,
  value: valueProp,
  defaultValue,
  onValueChange,
  'aria-label': ariaLabel = 'Sections',
  className,
}: ClipPathTabsProps) {
  const reduced = useReducedMotion() ?? false
  const [inner, setInner] = useState(defaultValue ?? tabs[0]?.id)
  const value = valueProp ?? inner
  // keyboard moves are instant: arrow keys get pressed in quick runs and should not lag
  const [instant, setInstant] = useState(false)

  const listRef = useRef<HTMLDivElement>(null)
  const overlayRef = useRef<HTMLDivElement>(null)
  const tabRefs = useRef(new Map<string, HTMLButtonElement>())

  // clip the blue copy down to the active tab; written straight to the DOM, no re-render
  useLayoutEffect(() => {
    const list = listRef.current
    const overlay = overlayRef.current
    if (!list || !overlay || !value) return
    const place = () => {
      const tab = tabRefs.current.get(value)
      if (!tab) return
      const left = tab.offsetLeft
      const right = list.offsetWidth - left - tab.offsetWidth
      overlay.style.clipPath = `inset(0 ${right}px 0 ${left}px round 999px)`
    }
    place()
    const observer = new ResizeObserver(place)
    observer.observe(list)
    return () => observer.disconnect()
  }, [value, tabs])

  const select = (id: string, fromKeyboard: boolean) => {
    setInstant(fromKeyboard)
    if (valueProp === undefined) setInner(id)
    onValueChange?.(id)
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const index = tabs.findIndex((tab) => tab.id === value)
    let next = -1
    if (event.key === 'ArrowRight') next = (index + 1) % tabs.length
    else if (event.key === 'ArrowLeft') next = (index - 1 + tabs.length) % tabs.length
    else if (event.key === 'Home') next = 0
    else if (event.key === 'End') next = tabs.length - 1
    if (next < 0) return
    event.preventDefault()
    const id = tabs[next].id
    select(id, true)
    tabRefs.current.get(id)?.focus()
  }

  const duration = instant || reduced ? 0 : MOVE_DURATION_MS

  return (
    <div data-slot="clip-path-tabs" className={cn('relative inline-flex', className)}>
      <div
        ref={listRef}
        role="tablist"
        aria-label={ariaLabel}
        onKeyDown={handleKeyDown}
        className="relative flex items-center gap-1"
      >
        {tabs.map((tab) => {
          const active = tab.id === value
          return (
            <button
              key={tab.id}
              ref={(node) => {
                if (node) tabRefs.current.set(tab.id, node)
                else tabRefs.current.delete(tab.id)
              }}
              type="button"
              role="tab"
              id={`clip-tab-${tab.id}`}
              aria-selected={active}
              tabIndex={active ? 0 : -1}
              onClick={() => select(tab.id, false)}
              className={cn(
                tabClass,
                'cursor-pointer text-foreground/85 outline-none transition-colors duration-150 hover:text-foreground',
                'focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background',
              )}
            >
              <TabContent tab={tab} />
            </button>
          )
        })}
      </div>

      {/* the blue copy: same row, white labels, clipped to the active tab */}
      <div
        ref={overlayRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 flex items-center gap-1 text-white"
        style={{
          backgroundColor: ACTIVE_BLUE,
          transition: `clip-path ${duration}ms ${EASE_OUT}`,
        }}
      >
        {tabs.map((tab) => (
          <span key={tab.id} className={tabClass}>
            <TabContent tab={tab} />
          </span>
        ))}
      </div>
    </div>
  )
}
