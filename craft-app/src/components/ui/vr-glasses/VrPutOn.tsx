import { useReducedMotion } from 'motion/react'
import { useEffect, useRef } from 'react'

import { cn } from '@/lib/utils'

import { GlassesCanvas } from './GlassesCanvas'
import { sightAt } from './put-on.timeline'
import { useGlassesStage } from './use-glasses-stage'
import type { Eyes, Sight, VrPutOnProps } from './vr-glasses.types'

const REST = sightAt(0)

/** Empty at rest: a filter or an opacity would switch off frosted glass inside. */
const roomStyle = ({ blur, zoom }: Sight) => ({
  filter: blur > 0.05 ? `blur(${blur.toFixed(2)}px)` : '',
  transform: zoom > 1.0005 ? `scale(${zoom.toFixed(4)})` : '',
})
/** Not quite 0: the browser then paints the children ahead, and they open without a hitch. */
const UNSEEN = 0.002
const viewStyle = ({ pop, popOpacity }: Sight) => ({
  opacity: popOpacity < 1 ? String(Math.max(UNSEEN, popOpacity)) : '',
  transform:
    pop === 1
      ? ''
      : `perspective(1200px) translateY(${((1 - pop) * 9).toFixed(3)}%) rotateX(${((1 - pop) * -16).toFixed(3)}deg) scale(${(0.7 + 0.3 * pop).toFixed(4)})`,
})

/** A little larger than the lenses: the dark tube round them hides the edge. */
const toEyesMask = (eyes: Eyes | null) => {
  if (!eyes) return ''
  const radius = (eyes.radius * 1.04).toFixed(1)
  const holes = [eyes.left, eyes.right].map(
    (x) =>
      `radial-gradient(circle at ${x.toFixed(1)}px ${eyes.top.toFixed(1)}px, #000 ${radius}px, transparent ${radius}px)`,
  )
  return holes.join(', ')
}

/**
 * Putting on VR glasses, seen with your own eyes: they turn round, come to the face, the lenses
 * light up with the children in them, become one picture, and the children open in the room. It has no button: set `isOn`.
 */
export function VrPutOn({
  isOn,
  room,
  children,
  spins = 0,
  speed = 1,
  onOpen,
  onSettle,
  className,
  ...props
}: VrPutOnProps) {
  const roomBox = useRef<HTMLDivElement>(null)
  const eyesBox = useRef<HTMLDivElement>(null)
  const viewBox = useRef<HTMLDivElement>(null)
  const isReduced = useReducedMotion() === true

  const wasOpen = useRef(isOn)
  const { host, isReady, handleKeyDown } = useGlassesStage({
    isOn,
    spins,
    speed,
    onSettle,
    onFrame: (sight, eyes) => {
      Object.assign(roomBox.current?.style ?? {}, roomStyle(sight))
      Object.assign(viewBox.current?.style ?? {}, viewStyle(sight))
      if (eyesBox.current) eyesBox.current.style.maskImage = toEyesMask(eyes)
      const isOpen = sight.popOpacity > 0
      if (isOpen && !wasOpen.current) onOpen?.()
      wasOpen.current = isOpen
    },
  })

  // without the journey the two places fade into each other
  const shown = useRef(isOn)
  useEffect(() => {
    if (shown.current === isOn) return
    shown.current = isOn
    if (!isReduced) return
    for (const box of [viewBox, host]) {
      box.current?.animate({ opacity: [0, 1] }, { duration: 200, easing: 'ease-out' })
    }
  }, [isOn, isReduced, host])

  return (
    <div
      data-slot="vr-put-on"
      data-on={isOn}
      data-ready={isReady}
      className={cn('relative isolate overflow-hidden bg-neutral-950', className)}
      {...props}
    >
      <div
        ref={roomBox}
        data-slot="vr-put-on-room"
        className="absolute inset-0"
        style={roomStyle(REST)}
      >
        {room}
      </div>
      <div ref={eyesBox} className="relative size-full">
        <div
          ref={viewBox}
          data-slot="vr-put-on-view"
          inert={!isOn}
          className="relative size-full"
          style={{ opacity: UNSEEN }}
        >
          {children}
        </div>
      </div>
      <GlassesCanvas host={host} isReady={isReady} isWorn={isOn} onKeyDown={handleKeyDown} />
    </div>
  )
}
