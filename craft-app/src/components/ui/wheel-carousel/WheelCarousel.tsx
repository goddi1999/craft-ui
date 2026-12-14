import './wheel-carousel.css'

import { useReducedMotion } from 'motion/react'
import { useEffect, useId, useImperativeHandle, useMemo, useRef } from 'react'

import { cn } from '@/lib/utils'

import {
  APEX_INSET,
  CROSSFADE,
  DEFAULT_ITEMS,
  DRAG_SPEED,
  EASE,
  EDGE_FADE_SIZE,
  PHOTO_ASPECT,
  PHOTO_RADIUS,
  PHOTO_WIDTH,
  PRELOAD_RANGE,
  RADIUS,
  SCROLL_SPEED,
  SPACING,
  VISIBLE_ITEMS,
} from './wheel-carousel.constants'
import { PhotoCard, WheelMarker } from './wheel-carousel-parts'
import type { WheelCarouselProps } from './wheel-carousel.types'
import { edgeMask, wrapIndex } from './wheel-carousel.utils'
import { useWheelPhysics } from './use-wheel-physics'

/**
 * A photo beside a list of labels laid out on an arc, like a wheel. Scroll, drag or use the
 * arrow keys to spin it; it coasts, then settles on an item and the photo blurs across to it.
 */
export function WheelCarousel({
  ref,
  items: itemsProp,
  photoSide = 'left',
  photoWidth = PHOTO_WIDTH,
  photoAspect = PHOTO_ASPECT,
  photoRadius = PHOTO_RADIUS,
  crossfade = CROSSFADE,
  radius = RADIUS,
  spacing = SPACING,
  visibleItems = VISIBLE_ITEMS,
  apexInset = APEX_INSET,
  showMarker = true,
  scrollSpeed = SCROLL_SPEED,
  dragSpeed = DRAG_SPEED,
  snap = true,
  momentum = true,
  edgeFade = true,
  edgeFadeSize = EDGE_FADE_SIZE,
  initialIndex = 0,
  itemClassName,
  onItemChange,
  onItemClick,
  className,
  style,
  'aria-label': ariaLabel = 'Items',
  ...props
}: WheelCarouselProps) {
  const items = itemsProp && itemsProp.length > 0 ? itemsProp : DEFAULT_ITEMS
  const total = items.length
  const reduced = useReducedMotion() === true
  const baseId = useId()
  const surfaceRef = useRef<HTMLDivElement>(null)
  const itemRefs = useRef<(HTMLDivElement | null)[]>([])

  const config = useMemo(
    () => ({
      total,
      radius,
      spacing,
      visibleItems,
      scrollSpeed,
      dragSpeed,
      snap,
      momentum,
      reduced,
    }),
    [total, radius, spacing, visibleItems, scrollSpeed, dragSpeed, snap, momentum, reduced],
  )

  const wheel = useWheelPhysics({ config, initialIndex, surfaceRef, itemRefs })
  const { selectedIndex, scrollToIndex, next, prev } = wheel
  const selected = items[selectedIndex]

  useImperativeHandle(
    ref,
    () => ({
      scrollToIndex,
      next,
      prev,
      getSelectedIndex: () => selectedIndex,
      getSelectedItem: () => items[selectedIndex],
    }),
    [scrollToIndex, next, prev, selectedIndex, items],
  )

  // tell the parent when the selection moves, but not on the first render
  const reportedRef = useRef(selectedIndex)
  useEffect(() => {
    if (reportedRef.current === selectedIndex) return
    reportedRef.current = selectedIndex
    onItemChange?.(items[selectedIndex], selectedIndex)
  }, [selectedIndex, items, onItemChange])

  // load the photos either side, so they are ready before the wheel gets there
  useEffect(() => {
    for (let offset = -PRELOAD_RANGE; offset <= PRELOAD_RANGE; offset++) {
      const src = items[wrapIndex(selectedIndex + offset, total)]?.image
      if (src) new Image().src = src
    }
  }, [selectedIndex, items, total])

  const handleItemClick = (index: number) => {
    if (wheel.wasDrag()) return
    scrollToIndex(index)
    onItemClick?.(items[index], index)
  }

  const mask = edgeFade ? edgeMask(edgeFadeSize) : undefined
  const optionId = (index: number) => `${baseId}-option-${index}`

  return (
    <div
      {...props}
      ref={surfaceRef}
      data-slot="wheel-carousel"
      data-photo-side={photoSide}
      onPointerDown={wheel.handlePointerDown}
      onPointerMove={wheel.handlePointerMove}
      onPointerUp={wheel.handlePointerUp}
      onPointerCancel={wheel.handlePointerUp}
      className={cn(
        'mx-auto flex h-full w-full max-w-200 cursor-grab touch-none items-stretch justify-center gap-12 overflow-hidden select-none active:cursor-grabbing',
        photoSide === 'right' && 'flex-row-reverse',
        className,
      )}
      style={{
        animation: reduced ? undefined : `wheel-carousel-enter 0.65s ${EASE} both`,
        ...style,
      }}
    >
      <PhotoCard
        image={selected?.image}
        alt={selected?.alt ?? selected?.label ?? ''}
        aspect={photoAspect}
        radius={photoRadius}
        width={photoWidth}
        crossfade={crossfade}
        reduced={reduced}
      />

      <div
        data-slot="wheel-carousel-list"
        role="listbox"
        tabIndex={0}
        aria-label={ariaLabel}
        aria-activedescendant={optionId(selectedIndex)}
        onKeyDown={wheel.handleKeyDown}
        className="relative h-full w-75 max-w-[44%] shrink overflow-hidden rounded-md outline-none [contain:layout_paint] focus-visible:ring-2 focus-visible:ring-ring/50"
        style={{
          maskImage: mask,
          WebkitMaskImage: mask,
          maskComposite: mask ? 'intersect' : undefined,
          WebkitMaskComposite: mask ? 'source-in' : undefined,
        }}
      >
        {showMarker && <WheelMarker apexInset={apexInset} />}

        {items.map((item, index) => {
          const isSelected = index === selectedIndex
          return (
            <div
              key={item.id}
              ref={(node) => {
                itemRefs.current[index] = node
              }}
              id={optionId(index)}
              role="option"
              aria-selected={isSelected}
              data-slot="wheel-carousel-item"
              data-selected={isSelected || undefined}
              onClick={() => handleItemClick(index)}
              className={cn(
                'absolute top-1/2 origin-left cursor-pointer text-2xl leading-tight font-semibold tracking-tight whitespace-nowrap text-muted-foreground transition-colors duration-300 backface-hidden will-change-transform select-none data-[selected=true]:text-foreground sm:text-3xl',
                itemClassName,
              )}
              style={{ left: `${apexInset}%` }}
            >
              {item.label}
            </div>
          )
        })}
      </div>
    </div>
  )
}
