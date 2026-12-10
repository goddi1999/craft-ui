import { useReducedMotion } from 'motion/react'

import { LEVELS, WORDS } from './password-meter.constants'
import type { PasswordVariantProps } from './password-meter.types'
import { scorePassword } from './password-meter.utils'
import { StrengthBar, StrengthWord } from './password-meter-parts'

/** Four bars that fill one after another, red to green, and a word that rises in. */
export function PasswordBars({ value, id, hint }: PasswordVariantProps) {
  const reduced = useReducedMotion() === true
  const score = scorePassword(value)
  // every filled bar takes the colour of the current score; red while it is still too short
  const level = LEVELS[Math.max(0, score - 1)]

  return (
    <>
      <div className="flex gap-1.5">
        {LEVELS.map((_, index) => (
          <StrengthBar
            key={index}
            index={index}
            filled={index < score}
            color={level.bar}
            reduced={reduced}
          />
        ))}
      </div>
      <div className="mt-2.5 flex items-baseline justify-between gap-3 text-xs whitespace-nowrap">
        <StrengthWord
          id={`${id}-strength`}
          score={score}
          word={WORDS[score]}
          color={score > 0 ? level.text : 'text-muted-foreground'}
          reduced={reduced}
        />
        <span className="text-right text-[11px] whitespace-normal text-muted-foreground">{hint}</span>
      </div>
    </>
  )
}
