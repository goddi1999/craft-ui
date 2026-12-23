import { useReducedMotion } from 'motion/react'
import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react'

import { cn } from '@/lib/utils'

import { MOVE_DURATION_MS, TAB_METRICS } from './clip-path-tabs.constants'
import type { ClipPathTab, ClipPathTabsProps, TabBox } from './clip-path-tabs.types'
import { layoutTabs } from './clip-path-tabs.utils'

const tabClass =
  'flex h-9 shrink-0 items-center overflow-hidden rounded-full font-medium whitespace-nowrap transition-[width,padding,margin,opacity,color]'
const labelClass = 'shrink-0 transition-[opacity,filter]'
const TIMED = 'duration-(--clip-tabs-time) ease-(--clip-tabs-ease)'

type TabContentProps = {
  tab: ClipPathTab
  open: boolean
  iconSize: number
  labelRef?: (node: HTMLSpanElement | null) => void
}

function TabContent({ tab, open, iconSize, labelRef }: TabContentProps) {
  const Icon = tab.icon
  return (
    <>
      {Icon ? (
        <Icon
          aria-hidden="true"
          strokeWidth={1.8}
          className="shrink-0"
          style={{ width: iconSize, height: iconSize }}
        />
      ) : null}
      <span
        ref={labelRef}
        data-tab={tab.id}
        className={cn(labelClass, TIMED, !open && 'opacity-0 blur-[3px]')}
      >
        {tab.label}
      </span>
    </>
  )
}

/** Until the labels are measured the row lays itself out; after that every size is set. */
function boxStyle(box: TabBox | undefined, gap: number): CSSProperties {
  if (!box) return { gap }
  return { gap, width: box.width, paddingInline: box.padding, marginLeft: box.margin }
}

/**
 * Tabs whose pill slides from tab to tab. The pill is a coloured copy of the row clipped to one
 * tab with `clip-path: inset(… round …)`, so labels change colour exactly where it covers them.
 */
export function ClipPathTabs({
  tabs,
  value: valueProp,
  defaultValue,
  onValueChange,
  labels = 'always',
  collapsed = false,
  followPointer = false,
  density = 'default',
  'aria-label': ariaLabel = 'Sections',
  className,
}: ClipPathTabsProps) {
  const reduced = useReducedMotion() ?? false
  const [inner, setInner] = useState(defaultValue ?? tabs[0]?.id)
  const value = valueProp ?? inner
  // keyboard moves are instant: arrow keys get pressed in quick runs and should not lag
  const [instant, setInstant] = useState(false)
  const [hovered, setHovered] = useState<string | null>(null)
  const [labelWidths, setLabelWidths] = useState<ReadonlyMap<string, number> | null>(null)

  const labelRefs = useRef(new Map<string, HTMLSpanElement>())
  const tabRefs = useRef(new Map<string, HTMLButtonElement>())

  // the label widths decide every other width, so they are the one thing that is measured
  useEffect(() => {
    const observer = new ResizeObserver((entries) => {
      setLabelWidths((before) => {
        const next = new Map(before)
        for (const entry of entries) {
          const id = (entry.target as HTMLElement).dataset.tab
          if (id) next.set(id, entry.borderBoxSize[0].inlineSize)
        }
        return next
      })
    })
    labelRefs.current.forEach((node) => observer.observe(node))
    return () => observer.disconnect()
  }, [tabs])

  const metrics = TAB_METRICS[density]
  const current = (followPointer ? hovered : null) ?? value
  const measured = labelWidths !== null && tabs.every((tab) => labelWidths.has(tab.id))
  const layout = measured
    ? layoutTabs({ tabs, current, labels, collapsed, density, labelWidths })
    : null
  const pill = layout?.boxes[tabs.findIndex((tab) => tab.id === current)]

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

  const still = instant || reduced || !measured
  const timing = {
    '--clip-tabs-time': still ? '0ms' : `var(--clip-tabs-duration, ${MOVE_DURATION_MS}ms)`,
  } as CSSProperties

  return (
    <div
      data-slot="clip-path-tabs"
      className={cn(
        'relative inline-flex [--clip-tabs-ease:cubic-bezier(0.23,1,0.32,1)] [--clip-tabs-on-pill:white] [--clip-tabs-pill:#2b7de9]',
        '[--clip-tabs-text-hover:var(--foreground)] [--clip-tabs-text:color-mix(in_oklab,var(--foreground)_85%,transparent)]',
        !measured && 'invisible',
        className,
      )}
      style={timing}
    >
      <div
        role="tablist"
        aria-label={ariaLabel}
        onKeyDown={handleKeyDown}
        onPointerLeave={() => setHovered(null)}
        className="relative flex items-center"
      >
        {tabs.map((tab, index) => {
          const active = tab.id === value
          const box = layout?.boxes[index]
          const gone = box?.state === 'gone'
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
              aria-label={tab.label}
              tabIndex={active ? 0 : -1}
              inert={gone}
              onClick={() => select(tab.id, false)}
              onPointerEnter={(event) => {
                setInstant(false)
                if (event.pointerType === 'mouse') setHovered(tab.id)
              }}
              style={boxStyle(box, metrics.gap)}
              className={cn(
                tabClass,
                TIMED,
                metrics.text,
                !box && 'px-3.5 not-first:ml-1',
                gone && 'opacity-0',
                'cursor-pointer text-(color:--clip-tabs-text) outline-none hover:text-(color:--clip-tabs-text-hover)',
                'focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background',
              )}
            >
              <TabContent
                tab={tab}
                open={!box || box.state === 'open'}
                iconSize={metrics.icon}
                labelRef={(node) => {
                  if (node) labelRefs.current.set(tab.id, node)
                  else labelRefs.current.delete(tab.id)
                }}
              />
            </button>
          )
        })}
      </div>

      {/* the coloured copy: same row, other label colour, clipped to the tab under the pill */}
      <div
        aria-hidden="true"
        className={cn(
          'pointer-events-none absolute inset-0 flex items-center bg-(--clip-tabs-pill) text-(color:--clip-tabs-on-pill) transition-[clip-path]',
          TIMED,
        )}
        style={{
          clipPath:
            layout && pill
              ? `inset(0 ${layout.width - pill.left - pill.width}px 0 ${pill.left}px round 999px)`
              : undefined,
        }}
      >
        {tabs.map((tab, index) => {
          const box = layout?.boxes[index]
          return (
            <span
              key={tab.id}
              style={boxStyle(box, metrics.gap)}
              className={cn(tabClass, TIMED, metrics.text, !box && 'px-3.5 not-first:ml-1')}
            >
              <TabContent tab={tab} open={!box || box.state === 'open'} iconSize={metrics.icon} />
            </span>
          )
        })}
      </div>
    </div>
  )
}
