import { type RefObject, useEffect, useRef } from 'react'

import { project, type Show } from './stage/projector'

/** Plays a show on the canvas for as long as the component lives, and keeps its options current. */
export function useProjection<Options>(
  canvas: RefObject<HTMLCanvasElement | null>,
  createShow: (options: Options) => Show & { set: (options: Options) => void },
  options: Options,
) {
  const latest = useRef(options)
  const live = useRef<{ set: (options: Options) => void } | null>(null)

  useEffect(() => {
    latest.current = options
    live.current?.set(options)
  })

  useEffect(() => {
    if (!canvas.current) return
    const show = createShow(latest.current)
    show.set(latest.current)
    const projection = project(canvas.current, show)
    live.current = {
      set(next) {
        show.set(next)
        projection.refresh()
      },
    }
    return () => {
      live.current = null
      projection.stop()
    }
  }, [canvas, createShow])
}
