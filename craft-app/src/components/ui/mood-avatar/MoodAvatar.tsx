import { useId, type CSSProperties } from 'react'

import { cn } from '@/lib/utils'

import { Brow, Eye, Mouth } from './mood-avatar-parts'
import { BLINK_S, MOOD_COLORS, MOOD_FACES, MOTION_S, SHAPE_CLASS } from './mood-avatar.constants'
import type { MoodAvatarProps } from './mood-avatar.types'
import './mood-avatar.css'

const SIDES = [-1, 1] as const

/** Seconds into the loops a face starts, so avatars side by side do not blink together. */
const phaseOf = (id: string) =>
  [...id].reduce((sum, letter) => (sum * 31 + letter.charCodeAt(0)) % 997, 7) / 100

/**
 * A flat coloured avatar with a cartoon face. Twelve expressions, and only the eyes move by
 * themselves: they blink, glance, roll or nod off, depending on the mood.
 */
export function MoodAvatar({
  expression = 'happy',
  color = 'blue',
  shape = 'full',
  size = 64,
  animated = true,
  eyesOnly = false,
  label,
  className,
  style,
  ...props
}: MoodAvatarProps) {
  const id = useId()
  const { split, y, eyes, brows, mouth, motion } = MOOD_FACES[expression]
  const body = color in MOOD_COLORS ? MOOD_COLORS[color as keyof typeof MOOD_COLORS] : color

  return (
    <svg
      data-slot="mood-avatar"
      data-expression={expression}
      data-motion={motion}
      data-animated={animated || undefined}
      viewBox="0 0 100 100"
      width={size}
      height={size}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={cn('shrink-0 overflow-hidden', SHAPE_CLASS[shape], className)}
      style={
        {
          '--mood-body': body,
          '--mood-phase': `-${phaseOf(id)}s`,
          '--mood-blink-s': `${BLINK_S}s`,
          '--mood-motion-s': `${MOTION_S}s`,
          ...style,
        } as CSSProperties
      }
      {...props}
    >
      {SIDES.map((side, index) => (
        <Eye
          key={side}
          pose={eyes[index]}
          side={side}
          split={split}
          y={y}
          clipId={`${id}-eye-${index}`}
        />
      ))}
      {!eyesOnly && (
        <>
          {SIDES.map((side, index) => (
            <Brow key={side} pose={brows[index]} side={side} split={split} y={y} />
          ))}
          <Mouth {...mouth} />
        </>
      )}
    </svg>
  )
}
