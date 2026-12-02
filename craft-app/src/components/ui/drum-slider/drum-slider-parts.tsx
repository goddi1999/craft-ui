import { motion, useReducedMotion, useSpring, useTransform, type MotionValue } from 'motion/react'
import { useEffect, useState } from 'react'

import { cn } from '@/lib/utils'

import { DRUM_RADIUS, DRUM_SPRING, FACE_ANGLE, FACE_HEIGHT, FACES } from './drum-slider.constants'
import type { DrumNumberProps } from './drum-slider.types'
import { faceOpacity, shortestTurn } from './drum-slider.utils'

const DIGITS = Array.from({ length: FACES }, (_, index) => index)

function DrumFace({ angle, digit }: { angle: MotionValue<number>; digit: number }) {
  const opacity = useTransform(angle, (value) => faceOpacity(value, digit))
  return (
    <motion.span
      className="absolute inset-x-0 top-0 flex items-center justify-center [backface-visibility:hidden]"
      style={{
        height: `${FACE_HEIGHT}em`,
        transform: `rotateX(${digit * FACE_ANGLE}deg) translateZ(${DRUM_RADIUS}em)`,
        opacity,
      }}
    >
      {digit}
    </motion.span>
  )
}

/**
 * One digit on a ten-sided drum. The drum keeps a running angle so it always turns the short
 * way: counting up rolls the next digit in from above, counting down from below.
 */
function DrumDigit({ digit }: { digit: number }) {
  const reduced = useReducedMotion()
  const [track, setTrack] = useState({ digit, angle: -digit * FACE_ANGLE })
  let target = track.angle
  if (track.digit !== digit) {
    target = track.angle - shortestTurn(track.digit, digit) * FACE_ANGLE
    setTrack({ digit, angle: target })
  }

  const angle = useSpring(target, DRUM_SPRING)
  useEffect(() => {
    if (reduced) angle.jump(target)
    else angle.set(target)
  }, [angle, target, reduced])

  const transform = useTransform(angle, (value) => `translateZ(${-DRUM_RADIUS}em) rotateX(${value}deg)`)

  return (
    <span className="relative inline-block [perspective:5em]" style={{ height: `${FACE_HEIGHT}em` }}>
      {/* sizes the drum to one tabular digit */}
      <span className="invisible">0</span>
      <motion.span className="absolute inset-0 [transform-style:preserve-3d]" style={{ transform }}>
        {DIGITS.map((face) => (
          <DrumFace key={face} angle={angle} digit={face} />
        ))}
      </motion.span>
    </span>
  )
}

/** A whole number read out on drums, one per digit, keyed from the right so units stay put. */
export function DrumNumber({ value, className }: DrumNumberProps) {
  const text = String(Math.round(Math.abs(value)))
  const chars = Array.from(text)
  return (
    <span aria-hidden className={cn('inline-flex leading-none tabular-nums', className)}>
      {value < 0 ? <span>−</span> : null}
      {chars.map((char, index) => (
        <DrumDigit key={chars.length - 1 - index} digit={Number(char)} />
      ))}
    </span>
  )
}
