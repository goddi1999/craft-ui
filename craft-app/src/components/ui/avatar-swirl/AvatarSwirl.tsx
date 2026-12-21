import { useReducedMotion } from 'motion/react'
import { useEffect, useRef } from 'react'

import { cn } from '@/lib/utils'

import {
  DEFAULT_CENTER,
  DEFAULT_PHOTOS,
  DRIFT,
  RING_PHOTO,
  RING_RADIUS,
  SIZE,
} from './avatar-swirl.constants'
import type { AvatarSwirlProps, SwirlPose } from './avatar-swirl.types'
import { landingTime, poseStyle, swirlPoses } from './avatar-swirl.utils'

const PHOTO = 'pointer-events-none absolute top-1/2 left-1/2 rounded-full object-cover select-none'

/**
 * A centre photo with a ring of photos that fly in around it. Each one comes from in front of
 * the ring, big and blurred, and lands in its slot while the ring spins down to a slow drift.
 */
export function AvatarSwirl({
  center = DEFAULT_CENTER,
  photos = DEFAULT_PHOTOS,
  size = SIZE,
  drift = DRIFT,
  className,
  style,
  ...props
}: AvatarSwirlProps) {
  const reduced = useReducedMotion() === true
  const count = photos.length
  const ringWidth = size * RING_PHOTO

  const centerRef = useRef<HTMLImageElement>(null)
  const ringRefs = useRef<(HTMLImageElement | null)[]>([])
  const live = useRef({ drift, ringWidth })
  useEffect(() => {
    live.current = { drift, ringWidth }
  })

  useEffect(() => {
    if (reduced) return
    let frame = 0
    let last = performance.now()
    const start = last
    let drifted = 0

    const paint = (now: number) => {
      const t = (now - start) / 1000
      drifted += (live.current.drift * (now - last)) / 1000
      last = now
      const poses = swirlPoses(t, count, drifted)
      if (centerRef.current) Object.assign(centerRef.current.style, poseStyle(poses.center, 0))
      poses.ring.forEach((pose, index) => {
        const photo = ringRefs.current[index]
        if (photo) Object.assign(photo.style, poseStyle(pose, live.current.ringWidth))
      })
      frame = requestAnimationFrame(paint)
    }
    frame = requestAnimationFrame(paint)
    return () => cancelAnimationFrame(frame)
  }, [reduced, count])

  // The first frame, or the landed ring when motion is reduced. The loop takes over from here.
  const still = swirlPoses(reduced ? landingTime(count) : 0, count, 0)
  const box = size * (2 * RING_RADIUS + RING_PHOTO)

  const photoStyle = (pose: SwirlPose, width: number) => ({
    width,
    height: width,
    ...poseStyle(pose, width),
  })

  return (
    <div
      data-slot="avatar-swirl"
      className={cn('relative shrink-0', className)}
      style={{ width: box, height: box, ...style }}
      {...props}
    >
      <img
        ref={centerRef}
        src={center.src}
        alt={center.alt}
        draggable={false}
        className={PHOTO}
        style={photoStyle(still.center, size)}
      />
      {photos.map((photo, index) => (
        <img
          key={`${index}-${photo.src}`}
          ref={(element) => {
            ringRefs.current[index] = element
          }}
          src={photo.src}
          alt={photo.alt}
          draggable={false}
          className={PHOTO}
          style={photoStyle(still.ring[index], ringWidth)}
        />
      ))}
    </div>
  )
}
