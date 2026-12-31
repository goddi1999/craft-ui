import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from 'react'
import { AnimatePresence, motion } from 'motion/react'
import useImage from 'use-image'

import { Spinner } from '@/components/ui/spinner'
import { cn } from '@/lib/utils'

import {
  defaultRegion,
  drawCircle,
  fitRegion,
  REGION_HANDLES,
  regionMetrics,
  resizeCircle,
  resizeRect,
  type RegionBox,
  type RegionHandle,
} from './image-pin.geometry'
import type { ImagePinPoint, ImagePinRegion, ImagePinShape, ImagePinSize } from './image-pin.types'
import { IMAGE_PIN_REGION_MIN_SIZE, resolveImagePinShape } from './image-pin.utils'
import { ImagePinFrame } from './ImagePinFrame'
import { ImagePinGuides } from './ImagePinGuides'
import { ImagePinRegionShape } from './ImagePinRegionShape'

/** All in screen pixels. */
const MIN_SIDE = 24
const SNAP = 6
/** A press that moves less than this is a click. */
const CLICK_SLOP = 6
const KEY_STEP = 8
/** Shorter sides have no room for a handle in their middle. */
const EDGE_HANDLE_SIDE = 88
/** Below this side the corner handles stand outside, so the region can still be grabbed. */
const INSIDE_HANDLE_SIDE = 72
/** How long the guides stay after a key has resized the region. */
const GUIDE_LINGER = 900

const ARROWS: Record<string, ImagePinPoint> = {
  ArrowLeft: { x: -1, y: 0 },
  ArrowRight: { x: 1, y: 0 },
  ArrowUp: { x: 0, y: -1 },
  ArrowDown: { x: 0, y: 1 },
}
const DRAFT = 'draft'

export type ImagePinRegionStageProps = {
  imageSrc: string
  regions: ImagePinRegion[]
  /** Called once at the end of a draw, move or resize, and for each key press. */
  onRegionsChange: (next: ImagePinRegion[]) => void
  selectedRegionId: string | null
  onSelectedRegionIdChange: (id: string | null) => void
  /** Shape drawn by the next click-drag; absent = rectangle. */
  drawMode?: ImagePinShape
  onSceneMetrics?: (metrics: ImagePinSize) => void
  onImageLoadFailed?: (imageSrc: string) => void
  /** Round X on the frame that removes the image. */
  onImageRemove?: () => void
  /** Sizes the image frame; defaults to a screen-height box. */
  className?: string
}

/** The photo with its targets: draw, move, resize and delete them with pointer, touch or keys. */
export function ImagePinRegionStage({
  imageSrc,
  onSceneMetrics,
  onImageLoadFailed,
  onImageRemove,
  className,
  ...surface
}: ImagePinRegionStageProps) {
  const [image, status] = useImage(imageSrc)
  const natural =
    image && status === 'loaded' ? { width: image.naturalWidth, height: image.naturalHeight } : null
  const { width, height } = natural ?? {}

  useEffect(() => {
    if (width && height) onSceneMetrics?.({ width, height })
  }, [width, height, onSceneMetrics])
  useEffect(() => {
    if (status === 'failed') onImageLoadFailed?.(imageSrc)
  }, [status, imageSrc, onImageLoadFailed])

  const fallback =
    status === 'loading' ? (
      <Spinner variant="gray" size="sm" speed={1750} />
    ) : status === 'failed' ? (
      'Image could not be loaded'
    ) : null

  return (
    <ImagePinFrame
      imageSrc={imageSrc}
      natural={natural}
      fallback={fallback}
      onRemove={onImageRemove}
      className={className}
    >
      {(fitted) =>
        natural ? (
          // a new image starts without a half-drawn region
          <RegionSurface key={imageSrc} image={natural} fitted={fitted} {...surface} />
        ) : null
      }
    </ImagePinFrame>
  )
}

type RegionSurfaceProps = Pick<
  ImagePinRegionStageProps,
  'regions' | 'onRegionsChange' | 'selectedRegionId' | 'onSelectedRegionIdChange' | 'drawMode'
> & { image: ImagePinSize; fitted: ImagePinSize }

type Gesture = {
  pointerId: number
  kind: 'draw' | 'move' | 'resize'
  from: ImagePinPoint
  region: ImagePinRegion
  handle: RegionHandle
  /** Nothing was selected when it began, so a plain click may add a region. */
  mayAdd: boolean
}

function describe(region: ImagePinRegion, name: string) {
  const [x, y, width, height] = [region.x, region.y, region.width, region.height].map(Math.round)
  return resolveImagePinShape(region) === 'circle'
    ? `Region ${name}, circle, ${width} across, ${x} from the left, ${y} from the top`
    : `Region ${name}, rectangle, ${width} by ${height}, ${x} from the left, ${y} from the top`
}

function RegionSurface({
  image,
  fitted,
  regions,
  onRegionsChange,
  selectedRegionId,
  onSelectedRegionIdChange,
  drawMode = 'rectangle',
}: RegionSurfaceProps) {
  const surfaceRef = useRef<HTMLDivElement>(null)
  const addRef = useRef<HTMLButtonElement>(null)
  const gesture = useRef<Gesture | null>(null)
  // the region under the pointer as it is right now; it is handed on when the pointer lets go
  const [live, setLive] = useState<{ region: ImagePinRegion; kind: Gesture['kind'] } | null>(null)
  const [keySized, setKeySized] = useState<{ id: string } | null>(null)
  const [message, setMessage] = useState('')
  /** The focus ring is for keys: a region under the mouse already shows its handles. */
  const [showsFocus, setShowsFocus] = useState(false)

  useEffect(() => {
    if (!keySized) return
    const timer = setTimeout(() => setKeySized(null), GUIDE_LINGER)
    return () => clearTimeout(timer)
  }, [keySized])

  const scale = fitted.width / image.width
  const min = Math.max(IMAGE_PIN_REGION_MIN_SIZE, MIN_SIDE / scale)
  const toScreen = (box: RegionBox): RegionBox => ({
    x: box.x * scale,
    y: box.y * scale,
    width: box.width * scale,
    height: box.height * scale,
  })
  const pointAt = (event: { clientX: number; clientY: number }): ImagePinPoint => {
    const box = surfaceRef.current?.getBoundingClientRect()
    return box
      ? { x: (event.clientX - box.left) / scale, y: (event.clientY - box.top) / scale }
      : { x: 0, y: 0 }
  }
  const nameOf = (id: string) => {
    const index = regions.findIndex((region) => region.id === id)
    return index < 0 ? String(regions.length + 1) : regions[index].label || String(index + 1)
  }

  const commit = (region: ImagePinRegion) =>
    onRegionsChange(regions.map((each) => (each.id === region.id ? region : each)))
  const add = (region: ImagePinRegion) => {
    onRegionsChange([...regions, region])
    onSelectedRegionIdChange(region.id)
    setMessage(`Added. ${describe(region, String(regions.length + 1))}`)
  }
  const remove = (id: string) => {
    setMessage(`Region ${nameOf(id)} deleted`)
    onRegionsChange(regions.filter((region) => region.id !== id))
    onSelectedRegionIdChange(null)
    addRef.current?.focus({ preventScroll: true })
  }

  const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (gesture.current || event.button !== 0) return
    const target = event.target as Element
    const wrapper = target.closest<HTMLElement>('[data-region]')
    const region = regions.find((each) => each.id === wrapper?.dataset.region)
    const handle = target.closest<HTMLElement>('[data-handle]')?.dataset.handle
    const from = pointAt(event)
    const press = { pointerId: event.pointerId, from, mayAdd: false }
    event.preventDefault()
    surfaceRef.current?.setPointerCapture(event.pointerId)
    setShowsFocus(false)

    if (region && handle) {
      gesture.current = {
        ...press,
        kind: 'resize',
        region,
        handle: REGION_HANDLES[Number(handle)],
      }
      setLive({ region, kind: 'resize' })
    } else if (region) {
      wrapper?.querySelector('button')?.focus({ preventScroll: true })
      onSelectedRegionIdChange(region.id)
      gesture.current = { ...press, kind: 'move', region, handle: { h: 0, v: 0 } }
    } else {
      gesture.current = {
        ...press,
        kind: 'draw',
        region: { id: DRAFT, shape: drawMode, ...from, width: 0, height: 0 },
        handle: { h: 1, v: 1 },
        mayAdd: selectedRegionId === null,
      }
      onSelectedRegionIdChange(null)
    }
  }

  const regionFor = (held: Gesture, event: ReactPointerEvent): ImagePinRegion => {
    const { kind, from, region, handle } = held
    const to = pointAt(event)
    const by = { x: to.x - from.x, y: to.y - from.y }
    const circle = resolveImagePinShape(region) === 'circle'
    if (kind === 'move') {
      return fitRegion({ ...region, x: region.x + by.x, y: region.y + by.y }, image)
    }
    const options = { image, snap: SNAP / scale, square: event.shiftKey }
    if (kind === 'draw') {
      if (circle) return { ...region, ...drawCircle(from, to, image) }
      const corner = { h: by.x < 0 ? -1 : 1, v: by.y < 0 ? -1 : 1 } as const
      // a rectangle that has only just begun has no proportions to settle on
      const started = Math.min(Math.abs(by.x), Math.abs(by.y)) * scale > MIN_SIDE
      const snap = started ? options.snap : 0
      return { ...region, ...resizeRect(region, corner, by, { ...options, snap, min: 0 }) }
    }
    if (circle) {
      const x = region.x + region.width / 2
      const y = region.y + region.height / 2
      const grown = Math.hypot(to.x - x, to.y - y) - Math.hypot(from.x - x, from.y - y)
      return { ...region, ...resizeCircle(region, region.width + grown * 2, { image, min }) }
    }
    return { ...region, ...resizeRect(region, handle, by, { ...options, min }) }
  }

  const movedEnough = (held: Gesture, event: ReactPointerEvent) => {
    const to = pointAt(event)
    return Math.hypot(to.x - held.from.x, to.y - held.from.y) * scale >= CLICK_SLOP
  }

  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const held = gesture.current
    if (held?.pointerId !== event.pointerId) return
    if (!live && !movedEnough(held, event)) return
    setLive({ region: regionFor(held, event), kind: held.kind })
  }

  const endGesture = () => {
    gesture.current = null
    setLive(null)
  }

  const handlePointerUp = (event: ReactPointerEvent<HTMLDivElement>) => {
    const held = gesture.current
    if (held?.pointerId !== event.pointerId) return
    const moved = movedEnough(held, event)
    const next = regionFor(held, event)
    endGesture()
    if (held.kind !== 'draw') {
      if (moved) commit(next)
      return
    }
    const long = Math.max(next.width, next.height) * scale
    if (long >= CLICK_SLOP * 2) {
      const width = Math.max(min, next.width)
      const height = Math.max(min, next.height)
      add(fitRegion({ ...next, id: crypto.randomUUID(), width, height }, image))
    } else if (held.mayAdd) add(defaultRegion(held.from, drawMode, image))
  }

  const handleRegionKeyDown = (event: KeyboardEvent<HTMLButtonElement>, region: ImagePinRegion) => {
    if (event.key === 'Delete' || event.key === 'Backspace') {
      event.preventDefault()
      remove(region.id)
      return
    }
    const arrow = ARROWS[event.key]
    if (!arrow || event.metaKey || event.ctrlKey) return
    event.preventDefault()
    const step = event.altKey ? 1 : KEY_STEP / scale
    const by = { x: arrow.x * step, y: arrow.y * step }
    let next: ImagePinRegion
    if (!event.shiftKey) {
      next = fitRegion({ ...region, x: region.x + by.x, y: region.y + by.y }, image)
    } else {
      const box =
        resolveImagePinShape(region) === 'circle'
          ? resizeCircle(region, region.width + (by.x - by.y) * 2, { image, min })
          : resizeRect(region, { h: arrow.x ? 1 : 0, v: arrow.y ? 1 : 0 }, by, {
              image,
              min,
              snap: 0,
              square: false,
            })
      next = { ...region, ...box }
      setKeySized({ id: region.id })
    }
    commit(next)
    setMessage(describe(next, nameOf(region.id)))
  }

  const shown = regions.map((region) => (live?.region.id === region.id ? live.region : region))
  const sized =
    live && live.kind !== 'move'
      ? live.region
      : regions.find((region) => region.id === keySized?.id && region.id === selectedRegionId)

  return (
    <div
      ref={surfaceRef}
      data-slot="image-pin-region-stage"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={endGesture}
      onKeyUp={(event) => event.key === 'Tab' && setShowsFocus(true)}
      onKeyDown={(event) => {
        setShowsFocus(true)
        if (event.key !== 'Escape') return
        // first it drops what the pointer holds, then the selection
        if (gesture.current) endGesture()
        else onSelectedRegionIdChange(null)
      }}
      className="absolute inset-0 touch-none overflow-hidden select-none"
    >
      <button
        ref={addRef}
        type="button"
        aria-label={`Image. Press Enter to add a ${drawMode} in the middle.`}
        // the pointer draws; only a key or a screen reader clicks without a press
        onClick={(event) => {
          if (event.detail === 0)
            add(defaultRegion({ x: image.width / 2, y: image.height / 2 }, drawMode, image))
        }}
        className="absolute inset-0 cursor-crosshair rounded-[inherit] -outline-offset-4 outline-white focus-visible:outline-3"
      />

      {shown.map((region) => {
        const selected = region.id === selectedRegionId
        const box = toScreen(region)
        const shape = resolveImagePinShape(region)
        const radius = regionMetrics(box, shape, selected).radius
        const name = nameOf(region.id)
        return (
          <div
            key={region.id}
            data-region={region.id}
            className={cn('group absolute', selected && 'z-10')}
            style={{ left: box.x, top: box.y, width: box.width, height: box.height }}
          >
            <button
              type="button"
              aria-pressed={selected}
              aria-label={`${describe(region, name)}. Arrow keys move it, Shift and arrow keys resize it, Delete removes it.`}
              onFocus={() => onSelectedRegionIdChange(region.id)}
              onKeyDown={(event) => handleRegionKeyDown(event, region)}
              className={cn(
                'absolute inset-0 cursor-move outline-none',
                showsFocus && 'focus-visible:shadow-[0_0_0_2px_#fff,0_0_0_4px_#000]',
              )}
              style={{ borderRadius: radius }}
            />
            <ImagePinRegionShape
              box={box}
              shape={shape}
              label={name}
              selected={selected}
              className={cn(
                !selected && 'group-hover:border-neutral-600/85 group-hover:bg-white/10',
              )}
            />
            {selected ? <RegionHandles box={box} shape={shape} /> : null}
          </div>
        )
      })}

      {live?.region.id === DRAFT ? (
        <div className="pointer-events-none absolute z-10" style={cssBox(toScreen(live.region))}>
          <ImagePinRegionShape
            box={toScreen(live.region)}
            shape={drawMode}
            label={nameOf(DRAFT)}
            selected
          />
        </div>
      ) : null}

      <AnimatePresence>
        {sized ? (
          <motion.div
            key="guides"
            aria-hidden
            data-slot="image-pin-guides"
            className="pointer-events-none absolute inset-0"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, transition: { duration: 0.12 } }}
            exit={{ opacity: 0, transition: { duration: 0.2 } }}
          >
            <ImagePinGuides
              box={toScreen(sized)}
              surface={fitted}
              shape={resolveImagePinShape(sized)}
              size={sized}
            />
          </motion.div>
        ) : null}
      </AnimatePresence>

      <p role="status" className="sr-only">
        {message}
      </p>
    </div>
  )
}

const cssBox = (box: RegionBox) => ({
  left: box.x,
  top: box.y,
  width: box.width,
  height: box.height,
})

function cursorFor({ h, v }: RegionHandle) {
  if (!v) return 'cursor-ew-resize'
  if (!h) return 'cursor-ns-resize'
  return h === v ? 'cursor-nwse-resize' : 'cursor-nesw-resize'
}

/** White grips that sit in the middle of the band. Keys resize through the region itself. */
function RegionHandles({ box, shape }: { box: RegionBox; shape: ImagePinShape }) {
  const { band, radius } = regionMetrics(box, shape, true)
  const small = Math.min(box.width, box.height) < INSIDE_HANDLE_SIDE
  // how far the middle of the band is from the corner of the box, on the arc
  const inset = small ? -6 : radius - (radius - band / 2) * Math.SQRT1_2

  return REGION_HANDLES.map((handle, index) => {
    const { h, v } = handle
    if (!h && box.width < EDGE_HANDLE_SIDE) return null
    if (!v && box.height < EDGE_HANDLE_SIDE) return null
    const edge = !h || !v
    const gap = edge ? band / 2 : inset
    const at = (side: -1 | 0 | 1, length: number) =>
      side < 0 ? gap : side > 0 ? length - gap : length / 2
    return (
      <span
        key={index}
        aria-hidden
        data-handle={index}
        className={cn(
          'absolute grid size-6 -translate-1/2 place-items-center pointer-coarse:size-11',
          cursorFor(handle),
        )}
        style={{ left: at(h, box.width), top: at(v, box.height) }}
      >
        <span
          className={cn(
            'rounded-full bg-white shadow-[0_0_0_1px_rgb(0_0_0/0.16),0_1px_3px_rgb(0_0_0/0.3)]',
            edge ? (h ? 'h-6 w-1' : 'h-1 w-6') : 'size-3',
          )}
        />
      </span>
    )
  })
}
