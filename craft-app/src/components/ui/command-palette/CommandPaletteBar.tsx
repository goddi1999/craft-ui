import { X } from 'lucide-react'
import { useLayoutEffect, useRef, useState } from 'react'
import type { MouseEvent, ReactNode, RefObject } from 'react'

import { Kbd } from '@/components/ui/kbd'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { cn } from '@/lib/utils'

import type { CommandPaletteItem } from './command-palette.types'

const RING = 'outline-none focus-visible:ring-2 focus-visible:ring-ring'
const TOOLTIP_DELAY = 350

const isApple = () => /Mac|iPhone|iPad/.test(navigator.userAgent)

function ItemTooltip({
  item,
  isDisabled,
  children,
}: {
  item: CommandPaletteItem
  isDisabled: boolean
  children: ReactNode
}) {
  const [isOpen, setIsOpen] = useState(false)
  return (
    <Tooltip
      delayDuration={TOOLTIP_DELAY}
      open={isOpen && !isDisabled} // closing gives the focus back to the button, which must not bring its tooltip up
      onOpenChange={(next) => setIsOpen(next && !isDisabled)}
    >
      <TooltipTrigger asChild>{children}</TooltipTrigger>
      {isDisabled ? null : (
        <TooltipContent side="top" sideOffset={12} className="flex items-center gap-2">
          {item.label}
          {item.shortcut ? (
            <Kbd className="bg-background/20 text-background">
              {isApple() ? '⌘' : 'Ctrl '}
              {item.shortcut.toUpperCase()}
            </Kbd>
          ) : null}
        </TooltipContent>
      )}
    </Tooltip>
  )
}

/** The highlight behind the chosen item. A CSS transition, so it can turn round halfway. */
function Highlight({ targetId }: { targetId: string | undefined }) {
  const ref = useRef<HTMLSpanElement>(null)

  useLayoutEffect(() => {
    const highlight = ref.current
    const item = targetId
      ? highlight?.parentElement?.querySelector<HTMLElement>(
          `[data-command-item="${CSS.escape(targetId)}"]`,
        )
      : null
    if (!highlight) return
    if (!item) {
      highlight.dataset.visible = 'false'
      return
    }
    // coming out of nothing it stands there at once; only a visible one slides
    const isAppearing = highlight.dataset.visible !== 'true'
    if (isAppearing) highlight.style.transition = 'none'
    highlight.style.transform = `translateX(${item.offsetLeft}px)`
    if (isAppearing) {
      highlight.getBoundingClientRect()
      highlight.style.transition = ''
    }
    highlight.dataset.visible = 'true'
  }, [targetId])

  return (
    <span
      ref={ref}
      aria-hidden
      data-slot="command-palette-highlight"
      className="absolute top-0 left-0 size-(--item-size)"
    >
      <span data-part="content" className="block size-full rounded-full bg-(--command-highlight)" />
    </span>
  )
}

export type CommandPaletteBarProps = {
  rowRef: RefObject<HTMLDivElement | null>
  items: readonly CommandPaletteItem[]
  searchItem: CommandPaletteItem
  /** The input that takes the place of the items. */
  field: ReactNode
  isInstant: boolean
  activeId?: string
  openId: string | null
  /** A panel is open or still on its way back. */
  isBusy: boolean
  isShown: boolean
  closeLabel: string
  panelId: string
  onPress: (item: CommandPaletteItem, isKeyboard: boolean) => void
  onClose: () => void
}

/** The pill with its items and the round button beside it. */
export function CommandPaletteBar({
  rowRef,
  items,
  searchItem,
  field,
  isInstant,
  activeId,
  openId,
  isBusy,
  isShown,
  closeLabel,
  panelId,
  onPress,
  onClose,
}: CommandPaletteBarProps) {
  const [pressedId, setPressedId] = useState<string | null>(null)
  const isOpen = openId !== null
  const isSearching = openId === searchItem.id
  // the finger comes first: the highlight leaves on the press, not on the release
  const highlightedId = pressedId ?? (isSearching ? undefined : (openId ?? activeId))
  const SearchIcon = searchItem.icon
  const pillRef = useRef<HTMLDivElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)

  // the pill needs its width in px: from there it can grow into the input and come back
  useLayoutEffect(() => {
    const pill = pillRef.current
    const track = trackRef.current
    if (!pill || !track) return
    const measure = () => pill.style.setProperty('--items-width', `${track.offsetWidth}px`)
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(track)
    return () => observer.disconnect()
  }, [])

  const handleClick = (event: MouseEvent, item: CommandPaletteItem) => {
    setPressedId(null)
    onPress(item, event.detail === 0)
  }

  return (
    <div
      ref={rowRef}
      inert={!isShown}
      data-slot="command-palette-row"
      data-searching={isSearching || undefined}
      data-instant={isInstant || undefined}
      className="relative z-2 flex w-full items-center justify-center gap-(--bar-gap)"
    >
      <div
        ref={pillRef}
        data-part="pill"
        data-slot="command-palette-pill"
        className="pointer-events-auto relative isolate flex h-(--bar-size) items-center justify-center px-1.5"
      >
        <span aria-hidden data-part="pill-bubble" data-slot="command-palette-bubble" />
        <div
          role="toolbar"
          aria-label="Commands"
          inert={isSearching}
          data-slot="command-palette-items"
          className="scrollbar-none max-w-full overflow-x-auto overscroll-x-contain rounded-full"
        >
          <div ref={trackRef} className="relative flex w-max items-center gap-0.5 sm:gap-2">
            <Highlight targetId={highlightedId} />
            {items.map((item) => {
              const Icon = item.icon
              const isHighlighted = item.id === highlightedId
              return (
                <div key={item.id} className="contents">
                  {item.startsGroup ? (
                    <span aria-hidden data-part="content" className="h-7 w-px bg-border" />
                  ) : null}
                  <ItemTooltip item={item} isDisabled={isBusy}>
                    <button
                      type="button"
                      data-command-item={item.id}
                      data-slot="command-palette-item"
                      aria-label={item.label}
                      aria-current={item.id === activeId ? 'page' : undefined}
                      aria-expanded={item.panel ? item.id === openId : undefined}
                      aria-controls={item.id === openId ? panelId : undefined}
                      onPointerDown={(event) => {
                        if (event.button === 0) setPressedId(item.id)
                      }}
                      onPointerLeave={() => setPressedId(null)}
                      onPointerCancel={() => setPressedId(null)}
                      onClick={(event) => handleClick(event, item)}
                      className={cn(
                        'relative grid size-(--item-size) shrink-0 place-items-center rounded-full',
                        isHighlighted ? 'text-(--command-accent)' : 'text-muted-foreground',
                        RING,
                      )}
                    >
                      <span data-part="content" className="grid place-items-center">
                        <Icon className="size-5 sm:size-5.5" />
                      </span>
                    </button>
                  </ItemTooltip>
                </div>
              )
            })}
          </div>
        </div>
        {field}
      </div>

      <div
        data-part="button"
        className="pointer-events-auto relative isolate size-(--bar-size) shrink-0"
      >
        <span aria-hidden data-part="button-bubble" data-slot="command-palette-bubble" />
        <ItemTooltip item={searchItem} isDisabled={isBusy}>
          <button
            type="button"
            data-command-item={searchItem.id}
            data-slot="command-palette-action"
            data-open={isOpen}
            aria-label={isOpen ? closeLabel : searchItem.label}
            aria-expanded={isOpen}
            aria-controls={isOpen ? panelId : undefined}
            onClick={(event) => (isOpen ? onClose() : handleClick(event, searchItem))}
            className={cn(
              'grid size-full place-items-center rounded-full text-foreground *:col-start-1 *:row-start-1',
              RING,
            )}
          >
            <span data-part="content" className="grid *:col-start-1 *:row-start-1">
              <SearchIcon className="size-5 sm:size-5.5" />
              <X className="size-5 sm:size-5.5" />
            </span>
          </button>
        </ItemTooltip>
      </div>
    </div>
  )
}
