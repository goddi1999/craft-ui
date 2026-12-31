import { useReducedMotion } from 'motion/react'
import { useEffect, useEffectEvent, useRef, useState } from 'react'

import { cn } from '@/lib/utils'

import type { RoomStage } from './stage/create-stage'
import type { VisionRoomsProps } from './vision-rooms.types'

/**
 * A place around whatever is inside, as in a headset: a room with a window and a live sky. A new
 * `room` morphs out of the old one, and `pov` moves the camera. With reduced motion both change
 * at once and the sky stands still.
 */
export function VisionRooms({
  room = 'loft',
  pov,
  src = '/vision-rooms/rooms.glb',
  className,
  children,
  ...props
}: VisionRoomsProps) {
  const host = useRef<HTMLDivElement>(null)
  const [stage, setStage] = useState<RoomStage | null>(null)
  const alive = useReducedMotion() !== true
  const { x = 0, y = 0, zoom = 0 } = pov ?? {}

  const first = useEffectEvent(() => ({ room, pov: { x, y, zoom }, alive }))
  useEffect(() => {
    let mounted = true
    let created: RoomStage | undefined
    // three.js loads with the first room, so other pages never pay for it
    import('./stage/create-stage')
      .then(({ createStage }) =>
        mounted && host.current ? createStage({ host: host.current, src, ...first() }) : undefined,
      )
      .then((next) => {
        if (!next) return
        if (!mounted) return next.dispose()
        created = next
        setStage(next)
      })
      // without 3D the children stand on the plain dark ground
      .catch(() => undefined)
    return () => {
      mounted = false
      created?.dispose()
      setStage(null)
    }
  }, [src])

  useEffect(() => stage?.setAlive(alive), [stage, alive])
  useEffect(() => stage?.setRoom(room), [stage, room])
  useEffect(() => stage?.setPov({ x, y, zoom }), [stage, x, y, zoom])

  return (
    <div
      data-slot="vision-rooms"
      data-ready={stage !== null}
      className={cn('relative isolate overflow-hidden bg-neutral-900', className)}
      {...props}
    >
      <div
        ref={host}
        aria-hidden
        className={cn(
          'pointer-events-none absolute inset-0 -z-10 opacity-0 transition-opacity duration-500',
          stage && 'opacity-100',
        )}
      />
      {children}
    </div>
  )
}
