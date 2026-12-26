import { useCallback, useRef, useState } from 'react'

import type { SpeechBubbleSide } from '@/components/ui/speech-bubble'

import type { MouthSpot } from './buddy-lip-sync.types'

/** Px the bubble keeps from the edge of the picture. */
const EDGE = 8
/** Px under the mouth where the tip of the tail starts. */
const DROP = 16
/** The head sways as it speaks; smaller moves are left out, so that the words can be read. */
const STILL = 10
/** A mouth this far left of the middle, as a share of the width, is a face looking left. */
const LOOKS_LEFT = 0.04

/**
 * Keeps a bubble under the mouth, beside it on `side`, and inside the picture. It is moved on the
 * element itself: the mouth is reported every frame and React should not render for that.
 */
export function useMouthBubble(wanted: SpeechBubbleSide | 'auto') {
  const [facing, setFacing] = useState<SpeechBubbleSide>('right')
  const side = wanted === 'auto' ? facing : wanted
  const spot = useRef<MouthSpot | null>(null)
  const element = useRef<HTMLDivElement | null>(null)
  const placed = useRef<{ x: number; y: number } | null>(null)

  const place = useCallback((node: HTMLDivElement, at: MouthSpot, from: SpeechBubbleSide) => {
    const { offsetWidth: width, offsetHeight: height } = node
    // the stage can be taller than the picture, which leaves the bubble room under the mouth
    const room = node.offsetParent?.clientHeight ?? at.height
    const wantedX = from === 'right' ? at.right - EDGE : at.left - width + EDGE
    const x = Math.max(EDGE, Math.min(wantedX, at.width - width - EDGE))
    const y = Math.max(EDGE, Math.min(at.y + DROP, room - height - EDGE))
    const last = placed.current
    if (last && Math.abs(x - last.x) < STILL && Math.abs(y - last.y) < STILL) return
    placed.current = { x, y }
    node.style.translate = `${x}px ${y}px`
  }, [])

  const follow = (next: MouthSpot) => {
    spot.current = next
    const middle = (next.left + next.right) / 2
    const looks = middle < next.width * (0.5 - LOOKS_LEFT) ? 'left' : 'right'
    setFacing(looks)
    if (element.current) place(element.current, next, wanted === 'auto' ? looks : wanted)
  }

  // a new line changes the size of the bubble, also while the head stands still
  const ref = useCallback(
    (node: HTMLDivElement | null) => {
      element.current = node
      if (!node) return
      const resize = new ResizeObserver(() => {
        placed.current = null
        if (spot.current) place(node, spot.current, side)
      })
      resize.observe(node)
      return () => {
        resize.disconnect()
        element.current = null
      }
    },
    [place, side],
  )

  return { ref, follow, side }
}
