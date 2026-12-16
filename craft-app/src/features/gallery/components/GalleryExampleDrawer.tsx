import { ChevronDown, ChevronUp, Maximize2, X } from 'lucide-react'
import type { KeyboardEvent } from 'react'
import { Link } from 'react-router-dom'

import { Button } from '@/components/ui/button'
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerTitle,
} from '@/components/ui/drawer'

import { drawerButtonId, examplePath } from '../gallery.constants'
import type { useExampleDrawer } from '../hooks/useExampleDrawer'

import { GalleryCopyMenu } from './GalleryCopyMenu'
import { GalleryExampleFrame } from './GalleryExampleFrame'

const ICON_BUTTON = 'shrink-0 rounded-full transition-transform duration-150 active:scale-[0.97]'

type GalleryExampleDrawerProps = {
  drawer: ReturnType<typeof useExampleDrawer>
}

/** A side drawer with the live demo; the chevrons or arrow keys step through the gallery. */
export function GalleryExampleDrawer({ drawer }: GalleryExampleDrawerProps) {
  const { example, isOpen, setIsOpen, step, position, total } = drawer
  if (!example) return null

  const handleKeyDown = (event: KeyboardEvent) => {
    // The copy menu uses the same keys and marks them as handled.
    if (event.defaultPrevented) return
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return
    event.preventDefault()
    step(event.key === 'ArrowDown' ? 1 : -1)
  }

  /** Back to the card of the last example shown, which may not be the one that opened the drawer. */
  const handleCloseAutoFocus = (event: Event) => {
    event.preventDefault()
    document.getElementById(drawerButtonId(example.slug))?.focus()
  }

  return (
    <Drawer direction="right" autoFocus open={isOpen} onOpenChange={setIsOpen}>
      <DrawerContent
        onKeyDown={handleKeyDown}
        onCloseAutoFocus={handleCloseAutoFocus}
        className="overflow-hidden outline-none data-[vaul-drawer-direction=right]:w-full data-[vaul-drawer-direction=right]:sm:max-w-3xl motion-reduce:[animation-duration:1ms]! sm:rounded-l-4xl"
      >
        <header className="flex items-center gap-1 border-b px-4 py-3">
          <Button
            variant="ghost"
            size="icon-sm"
            title="Previous (↑)"
            aria-label="Previous component"
            aria-keyshortcuts="ArrowUp"
            onClick={() => step(-1)}
            className={ICON_BUTTON}
          >
            <ChevronUp aria-hidden="true" />
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            title="Next (↓)"
            aria-label="Next component"
            aria-keyshortcuts="ArrowDown"
            onClick={() => step(1)}
            className={ICON_BUTTON}
          >
            <ChevronDown aria-hidden="true" />
          </Button>

          <div className="flex min-w-0 flex-1 items-baseline gap-2 px-2" aria-live="polite">
            <DrawerTitle className="truncate font-medium">{example.title}</DrawerTitle>
            <span className="shrink-0 text-xs text-muted-foreground tabular-nums">
              {position} of {total}
            </span>
          </div>
          <DrawerDescription className="sr-only">{example.description}</DrawerDescription>

          <GalleryCopyMenu key={example.slug} example={example} />
          <Button asChild variant="ghost" size="icon-sm" className={ICON_BUTTON}>
            <Link to={examplePath(example.slug)} title="Open full page" aria-label="Open full page">
              <Maximize2 aria-hidden="true" />
            </Link>
          </Button>
          <DrawerClose asChild>
            <Button variant="ghost" size="icon-sm" aria-label="Close" className={ICON_BUTTON}>
              <X aria-hidden="true" />
            </Button>
          </DrawerClose>
        </header>

        <GalleryExampleFrame key={example.slug} example={example} />
      </DrawerContent>
    </Drawer>
  )
}
