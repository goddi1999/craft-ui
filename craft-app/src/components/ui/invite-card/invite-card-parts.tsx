import { motion, useReducedMotion } from 'motion/react'
import type { ReactNode } from 'react'

import { cn } from '@/lib/utils'

import { LINE_FROM, LINE_IN, LINE_TO, POP, POP_LAG } from './invite-card.constants'
import type { InviteCardPicture } from './invite-card.types'

type InviteLineProps = {
  delay: number
  className?: string
  children: ReactNode
}

/** One line of the card, rising into focus when its turn comes. */
export function InviteLine({ delay, className, children }: InviteLineProps) {
  const reduced = useReducedMotion() === true
  return (
    <motion.span
      className={cn('flex items-center justify-center gap-2', className)}
      initial={reduced ? { opacity: 0 } : LINE_FROM}
      animate={reduced ? { opacity: 1 } : LINE_TO}
      transition={{ ...LINE_IN, delay }}
    >
      {children}
    </motion.span>
  )
}

type InvitePictureProps = {
  picture: InviteCardPicture
  delay: number
  /** Degrees it rests at. */
  tilt?: number
  className?: string
}

/** A small framed picture that sits in the sentence like a word. */
export function InvitePicture({ picture, delay, tilt = 0, className }: InvitePictureProps) {
  const reduced = useReducedMotion() === true
  const rest = `scale(1) rotate(${tilt}deg)`
  return (
    <motion.img
      src={picture.src}
      alt={picture.alt}
      draggable={false}
      className={cn(
        'size-[1.4em] shrink-0 border-2 border-card bg-muted object-cover shadow-lg shadow-foreground/15',
        className,
      )}
      initial={{ opacity: 0, transform: reduced ? rest : `scale(0.6) rotate(${tilt * -2}deg)` }}
      animate={{ opacity: 1, transform: rest }}
      transition={{ ...POP, delay: delay + POP_LAG }}
    />
  )
}

type InviteTokenProps = { delay: number; tilt?: number; className?: string; children: ReactNode }

/** Anything else that stands in the sentence like a word: it lands with the same small bounce. */
export function InviteToken({ delay, tilt = 0, className, children }: InviteTokenProps) {
  const reduced = useReducedMotion() === true
  const rest = `scale(1) rotate(${tilt}deg)`
  return (
    <motion.span
      aria-hidden
      className={cn('shrink-0', className)}
      initial={{ opacity: 0, transform: reduced ? rest : `scale(0.6) rotate(${tilt * -2}deg)` }}
      animate={{ opacity: 1, transform: rest }}
      transition={{ ...POP, delay: delay + POP_LAG }}
    >
      {children}
    </motion.span>
  )
}
