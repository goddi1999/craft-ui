import { isMotionValue, useReducedMotion } from 'motion/react'
import { useEffect, useEffectEvent, useRef, useState } from 'react'

import { cn } from '@/lib/utils'

import { APART_TIME, LIP_SYNC_PARTS, TURN_TIME } from './buddy-lip-sync.constants'
import type { BuddyLipSyncProps, MouthSpot } from './buddy-lip-sync.types'
import { restValues, sampleTrack, toValues } from './speech/track'
import type { LipSyncStage } from './stage/create-stage'

/**
 * The head of the mushroom buddy with a mouth you set: slider by slider with `shapes`, or from a
 * spoken text with `track` and `time`. Seen from three angles, whole or taken apart into hat,
 * head, eyes, bill and mouth.
 */
export function BuddyLipSync({
  shapes,
  track,
  time = 0,
  angle = 'front',
  apart = false,
  parts = LIP_SYNC_PARTS,
  expression = 'excited',
  color = 'amber',
  skin = 'ink',
  eyeColor = 'auto',
  intensity = 1,
  animated = true,
  onFrame,
  onMouthMove,
  className,
  ...props
}: BuddyLipSyncProps) {
  const host = useRef<HTMLDivElement>(null)
  const [stage, setStage] = useState<LipSyncStage | null>(null)
  const [failed, setFailed] = useState(false)
  const reduced = useReducedMotion() === true
  const alive = animated && !reduced

  const read = useEffectEvent(() => {
    if (shapes) return toValues(shapes)
    if (!track) return restValues()
    return sampleTrack(track, isMotionValue(time) ? time.get() : time)
  })
  const report = useEffectEvent((values: ReturnType<typeof read>) => onFrame?.(values))
  const locate = useEffectEvent((spot: MouthSpot) => onMouthMove?.(spot))
  const first = useEffectEvent(() => ({ expression, angle }))

  useEffect(() => {
    let mounted = true
    let created: LipSyncStage | undefined
    // three.js loads with the first head, so other pages never pay for it
    import('./stage/create-stage')
      .then(({ createLipSyncStage }) => {
        if (!mounted || !host.current) return
        created = createLipSyncStage({
          host: host.current,
          ...first(),
          read,
          onFrame: report,
          onMouthMove: locate,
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
  const settled = useRef<LipSyncStage | null>(null)
  const over = useEffectEvent((seconds: number) =>
    reduced || settled.current !== stage ? 0 : seconds,
  )
  useEffect(() => stage?.setColors(color, skin, eyeColor), [stage, color, skin, eyeColor])
  useEffect(() => stage?.setAnimated(alive), [stage, alive])
  useEffect(() => stage?.setExpression(expression), [stage, expression])
  useEffect(() => stage?.setIntensity(intensity), [stage, intensity])
  useEffect(() => stage?.setParts(parts), [stage, parts])
  useEffect(() => stage?.setAngle(angle, over(TURN_TIME)), [stage, angle])
  useEffect(() => stage?.setApart(apart, over(APART_TIME)), [stage, apart])
  // a still head is only drawn again when its mouth has changed
  useEffect(() => stage?.invalidate(), [stage, shapes, track, time])
  useEffect(() => {
    if (!stage || !isMotionValue(time)) return
    return time.on('change', stage.invalidate)
  }, [stage, time])
  useEffect(() => {
    settled.current = stage
  }, [stage])

  return (
    <div
      data-slot="buddy-lip-sync"
      data-ready={stage !== null || failed}
      data-angle={angle}
      className={cn('relative isolate aspect-square w-full overflow-hidden', className)}
      {...props}
    >
      {failed ? (
        <p className="absolute inset-0 grid place-items-center p-6 text-sm text-muted-foreground">
          This browser cannot show 3D.
        </p>
      ) : (
        <div
          ref={host}
          role="img"
          aria-label={`The head of a toy in a knitted hat, seen from the ${angle === 'three-quarter' ? 'front left' : angle}${apart ? ', taken apart' : ''}${track ? ', speaking' : ''}.`}
          className={cn(
            'absolute inset-0 opacity-0 transition-opacity duration-300',
            stage && 'opacity-100',
          )}
        />
      )}
    </div>
  )
}
