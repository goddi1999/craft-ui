import { motion, useAnimate, useTransform, type MotionValue } from 'motion/react'
import { useEffect, useState } from 'react'

import { cn } from '@/lib/utils'

import { RING_SIZES } from './avatar-constellation.constants'
import type {
  AvatarConstellationCenter,
  AvatarConstellationSatellite,
  AvatarConstellationColor,
  AvatarConstellationShape,
  AvatarConstellationTileTone,
  AvatarConstellationTone,
} from './avatar-constellation.types'
import {
  SHAPE_CLASS,
  TILE_TONE_CLASS,
  TONE_CLASS,
  colorStyle,
  orbit,
  outward,
  stackOrder,
  toDepth,
} from './avatar-constellation.utils'

const ENTRANCE = { type: 'spring', stiffness: 170, damping: 15 } as const

/** Faint circles behind everything, growing out of the centre once. */
export function AvatarConstellationRings({ reduced }: { reduced: boolean }) {
  return RING_SIZES.map((size, index) => (
    <motion.div
      key={size}
      aria-hidden
      data-slot="avatar-constellation-ring"
      className="pointer-events-none absolute inset-0 m-auto rounded-full border border-(--ac-color)"
      style={{ width: `${size}%`, height: `${size}%` }}
      initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.8 }}
      animate={{ opacity: 0.35 - index * 0.1, scale: 1 }}
      transition={{ duration: reduced ? 0.2 : 0.6, ease: [0.23, 1, 0.32, 1], delay: index * 0.08 }}
    />
  ))
}

type CenterProps = {
  center: AvatarConstellationCenter
  tint: AvatarConstellationColor
  tone: AvatarConstellationTone
  size: number
  reduced: boolean
  pointerX: MotionValue<number>
  pointerY: MotionValue<number>
  parallax: boolean
  onActivate: () => void
}

export function AvatarConstellationDisc({
  center,
  tint,
  tone,
  size,
  reduced,
  pointerX,
  pointerY,
  parallax,
  onActivate,
}: CenterProps) {
  const amp = parallax && !reduced ? -6 : 0
  const x = useTransform(pointerX, (value) => value * amp)
  const y = useTransform(pointerY, (value) => value * amp)

  return (
    <div
      className="absolute z-10"
      style={{
        left: `${50 - size / 2}%`,
        top: `${50 - size / 2}%`,
        width: `${size}%`,
        height: `${size}%`,
      }}
    >
      <motion.div className="size-full" style={{ x, y }}>
        <motion.button
          type="button"
          data-slot="avatar-constellation-center"
          onClick={onActivate}
          initial={reduced ? { opacity: 0 } : { scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={reduced ? { duration: 0.2 } : { ...ENTRANCE, damping: 17 }}
          whileTap={reduced ? undefined : { scale: 0.96 }}
          className={cn(
            'relative block size-full cursor-pointer overflow-hidden rounded-full',
            'shadow-2xl ring-1 ring-foreground/10',
            'outline-none focus-visible:ring-4 focus-visible:ring-ring/60',
            'transition-[background-color] duration-200 ease-out',
            TONE_CLASS[tone],
          )}
          style={colorStyle(tint)}
        >
          <img
            src={center.src}
            alt={center.name}
            draggable={false}
            className="size-full object-contain p-[9%] select-none"
          />
        </motion.button>
      </motion.div>
    </div>
  )
}

type SatelliteProps = {
  satellite: AvatarConstellationSatellite
  index: number
  reduced: boolean
  drift: boolean
  driftSpeed: number
  tileTone: AvatarConstellationTileTone
  tileShape: AvatarConstellationShape
  parallax: boolean
  pointerX: MotionValue<number>
  pointerY: MotionValue<number>
  /** Increments on each wave. */
  wave: number
  onClick?: () => void
}

export function AvatarConstellationOrbiter({
  satellite,
  index,
  reduced,
  drift,
  driftSpeed,
  tileTone,
  tileShape,
  parallax,
  pointerX,
  pointerY,
  wave,
  onClick,
}: SatelliteProps) {
  const { id, node, x, y, size, label, color } = satellite
  const Tile = onClick ? 'button' : 'div'
  const depth = toDepth(satellite.depth)
  const [hot, setHot] = useState(false)
  const [scope, animate] = useAnimate<HTMLDivElement>()

  const amp = parallax && !reduced ? 8 + depth * 26 : 0
  const px = useTransform(pointerX, (value) => value * amp)
  const py = useTransform(pointerY, (value) => value * amp)

  const path = orbit(index)
  const delay = 0.3 + index * 0.07
  const toCentre = {
    x: `${((50 - x) / size) * 100}%`,
    y: `${((50 - y) / size) * 100}%`,
  }

  useEffect(() => {
    if (wave === 0 || reduced || !scope.current) return
    const { ux, uy, distance } = outward(x, y)
    const push = 22
    animate(
      scope.current,
      { x: [0, ux * push, 0], y: [0, uy * push, 0], scale: [1, 1.14, 1] },
      { duration: 0.7, ease: 'easeOut', delay: distance * 0.003 },
    )
  }, [wave, reduced, x, y, animate, scope])

  return (
    <motion.div
      data-slot="avatar-constellation-satellite"
      data-id={id}
      className="absolute"
      style={{
        left: `${x - size / 2}%`,
        top: `${y - size / 2}%`,
        width: `${size}%`,
        height: `${size}%`,
        zIndex: hot ? 30 : stackOrder(depth),
        x: px,
        y: py,
      }}
      whileHover={{ scale: 1.1 }}
      transition={{ type: 'spring', stiffness: 300, damping: 20 }}
      onHoverStart={() => setHot(true)}
      onHoverEnd={() => setHot(false)}
      {...(onClick ? {} : label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })}
    >
      <motion.div
        className="size-full"
        initial={reduced ? { opacity: 0 } : { ...toCentre, scale: 0.3, opacity: 0 }}
        animate={{ x: '0%', y: '0%', scale: 1, opacity: 1 }}
        transition={
          reduced
            ? { duration: 0.2, delay }
            : { ...ENTRANCE, delay, opacity: { duration: 0.25, delay } }
        }
      >
        <motion.div
          className="size-full"
          animate={drift && !reduced ? { x: path.x, y: path.y } : { x: 0, y: 0 }}
          transition={
            drift && !reduced
              ? {
                  duration: path.duration / Math.max(driftSpeed, 0.1),
                  ease: 'linear',
                  repeat: Infinity,
                }
              : { duration: 0.4 }
          }
        >
          <div ref={scope} className="size-full">
            <Tile
              {...(onClick ? { type: 'button' as const, onClick, 'aria-label': label ?? id } : {})}
              style={color ? colorStyle(color) : undefined}
              className={cn(
                'flex size-full items-center justify-center shadow-xl ring-1 ring-foreground/10',
                'transition-[background-color,color,border-radius] duration-200 ease-out',
                '[&>svg]:size-[48%]',
                SHAPE_CLASS[tileShape],
                color ? TILE_TONE_CLASS[tileTone] : 'bg-card text-card-foreground dark:bg-muted',
                onClick &&
                  'cursor-pointer outline-none focus-visible:ring-4 focus-visible:ring-ring/60',
              )}
            >
              {node}
            </Tile>
          </div>
        </motion.div>
      </motion.div>
    </motion.div>
  )
}
