import { useCallback, useImperativeHandle, useMemo, useRef, type ReactNode, type Ref } from 'react'

import type { PaletteColor } from '@/lib/colors'

import { FilmContext } from './film-context'
import { DEFAULT_ACCENT, INKS, STAGE } from './hello-film.constants'
import type { Draw, FilmStageHandle } from './hello-film.types'
import { accentsOf } from './hello-film.utils'

type FilmStageProps = {
  /** Whoever keeps the time calls `show` with a frame. */
  ref: Ref<FilmStageHandle>
  label: string
  /** The frame before the first `show`. */
  from?: number
  crop?: readonly [x: number, y: number, width: number, height: number]
  accent?: PaletteColor
  /** Behind the picture. */
  ground?: string
  overlay?: ReactNode
  children: ReactNode
}

/** The picture of a film without a clock. The parts inside draw themselves for the frame it shows. */
export function FilmStage({
  ref,
  label,
  from = 0,
  crop = [0, 0, STAGE.width, STAGE.height],
  accent = DEFAULT_ACCENT,
  ground = INKS.black,
  overlay,
  children,
}: FilmStageProps) {
  const draws = useRef(new Set<Draw>())
  const frame = useRef(from)

  useImperativeHandle(
    ref,
    () => ({
      show(next) {
        frame.current = next
        for (const draw of draws.current) draw(next)
      },
    }),
    [],
  )
  const add = useCallback((draw: Draw) => {
    draws.current.add(draw)
    draw(frame.current)
    return () => void draws.current.delete(draw)
  }, [])
  const film = useMemo(() => ({ add, ...accentsOf(accent) }), [add, accent])

  return (
    <FilmContext value={film}>
      <div className="relative">
        <svg
          role="img"
          aria-label={label}
          viewBox={crop.join(' ')}
          className="block w-full"
          style={{ aspectRatio: `${crop[2]} / ${crop[3]}`, background: ground }}
        >
          {children}
        </svg>
        {overlay}
      </div>
    </FilmContext>
  )
}
