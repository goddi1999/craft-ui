import { useReducedMotion } from 'motion/react'
import {
  type KeyboardEvent,
  useEffect,
  useEffectEvent,
  useImperativeHandle,
  useRef,
  useState,
} from 'react'

import { cn } from '@/lib/utils'

import { FINISH_NAMES } from './macbook-pro.constants'
import type { MacBookCamera, MacBookModelProps, MacBookView } from './macbook-pro.types'
import type { MacBookStage } from './stage/create-stage'

const ARROWS: Record<string, readonly [number, number]> = {
  ArrowLeft: [-24, 0],
  ArrowRight: [24, 0],
  ArrowUp: [0, -24],
  ArrowDown: [0, 24],
}

const ZOOM_KEYS: Record<string, number> = { '+': 1.25, '=': 1.25, '-': 0.8 }

/**
 * A MacBook Pro in 3D, modelled in millimetres from its tech specs, in a dark room. Drag it, or
 * use the arrow keys, to look round it. Pinch, scroll with ctrl or cmd, or press + and - to zoom,
 * and 0 to go back. `view` sends the camera to a part and sets the lid.
 */
export function MacBookModel({
  size = '14',
  finish = 'space-black',
  view = 'hero',
  onViewChange,
  onPlayingChange,
  onCameraChange,
  wallpaper,
  screen,
  logo,
  animated = true,
  className,
  ref,
  ...props
}: MacBookModelProps) {
  const host = useRef<HTMLDivElement>(null)
  const [stage, setStage] = useState<MacBookStage | null>(null)
  const [failed, setFailed] = useState(false)
  const reduced = useReducedMotion() === true
  const alive = animated && !reduced

  const handleView = useEffectEvent((next: MacBookView) => onViewChange?.(next))
  const handlePlaying = useEffectEvent((playing: boolean) => onPlayingChange?.(playing))
  const handleCamera = useEffectEvent((camera: MacBookCamera) => onCameraChange?.(camera))
  const first = useEffectEvent(() => ({ size, finish, view }))

  useEffect(() => {
    let mounted = true
    let created: MacBookStage | undefined
    // three.js loads with the first model, so other pages never pay for it
    import('./stage/create-stage')
      .then(({ createStage }) => {
        if (!mounted || !host.current) return
        created = createStage({
          host: host.current,
          ...first(),
          onView: handleView,
          onPlaying: handlePlaying,
          onCamera: handleCamera,
        })
        setStage(created)
      })
      .catch(() => mounted && setFailed(true))
    return () => {
      mounted = false
      created?.dispose()
      setStage(null)
    }
  }, [])

  // the first values are set at once; later ones move
  const settled = useRef<MacBookStage | null>(null)
  const builtSize = useRef(size)
  const moves = useEffectEvent(() => alive && settled.current === stage)
  useEffect(() => stage?.setAnimated(alive), [stage, alive])
  useEffect(() => stage?.setFinish(finish, moves()), [stage, finish])
  useEffect(() => stage?.goTo(view, moves()), [stage, view])
  useEffect(() => {
    if (!stage || builtSize.current === size) return
    builtSize.current = size
    stage.setSize(size)
  }, [stage, size])
  const isLive = screen !== undefined
  // a live screen brings its own frames, and the picture before stays until the first one
  useEffect(() => {
    if (!isLive) stage?.setWallpaper(wallpaper)
  }, [stage, wallpaper, isLive])
  useEffect(() => stage?.setLogo(logo), [stage, logo])
  useEffect(() => {
    settled.current = stage
  }, [stage])

  useImperativeHandle(
    ref,
    () => ({
      play: (film = 'film') => (alive ? stage?.play(film) : undefined),
      seek: (film, seconds) => stage?.seek(film, seconds),
      stop: () => stage?.stop(),
      zoomBy: (factor) => stage?.zoomBy(factor),
      reset: () => stage?.reset(),
      getCamera: () => stage?.getCamera(),
    }),
    [stage, alive],
  )

  const handleKeyDown = (event: KeyboardEvent) => {
    // with a modifier the key belongs to the browser, which zooms the page
    if (event.metaKey || event.ctrlKey || event.altKey) return
    const step = ARROWS[event.key]
    const factor = ZOOM_KEYS[event.key]
    if (step) stage?.turnBy(...step)
    else if (factor) stage?.zoomBy(factor)
    else if (event.key === '0') stage?.reset()
    else return
    event.preventDefault()
  }

  return (
    <div
      data-slot="macbook-model"
      data-ready={stage !== null || failed}
      className={cn(
        'relative isolate aspect-[4/3] w-full overflow-hidden bg-black text-neutral-400',
        className,
      )}
      {...props}
    >
      {/* it is only here to be copied: behind the model, but on screen, or it would stop drawing */}
      {stage && screen ? (
        <div
          aria-hidden
          inert
          data-slot="macbook-screen"
          className="pointer-events-none absolute top-0 left-0 -z-10 aspect-[1512/982] w-3xl opacity-0 sm:w-5xl"
        >
          {screen({
            onFrame: stage.showFrame,
            autoPlay: alive,
            className: 'aspect-auto size-full',
          })}
        </div>
      ) : null}
      {failed ? (
        <p className="absolute inset-0 grid place-items-center p-6 text-sm">
          This browser cannot show 3D.
        </p>
      ) : (
        <div
          ref={host}
          role="img"
          aria-label={`3D model of a ${size}-inch MacBook Pro in ${FINISH_NAMES[finish]}. Use the arrow keys to turn it, plus and minus to zoom, and 0 to go back.`}
          tabIndex={0}
          onKeyDown={handleKeyDown}
          className={cn(
            'absolute inset-0 cursor-grab touch-pan-y outline-none select-none active:cursor-grabbing',
            'opacity-0 transition-opacity duration-500 focus-visible:ring-2 focus-visible:ring-white/60 focus-visible:ring-inset',
            stage && 'opacity-100',
          )}
        />
      )}
    </div>
  )
}
