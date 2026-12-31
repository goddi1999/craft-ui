import { createContext, use, useEffectEvent, useLayoutEffect, useRef } from 'react'

import type { Draw } from './hello-film.types'

type Film = {
  /** Adds what draws a part, shows it at once, and returns how to take it out again. */
  add: (draw: Draw) => () => void
  /** The accent on black, on paper, and as a thin line on paper. */
  accent: string
  accentLine: string
}

export const FilmContext = createContext<Film | null>(null)

export function useFilmStage() {
  const film = use(FilmContext)
  if (!film) throw new Error('A film part has to stand inside <FilmPlayer>')
  return film
}

/**
 * Draws a part for one frame. Everything depends on the frame alone, never on the frame before, so a
 * part can be taken out of the film and played, dragged and reversed by itself. Outside `from` and
 * `to` the group is hidden and nothing is drawn.
 */
export function usePart<Group extends SVGElement | HTMLElement = SVGGElement>(
  from: number,
  to: number,
  draw: (frame: number, group: Group) => void,
) {
  const { add } = useFilmStage()
  const root = useRef<Group>(null)
  const show = useEffectEvent((frame: number) => {
    const group = root.current
    if (!group) return
    const visible = frame >= from && frame < to
    group.style.display = visible ? '' : 'none'
    if (visible) draw(frame, group)
  })
  // no dependencies: a changed prop is drawn at once, even while the film stands still
  useLayoutEffect(() => add((frame) => show(frame)))
  return root
}
