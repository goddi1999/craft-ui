import { useReducedMotion } from 'motion/react'
import { useEffect, useEffectEvent, useImperativeHandle, useRef, useState } from 'react'

import { cn } from '@/lib/utils'

import { STILL_AT } from './pixel-dive.timeline'
import type { PixelDiveProps } from './pixel-dive.types'
import type { DiveStage } from './stage/create-stage'

/**
 * One still picture as a dive: objects drift apart on a display in a dark room until they fill it,
 * then the camera falls into the picture, down to beads and drops. Drawn live, not a video.
 * With reduced motion it shows the picture on the display, and only `play` moves it.
 */
export function PixelDive({
  autoPlay = true,
  loop = true,
  speed = 1,
  fade = true,
  room = true,
  ease,
  src = '/pixel-dive',
  label = 'Glossy, furry and silver shapes fill a display in a dark room, and the view dives in between them.',
  onTimeChange,
  onPlayingChange,
  onFrame,
  className,
  ref,
  ...props
}: PixelDiveProps) {
  const host = useRef<HTMLDivElement>(null)
  const [stage, setStage] = useState<DiveStage | null>(null)
  const [failed, setFailed] = useState(false)
  const [progress, setProgress] = useState(0)
  const reduced = useReducedMotion() === true

  const handleTime = useEffectEvent((second: number) => onTimeChange?.(second))
  const handlePlaying = useEffectEvent((playing: boolean) => onPlayingChange?.(playing))

  const handleFrame = useEffectEvent((canvas: HTMLCanvasElement) => onFrame?.(canvas))

  useEffect(() => {
    let mounted = true
    let created: DiveStage | undefined
    // three.js loads with the first butterfly, so other pages never pay for it
    import('./stage/create-stage')
      .then(({ createStage }) => {
        if (!mounted || !host.current) return
        return createStage({
          host: host.current,
          src,
          hasRoom: room,
          onFrame: (canvas) => handleFrame(canvas),
          onProgress: (share) => mounted && setProgress(share),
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
  useEffect(() => stage?.setFade(fade), [stage, fade])
  useEffect(() => stage?.setEase(ease), [stage, ease])

  const begin = useEffectEvent(() => {
    if (reduced || !autoPlay) stage?.seek(STILL_AT)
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
      data-slot="pixel-dive"
      data-ready={stage !== null || failed}
      role="img"
      aria-label={label}
      className={cn('relative isolate aspect-[16/10] w-full overflow-hidden bg-black', className)}
      {...props}
    >
      {failed ? (
        <img src={`${src}/still.webp`} alt="" className="absolute inset-0 size-full object-contain" />
      ) : (
        <>
          <div
            ref={host}
            className={cn(
              'absolute inset-0 opacity-0 transition-opacity duration-300 ease-out',
              stage && 'opacity-100',
            )}
          />
          {/* it waits before it shows, so a fast load never flashes a bar */}
          <div
            aria-hidden
            className={cn(
              'absolute top-1/2 left-1/2 h-px w-24 -translate-x-1/2 overflow-hidden bg-white/15 opacity-100 transition-opacity delay-300 duration-200 ease-out starting:opacity-0',
              stage && 'opacity-0 delay-0',
            )}
          >
            <div
              className="h-full origin-left bg-white/70 transition-transform duration-200 ease-out"
              style={{ transform: `scaleX(${progress})` }}
            />
          </div>
        </>
      )}
    </div>
  )
}
