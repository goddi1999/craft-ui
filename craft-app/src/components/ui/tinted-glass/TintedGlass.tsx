import { useEffect, useEffectEvent, useRef } from 'react'

import { useFilm } from '@/hooks/use-film'
import { cn } from '@/lib/utils'

import { SCENES } from './tinted-glass.constants'
import { rangeOf, sceneAt } from './tinted-glass.motion'
import { createStage } from './tinted-glass.stage'
import type { TintedGlassProps, TintedGlassScene } from './tinted-glass.types'

const NO_PHOTOS: readonly string[] = []

/**
 * A short film about coloured glass: it bends and tints whatever lies behind it. Five scenes, each a
 * function of time, drawn by one shader per scene. With reduced motion it shows one still moment.
 */
export function TintedGlass({
  scene = 'all',
  playing = true,
  speed = 1,
  photos = NO_PHOTOS,
  onSceneChange,
  ref,
  className,
  ...props
}: TintedGlassProps) {
  const shown = useRef<TintedGlassScene | null>(null)
  const { box, canvas, stage, redraw } = useFilm({
    ref,
    create: createStage,
    ...rangeOf(scene),
    still: SCENES.find(({ name }) => name === scene)?.still ?? SCENES[0].still,
    playing,
    speed,
    onDraw: (time) => {
      const { name } = sceneAt(time)
      if (shown.current === name) return
      shown.current = name
      onSceneChange?.(name)
    },
  })

  const show = useEffectEvent((index: number, image: HTMLImageElement) => {
    stage.current?.setPhoto(index, image)
    redraw()
  })
  useEffect(() => {
    let current = true
    for (const [index, source] of photos.slice(0, 6).entries()) {
      const image = new Image()
      image.crossOrigin = 'anonymous'
      image.src = source
      // a picture that does not load leaves the painted flower in place
      image.decode().then(
        () => current && show(index, image),
        () => undefined,
      )
    }
    return () => {
      current = false
    }
  }, [photos])

  return (
    <div
      {...props}
      ref={box}
      data-slot="tinted-glass"
      className={cn('relative isolate aspect-[1276/720] w-full overflow-hidden rounded-2xl bg-[#e9eced]', className)}
    >
      <canvas
        ref={canvas}
        role="img"
        aria-label="Buttons, a clock and a toolbar made of coloured glass"
        className="absolute inset-0 size-full"
      />
    </div>
  )
}
