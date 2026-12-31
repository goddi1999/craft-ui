import { useReducedMotion } from 'motion/react'
import { useEffect, useEffectEvent, useImperativeHandle, useRef, useState } from 'react'

import { cn } from '@/lib/utils'

import { DURATION } from './butterfly-bloom.timeline'
import type { ButterflyBloomProps } from './butterfly-bloom.types'
import type { BloomStage } from './stage/create-stage'

/**
 * One still picture brought to life: a panel swings up out of the dark, and the butterfly on it
 * tumbles out of a bud, unrolls its wings and lights up the ground. Drawn live, not a video.
 * With reduced motion it shows the open butterfly at once, and only `play` moves it.
 */
export function ButterflyBloom({
  autoPlay = true,
  loop = false,
  speed = 1,
  breathe = true,
  room = true,
  src = '/butterfly-bloom',
  label = 'A butterfly with green, pink and violet wings unfolds on a display in a dark room.',
  onTimeChange,
  onPlayingChange,
  onFrame,
  className,
  ref,
  ...props
}: ButterflyBloomProps) {
  const host = useRef<HTMLDivElement>(null)
  const [stage, setStage] = useState<BloomStage | null>(null)
  const [failed, setFailed] = useState(false)
  const reduced = useReducedMotion() === true

  const handleTime = useEffectEvent((second: number) => onTimeChange?.(second))
  const handlePlaying = useEffectEvent((playing: boolean) => onPlayingChange?.(playing))

  const handleFrame = useEffectEvent((canvas: HTMLCanvasElement) => onFrame?.(canvas))

  useEffect(() => {
    let mounted = true
    let created: BloomStage | undefined
    // three.js loads with the first butterfly, so other pages never pay for it
    import('./stage/create-stage')
      .then(({ createStage }) => {
        if (!mounted || !host.current) return
        return createStage({
          host: host.current,
          src,
          hasRoom: room,
          onFrame: (canvas) => handleFrame(canvas),
          onTime: (second) => handleTime(second),
          onPlaying: (playing) => handlePlaying(playing),
        })
      })
      .then((next) => {
        if (!next) return
        if (!mounted) return next.dispose()
        created = next
        setFailed(false)
        setStage(next)
      })
      .catch(() => mounted && setFailed(true))
    return () => {
      mounted = false
      created?.dispose()
      setStage(null)
    }
  }, [src, room])

  useEffect(() => stage?.setSpeed(speed), [stage, speed])
  useEffect(() => stage?.setLoop(loop && !reduced), [stage, loop, reduced])
  useEffect(() => stage?.setBreathe(breathe && !reduced), [stage, breathe, reduced])

  const begin = useEffectEvent(() => {
    if (reduced || !autoPlay) stage?.seek(DURATION)
    else stage?.play()
  })
  useEffect(() => begin(), [stage])

  useImperativeHandle(
    ref,
    () => ({
      play: () => stage?.play(),
      pause: () => stage?.pause(),
      seek: (second) => stage?.seek(second),
    }),
    [stage],
  )

  return (
    <div
      data-slot="butterfly-bloom"
      data-ready={stage !== null || failed}
      role="img"
      aria-label={label}
      className={cn('relative isolate aspect-[16/10] w-full overflow-hidden bg-black', className)}
      {...props}
    >
      {failed ? (
        <img src={`${src}/still.webp`} alt="" className="absolute inset-0 size-full object-contain" />
      ) : (
        <div
          ref={host}
          className={cn(
            'absolute inset-0 opacity-0 transition-opacity duration-300 ease-out',
            stage && 'opacity-100',
          )}
        />
      )}
    </div>
  )
}
