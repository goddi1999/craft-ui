import { useMemo, useRef, useState, useLayoutEffect } from 'react'
import { useReducedMotion } from 'motion/react'

import { cn } from '@/lib/utils'

import { PERSPECTIVE } from './sphere-gallery.constants'
import type { SphereGalleryProps } from './sphere-gallery.types'
import { layoutSphere } from './sphere-gallery.utils'
import { useSphereRotation } from './use-sphere-rotation'

/**
 * A sphere of image tiles, after the visionOS photo globe. Drag to turn it (the surface stays
 * under your finger and a flick glides out), or use the arrow keys; it spins slowly when left
 * alone. Tiles light up as they turn towards you, the front one is named underneath, and a press
 * turns a tile to the front and opens it.
 */
export function SphereGallery({
  items,
  radius = 460,
  rows = 5,
  tileWidth = 156,
  tileHeight = 104,
  gap = 12,
  autoRotate = 6,
  onItemOpen,
  showCaption = true,
  label = 'Gallery',
  className,
  style,
  ...props
}: SphereGalleryProps) {
  const reduced = useReducedMotion() ?? false
  const stage = useRef<HTMLDivElement>(null)
  const sphere = useRef<HTMLDivElement>(null)
  const tileRefs = useRef<(HTMLButtonElement | null)[]>([])
  const [scale, setScale] = useState(1)
  const [focused, setFocused] = useState(false)

  const tiles = useMemo(
    () => layoutSphere({ items, radius, rows, tileWidth, tileHeight, gap }),
    [items, radius, rows, tileWidth, tileHeight, gap],
  )

  // the sphere is fitted to the container's width, never grown past its own size
  useLayoutEffect(() => {
    const el = stage.current
    if (!el) return
    const observer = new ResizeObserver(([entry]) => {
      const width = entry?.contentRect.width ?? 0
      setScale(Math.min(1, width / (radius * 2.25)))
    })
    observer.observe(el)
    return () => observer.disconnect()
  }, [radius])

  const { front, touched, handlers, handleTilePress } = useSphereRotation({
    tiles,
    radius,
    scale,
    autoRotate,
    reduced,
    stage,
    sphere,
    tileRefs,
    onOpen: (index) => {
      const tile = tiles[index]
      if (tile) onItemOpen?.(tile.item)
    },
  })

  const current = tiles[front]?.item
  const height = radius * 2 * scale

  return (
    <div
      {...props}
      data-slot="sphere-gallery"
      className={cn('relative flex flex-col items-center select-none', className)}
      style={style}
    >
      <div
        ref={stage}
        role="group"
        aria-roledescription="sphere gallery"
        aria-label={`${label}. Arrow keys turn the sphere, Enter opens the front image.`}
        tabIndex={0}
        {...handlers}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        className="relative w-full cursor-grab touch-none rounded-3xl outline-none focus-visible:ring-2 focus-visible:ring-ring active:cursor-grabbing"
        style={{ height: height + 40 }}
      >
        {/* a soft glow behind the globe, so it reads as lit from within */}
        <div
          aria-hidden
          className="pointer-events-none absolute top-1/2 left-1/2 -translate-1/2 rounded-full opacity-60 blur-3xl"
          style={{
            width: radius * 1.6 * scale,
            height: radius * 1.6 * scale,
            background: 'radial-gradient(circle, rgb(120 140 255 / 0.35), transparent 65%)',
          }}
        />
        <div
          className="absolute top-1/2 left-1/2"
          style={{
            perspective: radius * PERSPECTIVE,
            transform: `translate(-50%, -50%) scale(${scale})`,
          }}
        >
          <div ref={sphere} className="relative transform-3d">
            {tiles.map((tile, index) => (
              <button
                key={tile.key}
                ref={(el) => {
                  tileRefs.current[index] = el
                }}
                type="button"
                tabIndex={-1}
                aria-label={tile.item.title}
                onClick={() => handleTilePress(index)}
                data-front={index === front || undefined}
                className="group absolute top-0 left-0 overflow-hidden rounded-2xl bg-neutral-900 shadow-[0_12px_32px_-12px_rgb(0_0_0/0.8)] ring-1 ring-white/10 outline-none backface-hidden data-front:ring-2 data-front:ring-white/70"
                style={{
                  width: tileWidth,
                  height: tileHeight,
                  marginLeft: -tileWidth / 2,
                  marginTop: -tileHeight / 2,
                  transform: `rotateY(${tile.lon}deg) rotateX(${tile.lat}deg) translateZ(${radius}px)`,
                }}
              >
                <img
                  src={tile.item.src}
                  alt=""
                  decoding="async"
                  draggable={false}
                  className="size-full object-cover transition-[scale] duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] group-data-front:scale-105 motion-reduce:transition-none"
                />
              </button>
            ))}
          </div>
        </div>

        <p
          aria-hidden
          className={cn(
            'pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full bg-white/10 px-3 py-1 text-xs whitespace-nowrap text-white/80 backdrop-blur-md transition-opacity duration-300',
            touched && 'opacity-0',
          )}
        >
          Drag to turn · press a photo to open
        </p>
      </div>

      {showCaption ? (
        // announced only while the sphere has focus, not on every tile the idle spin passes
        <div
          aria-live={focused ? 'polite' : 'off'}
          className="mt-4 flex min-h-11 flex-col items-center text-center"
        >
          {current ? (
            <div
              key={tiles[front]?.key}
              className="flex flex-col items-center transition-[opacity,translate] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] starting:translate-y-1 starting:opacity-0"
            >
              <span className="text-sm font-semibold text-foreground">{current.title}</span>
              {current.subtitle ? (
                <span className="text-xs text-muted-foreground">{current.subtitle}</span>
              ) : null}
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  )
}
