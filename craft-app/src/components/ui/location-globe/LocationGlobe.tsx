import { useReducedMotion } from 'motion/react'
import { useRef, useState, type CSSProperties } from 'react'

import { cn } from '@/lib/utils'

import { GlobePin, LocationCard, LocationStepper, ZoomControls } from './location-globe-parts'
import { DEFAULT_PIN_COLOR, DEFAULT_ZOOM_INDEX, ZOOM_LEVELS } from './location-globe.constants'
import type { LocationGlobeProps } from './location-globe.types'
import { useGlobeScene } from './use-globe-scene'

/**
 * A dark three.js globe with glowing pins. Click a pin, use the ← → pill or the arrow keys to
 * fly the globe to a place and open its card; close the card (or press Escape) to zoom back out.
 * Drag the globe to turn it.
 */
export function LocationGlobe({
  locations,
  defaultIndex = null,
  autoRotate = true,
  pinColor = DEFAULT_PIN_COLOR,
  onSelect,
  onVisit,
  className,
}: LocationGlobeProps) {
  const reduced = useReducedMotion() ?? false
  const clamp = (index: number) => ((index % locations.length) + locations.length) % locations.length
  const [selected, setSelected] = useState<number | null>(() =>
    defaultIndex === null || locations.length === 0 ? null : clamp(defaultIndex),
  )
  const [lastIndex, setLastIndex] = useState(selected ?? 0)
  const [zoomIndex, setZoomIndex] = useState<number>(DEFAULT_ZOOM_INDEX)

  const hostRef = useRef<HTMLDivElement>(null)
  const pinRefs = useRef<(HTMLElement | null)[]>([])

  useGlobeScene(hostRef, pinRefs, {
    locations,
    selected,
    zoom: ZOOM_LEVELS[zoomIndex],
    autoRotate,
    reduced,
  })

  const select = (index: number | null) => {
    const next = index === null ? null : clamp(index)
    setSelected(next)
    if (next !== null) setLastIndex(next)
    onSelect?.(next === null ? null : locations[next], next)
  }

  const step = (by: number) => select((selected ?? lastIndex - (by > 0 ? 1 : -1)) + by)
  const location = selected === null ? null : locations[selected]

  return (
    <section
      data-slot="location-globe"
      aria-label="Locations globe"
      aria-roledescription="globe"
      onKeyDown={(event) => {
        if (event.key === 'ArrowRight') step(1)
        else if (event.key === 'ArrowLeft') step(-1)
        else if (event.key === 'Escape' && selected !== null) select(null)
        else return
        event.preventDefault()
      }}
      className={cn(
        '@container relative isolate aspect-[16/10] w-full overflow-hidden rounded-2xl bg-black font-sans text-white select-none',
        className,
      )}
      style={{ '--card-w': 'min(36cqw, 19rem)' } as CSSProperties}
    >
      <div ref={hostRef} className="absolute inset-0" />

      <div className="pointer-events-none absolute inset-0 *:pointer-events-auto">
        {locations.map((item, index) => (
          <GlobePin
            key={item.id}
            ref={(element) => {
              pinRefs.current[index] = element
            }}
            location={item}
            active={selected === index}
            color={pinColor}
            onSelect={() => select(index)}
          />
        ))}
      </div>

      <ZoomControls
        canZoomIn={zoomIndex < ZOOM_LEVELS.length - 1}
        canZoomOut={zoomIndex > 0}
        onZoomIn={() => setZoomIndex((value) => Math.min(ZOOM_LEVELS.length - 1, value + 1))}
        onZoomOut={() => setZoomIndex((value) => Math.max(0, value - 1))}
      />

      {locations.length > 1 ? (
        <LocationStepper
          index={selected ?? lastIndex}
          count={locations.length}
          open={selected !== null}
          onPrev={() => step(-1)}
          onNext={() => step(1)}
        />
      ) : null}

      <LocationCard
        location={location}
        reduced={reduced}
        onClose={() => select(null)}
        onVisit={() => {
          if (location && selected !== null) onVisit?.(location, selected)
        }}
      />
    </section>
  )
}
