import { motion, useTransform, type MotionValue } from 'motion/react'

import { BURST, OUT_SPRING, STAGGER } from './waitlist-card.constants'
import type { WaitlistPiece } from './waitlist-card.types'

type CollagePieceProps = {
  piece: WaitlistPiece
  index: number
  burst: boolean
  reduced: boolean
  /** The pointer's place over the section, from -1 to 1, already smoothed. */
  pointerX: MotionValue<number>
  pointerY: MotionValue<number>
  drift: number
}

/**
 * One piece of the collage. The outer box spans the card, so percentages in its transform are
 * the card's own: it starts with the piece behind the middle of the card and springs it out.
 */
export function CollagePiece({
  piece,
  index,
  burst,
  reduced,
  pointerX,
  pointerY,
  drift,
}: CollagePieceProps) {
  const reach = drift * piece.depth
  const shift = useTransform(() => {
    const x = -pointerX.get() * reach
    const y = -pointerY.get() * reach
    return `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px)`
  })

  const outward = burst && !reduced ? BURST : 1
  const place = (share: number) =>
    `translate(${((piece.x - 50) * share).toFixed(2)}%, ${((piece.y - 50) * share).toFixed(2)}%)`

  return (
    <motion.div
      data-slot="waitlist-card-piece"
      className="pointer-events-none absolute inset-0 grid place-items-center"
      initial={{ transform: place(reduced ? 1 : 0.45), opacity: 0 }}
      animate={{ transform: place(outward), opacity: 1 }}
      transition={{ ...OUT_SPRING, delay: burst ? 0 : index * STAGGER }}
    >
      <motion.div style={{ transform: shift, width: piece.width }}>
        <div className="drop-shadow-lg" style={{ rotate: `${piece.rotate}deg` }}>
          {piece.art}
        </div>
      </motion.div>
    </motion.div>
  )
}
