import type { Map as MapLibreMap } from 'maplibre-gl'
import { Maximize2, Minimize2 } from 'lucide-react'
import { useEffect, useState, type ComponentProps, type RefObject } from 'react'

import { cn } from '@/lib/utils'

import { CREDITS, GLASS, PRESS } from './agent-map.constants'

type MapFrameProps = ComponentProps<'section'> & {
  canvas: RefObject<HTMLDivElement | null>
  map: MapLibreMap | null
}

/**
 * The rounded window that a map and its controls live in, with a key that opens it across the page.
 * Not the browser's fullscreen: that hides open menus, and iPhones do not have it. The strip above it
 * is for an app's own top bar.
 */
export function MapFrame({
  canvas,
  map,
  className,
  children,
  ...props
}: MapFrameProps) {
  const [full, setFull] = useState(false)

  useEffect(() => {
    if (!full) return
    const handleKeyDown = (event: KeyboardEvent) => {
      // an open menu takes Escape first
      if (event.key === 'Escape' && !event.defaultPrevented) setFull(false)
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [full])

  return (
    <section
      {...props}
      data-slot="agent-map"
      data-ready={map ? true : undefined}
      className={cn(
        'relative isolate h-80 w-full overflow-hidden rounded-3xl border bg-[#e2f0c4] dark:bg-[#1c2722]',
        className,
        // the shadow has no blur: it covers the page behind
        full && 'fixed inset-x-2 top-18 bottom-2 z-50 h-auto w-auto shadow-[0_0_0_100vmax_var(--background)]',
      )}
    >
      <div ref={canvas} className="absolute! inset-0" />
      {children}
      <p className="absolute bottom-1.5 left-4 z-10 flex gap-2 text-[10px] text-neutral-900/60 dark:text-white/50">
        {CREDITS.map(({ name, href }) => (
          <a key={name} href={href} target="_blank" rel="noreferrer" className="hover:underline">
            {name}
          </a>
        ))}
      </p>
      <button
        type="button"
        aria-label={full ? 'Make the map smaller' : 'Open the map across the page'}
        className={cn(
          'absolute top-3 right-3 z-10 grid size-9 place-items-center rounded-full',
          GLASS,
          PRESS,
        )}
        onClick={() => setFull(!full)}
      >
        {full ? <Minimize2 className="size-4" /> : <Maximize2 className="size-4" />}
      </button>
    </section>
  )
}
