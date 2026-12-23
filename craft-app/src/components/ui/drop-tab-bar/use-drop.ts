import { useReducedMotion } from 'motion/react'
import { useEffect, useRef, useState, type RefObject } from 'react'

import { BUDDY_COLORS } from '@/components/ui/mushroom-buddy'

import { FALL, HIT_SQUASH, LEAVE, WAVE } from './drop-tab-bar.constants'
import type { DropTabItem, Point } from './drop-tab-bar.types'
import { centerOf, fallFrames, leaveFrames } from './drop-tab-bar.utils'

type DropParts = {
  root: RefObject<HTMLDivElement | null>
  field: RefObject<HTMLDivElement | null>
  falling: RefObject<HTMLSpanElement | null>
  leaving: RefObject<HTMLSpanElement | null>
  icons: RefObject<Map<string, HTMLElement>>
}

/** Lights the field up in a ring that runs outwards from `hit`. */
function sendWave(field: HTMLElement, root: HTMLElement, hit: Point, color: string) {
  for (const icon of field.children) {
    const at = centerOf(icon, root)
    const distance = Math.hypot(at.x - hit.x, at.y - hit.y)
    if (distance > WAVE.reach) continue
    // near the hit the icons light up fully; the ring gets paler on its way out
    const peak = WAVE.rest + (1 - WAVE.rest) * Math.sqrt(1 - distance / WAVE.reach)
    icon.animate(
      [
        {},
        { opacity: peak, color, offset: 0.16 },
        { opacity: peak * 0.85, color, offset: 0.5 },
        {},
      ],
      { duration: WAVE.ms, delay: distance / WAVE.pxPerMs, easing: 'ease-out' },
    )
  }
}

/**
 * Plays the change of tab: the colour of the old one is thrown out, a drop of the new one falls
 * in, and where it hits the icon gives way and a ring runs through the field. Returns the id
 * whose drop has landed.
 */
export function useDrop(
  items: readonly DropTabItem[],
  value: string | undefined,
  parts: DropParts,
) {
  const reduced = useReducedMotion() === true
  const [landed, setLanded] = useState<string | undefined>(undefined)
  const before = useRef<string | undefined>(undefined)

  useEffect(() => {
    const { root, field, falling, leaving, icons } = parts
    const index = items.findIndex((item) => item.id === value)
    const item = items[index]
    const target = item && icons.current.get(item.id)
    if (!root.current || !falling.current || !leaving.current || !item || !target) return

    const side = index % 2 === 0 ? 1 : -1
    const old = items.find((other) => other.id === before.current)
    const oldIcon = old && icons.current.get(old.id)
    before.current = item.id

    const tinted = (frames: Keyframe[], backgroundColor: string) =>
      frames.map((frame) => ({ ...frame, backgroundColor }))

    if (old && oldIcon && !reduced) {
      const from = centerOf(oldIcon, root.current)
      leaving.current.animate(tinted(leaveFrames(from, side), BUDDY_COLORS[old.color]), LEAVE.ms)
    }

    const hit = centerOf(target, root.current)
    const color = BUDDY_COLORS[item.color]
    const fall = falling.current.animate(
      tinted(fallFrames(hit, side), color),
      reduced ? 0 : FALL.ms,
    )
    fall.onfinish = () => {
      setLanded(item.id)
      if (reduced || !root.current) return
      target.animate(
        { transform: [...HIT_SQUASH.frames] },
        {
          duration: HIT_SQUASH.ms,
          easing: HIT_SQUASH.easing,
        },
      )
      if (field.current) sendWave(field.current, root.current, hit, color)
    }
    return () => fall.cancel()
    // the parts are refs: they do not change
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, items, reduced])

  return landed === value ? landed : undefined
}
