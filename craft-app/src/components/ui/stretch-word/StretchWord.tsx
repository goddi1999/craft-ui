import { useEffect, useEffectEvent, useState } from 'react'
import { useReducedMotion } from 'motion/react'

import { cn } from '@/lib/utils'

import { INTERVAL_MS, TONE_CLASSES, VARIANT_CLASSES } from './stretch-word.constants'
import type { StretchWordProps } from './stretch-word.types'
import { toItem, wrap } from './stretch-word.utils'
import { useStretch } from './use-stretch'

/**
 * A highlighted word inside a line of text that keeps changing. The next word
 * cuts in at the width of the last one, letters squeezed or pulled, and springs
 * to its own width while the text after it follows. Takes its size from the line.
 */
export function StretchWord(props: StretchWordProps) {
  // nothing to show without a word
  if (props.words.length === 0) return null
  return <StretchWordChip {...props} />
}

function StretchWordChip({
  words,
  index,
  defaultIndex = 0,
  onIndexChange,
  autoPlay = true,
  interval = INTERVAL_MS,
  tone = 'lime',
  variant = 'solid',
  animated = true,
  speed = 1,
  className,
  ...props
}: StretchWordProps) {
  const reduced = useReducedMotion() ?? false
  const [uncontrolled, setUncontrolled] = useState(defaultIndex)
  const current = wrap(index ?? uncontrolled, words.length)
  const word = toItem(words[current])
  const wordTone = word.tone ?? tone
  const wordVariant = word.variant ?? variant

  const { slotRef, chipRef } = useStretch(word.text, { enabled: animated && !reduced, speed })

  const showNext = useEffectEvent(() => {
    const next = wrap(current + 1, words.length)
    if (index === undefined) setUncontrolled(next)
    onIndexChange?.(next)
  })

  // the wait starts over after every change, including one from outside
  useEffect(() => {
    if (!autoPlay || words.length < 2) return
    const timer = setTimeout(() => showNext(), interval)
    return () => clearTimeout(timer)
  }, [autoPlay, interval, words.length, current])

  return (
    <span
      ref={slotRef}
      data-slot="stretch-word"
      data-index={current}
      data-tone={wordTone}
      data-variant={wordVariant}
      className={cn('-my-[0.12em] inline-block whitespace-nowrap', className)}
      {...props}
    >
      <span
        ref={chipRef}
        data-slot="stretch-word-chip"
        className={cn(
          'block w-max origin-left rounded-[0.18em] px-[0.19em] pt-[0.04em] pb-[0.145em] leading-[1.05]',
          TONE_CLASSES[wordTone],
          VARIANT_CLASSES[wordVariant],
        )}
      >
        {word.text}
      </span>
    </span>
  )
}
