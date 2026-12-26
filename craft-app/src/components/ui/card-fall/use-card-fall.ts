import { useEffect, useRef, type RefObject } from 'react'

import { createCardFall, type CardFallElements, type CardFallEngine } from './card-fall.engine'
import type { CardFallMotion } from './card-fall.types'

export type CardFallRefs = {
  [Name in keyof CardFallElements]: RefObject<CardFallElements[Name] | null>
}

/** Runs the engine on the elements for as long as they are on the page. */
export function useCardFall(refs: CardFallRefs, count: number, motion: CardFallMotion) {
  const engine = useRef<CardFallEngine>(null)
  const latest = useRef(motion)

  useEffect(() => {
    latest.current = motion
    engine.current?.setMotion(motion)
  }, [motion])

  useEffect(() => {
    const root = refs.root.current
    const hero = refs.hero.current
    const stage = refs.stage.current
    const word = refs.word.current
    const sheet = refs.sheet.current
    const grid = refs.grid.current
    if (!root || !hero || !stage || !word || !sheet || !grid || count === 0) return

    const created = createCardFall({ root, hero, stage, word, sheet, grid }, latest.current)
    engine.current = created
    return () => {
      created.destroy()
      engine.current = null
    }
  }, [refs, count])
}
