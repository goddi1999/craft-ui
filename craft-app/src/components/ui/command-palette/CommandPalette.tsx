import { Search } from 'lucide-react'
import { useInView } from 'motion/react'
import { useEffect, useEffectEvent, useId, useRef } from 'react'

import { cn } from '@/lib/utils'

import './command-palette.css'
import { SEARCH_ID } from './command-palette.constants'
import { CommandPaletteContext } from './command-palette.context'
import type { CommandPaletteItem, CommandPaletteProps } from './command-palette.types'
import { CommandPaletteBar } from './CommandPaletteBar'
import { CommandSearchField } from './CommandSearchField'
import { CommandSearchResults } from './CommandSearchResults'
import { useBarArrival } from './use-bar-arrival'
import { useCommandSearch } from './use-command-search'
import { useKeyboardInset } from './use-keyboard-inset'
import { usePalettePanel } from './use-palette-panel'

/**
 * A command bar at the bottom of the screen. It arrives as one drop that splits into a pill and a
 * round button. Every panel leaves its button as a drop, opens above the bar and goes back in.
 * For the search the bar itself becomes the input, and the panel holds only the results.
 */
export function CommandPalette({
  items,
  search,
  activeId,
  onSelect,
  playsIntro = true,
  closeLabel = 'Close',
  hideLabel = 'Hide command bar',
  showLabel = 'Show command bar',
  className,
  ...props
}: CommandPaletteProps) {
  const panelId = useId()
  const rootRef = useRef<HTMLDivElement>(null)
  const rowRef = useRef<HTMLDivElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const fieldRef = useRef<HTMLInputElement>(null)
  const handleRef = useRef<HTMLButtonElement>(null)
  const isOnScreen = useInView(rootRef, { once: true })
  const { isShown, setShown, handleProps } = useBarArrival({
    rowRef,
    handleRef,
    isOnScreen,
    playsIntro,
  })
  const { openId, viewId, isInstant, isSwitching, open, close, handleTransitionEnd } =
    usePalettePanel(rootRef, panelRef, fieldRef)
  const isOpen = openId !== null
  useKeyboardInset(rootRef, isOpen)

  const commandSearch = useCommandSearch(search, close)
  const searchItem: CommandPaletteItem = {
    id: SEARCH_ID,
    label: search.label,
    shortcut: search.shortcut,
    icon: Search,
    panel: (
      <CommandSearchResults
        search={commandSearch}
        emptyTitle={search.emptyTitle}
        emptyDescription={search.emptyDescription}
        onFocusField={() => fieldRef.current?.focus()}
      />
    ),
  }
  const commands: readonly CommandPaletteItem[] = [...items, searchItem]
  const view = commands.find((item) => item.id === viewId)

  const runCommand = (item: CommandPaletteItem, isKeyboard: boolean) => {
    if (!item.panel) {
      close()
      onSelect?.(item.id)
      return
    }
    if (item.id === openId) {
      close()
      return
    }
    if (!isShown) setShown(true)
    if (item.id === SEARCH_ID) commandSearch.type('')
    open(item.id, isKeyboard)
  }

  const handleShortcut = useEffectEvent((event: KeyboardEvent) => {
    if (!(event.metaKey || event.ctrlKey) || event.altKey || event.shiftKey || event.repeat) return
    const item = commands.find(({ shortcut }) => shortcut === event.key.toLowerCase())
    if (!item) return
    event.preventDefault()
    runCommand(item, true)
  })

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => handleShortcut(event)
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  return (
    <div
      ref={rootRef}
      data-slot="command-palette"
      data-shown={isShown}
      className={cn(
        'command-palette pointer-events-none absolute inset-x-0 z-50 flex flex-col items-center px-2',
        className,
      )}
      {...props}
    >
      <div data-slot="command-palette-shadow" data-state={isOpen ? 'open' : 'closed'}>
        <div
          ref={panelRef}
          id={panelId}
          role={viewId === SEARCH_ID ? undefined : 'dialog'}
          aria-label={viewId === SEARCH_ID ? undefined : view?.label}
          tabIndex={-1}
          inert={!isOpen}
          data-slot="command-palette-panel"
          data-state={isOpen ? 'open' : 'closed'}
          data-idle={viewId === null || undefined}
          data-instant={isInstant || undefined}
          data-switching={isSwitching || undefined}
          onTransitionEnd={handleTransitionEnd}
          className="scrollbar-none text-popover-foreground outline-none"
        >
          {view ? (
            <CommandPaletteContext value={{ close }}>
              <div key={view.id} data-slot="command-palette-view">
                {view.panel}
              </div>
            </CommandPaletteContext>
          ) : null}
        </div>
      </div>

      <button
        ref={handleRef}
        type="button"
        inert={isOpen}
        aria-label={isShown ? hideLabel : showLabel}
        aria-expanded={isShown}
        data-slot="command-palette-handle"
        data-hidden={isOpen || undefined}
        className="group/handle pointer-events-auto relative z-0 grid h-10 w-28 touch-none place-items-center rounded-full outline-none select-none"
        {...handleProps}
      >
        <span className="h-1.5 w-12 rounded-full bg-muted-foreground/50 group-focus-visible/handle:ring-2 group-focus-visible/handle:ring-ring" />
      </button>

      <CommandPaletteBar
        rowRef={rowRef}
        items={items}
        searchItem={searchItem}
        field={
          <CommandSearchField
            inputRef={fieldRef}
            search={commandSearch}
            isOpen={openId === SEARCH_ID}
          />
        }
        isInstant={isInstant}
        activeId={activeId}
        openId={openId}
        isBusy={viewId !== null}
        isShown={isShown}
        closeLabel={closeLabel}
        panelId={panelId}
        onPress={runCommand}
        onClose={close}
      />
    </div>
  )
}
