import { useRef, useState, type CSSProperties, type KeyboardEvent } from 'react'

import { BUDDY_COLORS } from '@/components/ui/mushroom-buddy'
import { cn } from '@/lib/utils'

import { FIELD_COUNT, FIELD_ICONS } from './drop-tab-bar.constants'
import type { DropTabBarProps } from './drop-tab-bar.types'
import { useDrop } from './use-drop'

const DROP =
  'pointer-events-none absolute top-0 left-0 z-20 -mt-[0.4375rem] -ml-[0.3125rem] h-3.5 w-2.5 rounded-[50%_50%_50%_50%/72%_72%_28%_28%] opacity-0'

/** Rows of pale icons. */
function IconField({ ref }: { ref: React.Ref<HTMLDivElement> }) {
  return (
    <div
      ref={ref}
      aria-hidden
      className="absolute inset-0 grid grid-cols-[repeat(auto-fill,2.25rem)] content-start justify-center overflow-hidden text-foreground"
    >
      {Array.from({ length: FIELD_COUNT }, (_, index) => {
        const Icon = FIELD_ICONS[index % FIELD_ICONS.length]
        return (
          <span key={index} className="grid size-9 place-items-center opacity-[0.16]">
            <Icon className="size-4" strokeWidth={1.8} />
          </span>
        )
      })}
    </div>
  )
}

/**
 * A tab bar where the colour arrives as a drop. It falls into the chosen icon, which fills and
 * gives way under it, and a ring of the same colour runs through the field of icons behind.
 * The colour of the tab before is thrown out again.
 */
export function DropTabBar({
  items,
  value: valueProp,
  defaultValue,
  onValueChange,
  field = true,
  'aria-label': ariaLabel = 'Sections',
  className,
  ...props
}: DropTabBarProps) {
  const [inner, setInner] = useState(defaultValue ?? items[0]?.id)
  const value = valueProp ?? inner

  const root = useRef<HTMLDivElement>(null)
  const fieldRef = useRef<HTMLDivElement>(null)
  const falling = useRef<HTMLSpanElement>(null)
  const leaving = useRef<HTMLSpanElement>(null)
  const icons = useRef(new Map<string, HTMLElement>())
  const tabs = useRef(new Map<string, HTMLButtonElement>())
  const landed = useDrop(items, value, { root, field: fieldRef, falling, leaving, icons })

  const select = (id: string) => {
    if (valueProp === undefined) setInner(id)
    onValueChange?.(id)
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const index = items.findIndex((item) => item.id === value)
    const last = items.length - 1
    const next = { ArrowRight: index + 1, ArrowLeft: index - 1, Home: 0, End: last }[event.key]
    if (next === undefined) return
    event.preventDefault()
    const item = items[(next + items.length) % items.length]
    select(item.id)
    tabs.current.get(item.id)?.focus()
  }

  return (
    <div
      ref={root}
      data-slot="drop-tab-bar"
      className={cn(
        'relative isolate grid min-h-80 w-full place-items-center overflow-hidden rounded-3xl bg-muted',
        className,
      )}
      {...props}
    >
      {field ? <IconField ref={fieldRef} /> : null}

      <div
        role="tablist"
        aria-label={ariaLabel}
        onKeyDown={handleKeyDown}
        className="relative z-10 flex items-center gap-1 rounded-full border bg-background p-1.5 shadow-sm"
      >
        {items.map((item) => {
          const Icon = item.icon
          const active = item.id === value
          const filled = item.id === landed
          return (
            <button
              key={item.id}
              ref={(node) => {
                if (node) tabs.current.set(item.id, node)
                else tabs.current.delete(item.id)
              }}
              type="button"
              role="tab"
              aria-selected={active}
              aria-label={item.label}
              tabIndex={active ? 0 : -1}
              onClick={() => select(item.id)}
              style={{ '--drop': BUDDY_COLORS[item.color] } as CSSProperties}
              className={cn(
                'relative grid size-11 place-items-center rounded-full text-foreground/80 outline-none',
                'transition-[transform,color] duration-150 ease-out active:scale-[0.97]',
                'focus-visible:ring-2 focus-visible:ring-ring',
                '[@media(hover:hover)_and_(pointer:fine)]:hover:text-foreground',
                filled &&
                  'text-(color:--drop) [@media(hover:hover)_and_(pointer:fine)]:hover:text-(color:--drop)',
              )}
            >
              {/* the colour that soaked in around the icon, as dots */}
              <span
                aria-hidden
                className={cn(
                  'absolute -inset-2 rounded-full transition-[opacity,transform] duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none',
                  '[background:radial-gradient(circle,var(--drop)_1px,transparent_1.4px)_center/5px_5px]',
                  '[mask-image:radial-gradient(closest-side,black_25%,transparent)]',
                  filled ? 'scale-100 opacity-70' : 'scale-75 opacity-0',
                )}
              />
              <span
                ref={(node) => {
                  if (node) icons.current.set(item.id, node)
                  else icons.current.delete(item.id)
                }}
                className="relative grid origin-bottom place-items-center"
              >
                <Icon
                  aria-hidden
                  strokeWidth={1.9}
                  className={cn(
                    'size-[1.375rem] transition-[fill] duration-150',
                    filled ? 'fill-(--drop)/35' : 'fill-transparent',
                  )}
                />
              </span>
            </button>
          )
        })}
      </div>

      <span ref={leaving} aria-hidden className={DROP} />
      <span ref={falling} aria-hidden className={DROP} />
    </div>
  )
}
