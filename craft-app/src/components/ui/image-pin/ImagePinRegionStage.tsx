import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from 'react'
import useImage from 'use-image'

import { Spinner } from '@/components/ui/spinner'
import { cn } from '@/lib/utils'

import {
  defaultRegion,
  drawCircle,
  fitRegion,
  REGION_HANDLES,
  resizeCircle,
  resizeRect,
  type RegionBox,
  type RegionHandle,
} from './image-pin.geometry'
import type { ImagePinPoint, ImagePinRegion, ImagePinShape, ImagePinSize } from './image-pin.types'
import { REGION_LOOK } from './image-pin.region-style'
import { IMAGE_PIN_REGION_MIN_SIZE, resolveImagePinShape } from './image-pin.utils'
import { ImagePinFrame } from './ImagePinFrame'
import { ImagePinRegionShape } from './ImagePinRegionShape'

/** All in screen pixels. */
const MIN_SIDE = 24
/** A press that moves less than this is a click. */
const CLICK_SLOP = 6
const KEY_STEP = 8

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
  const [hoveredId, setHoveredId] = useState<string | null>(null)
  const [message, setMessage] = useState('')
  /** The focus ring is for keys: a region under the mouse already shows its handles. */
  const [showsFocus, setShowsFocus] = useState(false)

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
    const options = { image, square: event.shiftKey }
    if (kind === 'draw') {
      if (circle) return { ...region, ...drawCircle(from, to, image) }
      const corner = { h: by.x < 0 ? -1 : 1, v: by.y < 0 ? -1 : 1 } as const
      return { ...region, ...resizeRect(region, corner, by, { ...options, min: 0 }) }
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
              square: false,
            })
      next = { ...region, ...box }
    }
    commit(next)
    setMessage(describe(next, nameOf(region.id)))
  }

  const shown = regions.map((region) => (live?.region.id === region.id ? live.region : region))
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
      className="absolute inset-0 touch-none select-none"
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
        const name = nameOf(region.id)
        return (
          <div
            key={region.id}
            data-region={region.id}
            onPointerEnter={() => setHoveredId(region.id)}
            onPointerLeave={() => setHoveredId(null)}
            className={cn('absolute', selected && 'z-10')}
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
                shape === 'circle' && 'rounded-full',
                showsFocus && 'focus-visible:shadow-[0_0_0_2px_#fff,0_0_0_4px_#000]',
              )}
            />
            <ImagePinRegionShape
              box={box}
              scale={scale}
              shape={shape}
              label={name}
              state={selected ? 'selected' : region.id === hoveredId ? 'hover' : 'idle'}
              framed={selected}
              halo
            />
            {selected ? <RegionHandles box={box} /> : null}
          </div>
        )
      })}

      {live?.region.id === DRAFT ? (
        <div className="pointer-events-none absolute z-10" style={cssBox(toScreen(live.region))}>
          <ImagePinRegionShape
            box={toScreen(live.region)}
            shape={drawMode}
            scale={scale}
            state="selected"
            halo
          />
        </div>
      ) : null}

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

/** White grips: round at the corners, pills on the sides. Keys resize through the region itself. */
function RegionHandles({ box }: { box: RegionBox }) {
  // a small region keeps room between its handles, so it can still be grabbed
  const room = Math.max(14, Math.min(box.width, box.height) / 3)
  const reach = `min(var(--reach), ${room}px)`

  return REGION_HANDLES.map((handle, index) => {
    const { h, v } = handle
    return (
      <span
        key={index}
        aria-hidden
        data-handle={index}
        className={cn(
          'group absolute grid -translate-1/2 place-items-center [--reach:24px] pointer-coarse:[--reach:44px]',
          cursorFor(handle),
        )}
        style={{
          left: (box.width * (h + 1)) / 2,
          top: (box.height * (v + 1)) / 2,
          width: reach,
          height: reach,
        }}
      >
        <span
          className={cn(
            'rounded-full border-2 bg-white group-hover:scale-112 group-active:scale-97',
            h && v ? 'size-3.5' : h ? 'h-5.5 w-2.5' : 'h-2.5 w-5.5',
          )}
          style={{ borderColor: REGION_LOOK.selected.stroke }}
        />
      </span>
    )
  })
}
