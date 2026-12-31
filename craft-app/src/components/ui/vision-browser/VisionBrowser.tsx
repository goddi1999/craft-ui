import { motion, useReducedMotion } from 'motion/react'
import { useId, useRef, useState } from 'react'

import { useElementSize } from '@/hooks/use-element-size'
import { cn } from '@/lib/utils'

import { BrowserDragContext } from './BrowserDragContext'
import { BrowserPages, type PageMove } from './BrowserPages'
import { CurvedSurface } from './CurvedSurface'
import { DragHandle } from './DragHandle'
import { useBrowserDrag } from './use-browser-drag'
import { useGlide } from './use-glide'
import { OpeningWarp } from './OpeningWarp'
import { useHistory } from './use-history'
import { useOpening } from './use-opening'
import type { Turn } from './use-page-turn'
import { CAMERA_SPRING, cameraOf } from './vision-browser.cameras'
import { VisionBrowserContext } from './vision-browser.context'
import type { VisionBrowserProps } from './vision-browser.types'
import { BrowserBar, BrowserTabs } from './vision-browser-parts'

/** Bent edges come closer and look bigger, so a screen that fills its place leaves some room. */
const FILL = 0.92
const BIGGEST = 1.6
/** Picked up, it comes a little closer. */
const LIFTED = 1.03

/**
 * A browser of frosted glass, as in a headset. Put any component inside: the window rounds its
 * corners and scrolls it. Views with a tab lie under one another: a tab scrolls there, and so does
 * scrolling on at the end of a page. It has no background of its own, so it stands on whatever is behind it.
 */
export function VisionBrowser(props: VisionBrowserProps) {
  return (
    <BrowserDragContext>
      <Browser {...props} />
    </BrowserDragContext>
  )
}

function Browser({
  children,
  views = [],
  defaultView = views[0]?.value ?? 'page',
  onViewChange,
  address = 'example.com',
  camera = 'front',
  angle = cameraOf(camera).angle,
  curve = cameraOf(camera).curve,
  opens = 0,
  showBar = true,
  className,
  style,
  ...props
}: VisionBrowserProps) {
  const [query, setQuery] = useState('')
  const [move, setMove] = useState<PageMove>({ direction: 0, atEnd: false })
  const isStill = useReducedMotion() === true
  const tabs = views.filter(({ icon }) => icon)
  const placeOf = (name: string) => tabs.findIndex(({ value }) => value === name)

  const history = useHistory(defaultView, (next, before) => {
    const [from, to] = [placeOf(before), placeOf(next)]
    const hasPlace = from >= 0 && to >= 0 && !isStill
    setMove({ direction: hasPlace ? (to > from ? 1 : -1) : 0, atEnd: false })
    // a search belongs to the page it was typed on
    setQuery('')
    onViewChange?.(next)
  })
  const { x, y, scale, isScreen = false, isMovable = false } = cameraOf(camera)
  const warpId = `warp-${useId()}`
  const { bodyRef, filter } = useOpening(opens, warpId)
  const rootRef = useRef<HTMLDivElement>(null)
  const space = useElementSize(rootRef)?.width ?? 1
  const width = useElementSize(bodyRef)?.width ?? 1
  const fill = Math.min(BIGGEST, Math.max(1, (space * FILL) / width))
  const bend = useGlide(curve)
  const drag = useBrowserDrag({ rootRef, bodyRef, isOn: isMovable, space })
  const size = scale === 'fill' ? fill : scale
  /** Someone points at the browser or is in it with the keyboard. */
  const [isUsed, setIsUsed] = useState(false)
  /** A new key loads the page again. */
  const [loads, setLoads] = useState(0)

  const view = views.find(({ value }) => value === history.current)

  const handleTurn = (turn: Turn) => {
    const place = placeOf(history.current)
    const next = place < 0 ? undefined : tabs[place + turn]
    if (!next) return
    history.open(next.value)
    setMove((last) => ({ ...last, atEnd: turn === -1 }))
  }
  const handleReload = () => {
    setMove({ direction: 0, atEnd: false })
    setQuery('')
    setLoads((count) => count + 1)
  }

  const isAsleep = isScreen && !isUsed

  return (
    <VisionBrowserContext
      value={{ view: history.current, query, search: setQuery, open: history.open }}
    >
      <div
        ref={rootRef}
        data-slot="vision-browser"
        data-camera={camera}
        onPointerEnter={() => setIsUsed(true)}
        onPointerLeave={() => setIsUsed(false)}
        onFocus={() => setIsUsed(true)}
        onBlur={() => setIsUsed(false)}
        className={cn('w-full perspective-[1400px]', className)}
        style={style}
        {...props}
      >
        <OpeningWarp id={warpId} ref={filter} />
        <motion.div
          ref={bodyRef}
          {...drag.surface}
          initial={false}
          animate={{
            x: `${x}%`,
            y: `${y}%`,
            scale: drag.isDragging ? size * LIFTED : size,
            rotateY: angle,
          }}
          transition={isStill ? { duration: 0 } : CAMERA_SPRING}
          // a 3D scene switches the blur of the glass off, so it is one only while it has to bend
          className={cn(
            '@container relative mx-auto max-w-5xl',
            bend > 0 && 'transform-3d',
            isMovable && 'cursor-grab',
            drag.isDragging && 'cursor-grabbing select-none **:cursor-grabbing',
          )}
        >
          <CurvedSurface curve={bend}>
            <div className="flex flex-col gap-3 @3xl:flex-row-reverse">
              <div className="flex min-w-0 flex-1 flex-col gap-3">
                {showBar && (
                  <BrowserBar
                    isHidden={isAsleep}
                    address={view?.address ?? address}
                    query={query}
                    onSearch={setQuery}
                    onBack={history.back}
                    onForward={history.forward}
                    onReload={handleReload}
                  />
                )}
                <BrowserPages
                  pageKey={`${history.current}-${loads}`}
                  order={placeOf(history.current) + 1}
                  move={move}
                  onTurn={handleTurn}
                  isScreen={isScreen}
                >
                  {view ? view.content : children}
                </BrowserPages>
              </div>
              {tabs.length > 1 && (
                <BrowserTabs
                  isHidden={isAsleep}
                  views={tabs}
                  current={history.current}
                  onOpen={history.open}
                />
              )}
            </div>
          </CurvedSurface>
          <DragHandle isShown={isMovable} isHeld={drag.isDragging} {...drag.handle} />
        </motion.div>
      </div>
    </VisionBrowserContext>
  )
}
