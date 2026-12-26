import { useMemo, type CSSProperties } from 'react'

import { GLOW_TONES } from '@/lib/colors'
import { cn } from '@/lib/utils'

import type { GlowStageProps } from './glow-reveal.types'
import { GlowStageContext } from './glow-stage-context'

/** The page the light builds up: it holds the settings and the shared start of every block. */
export function GlowStage({
  variant = 'sweep',
  tone = 'azure',
  speed = 1,
  playKey = 0,
  className,
  style,
  children,
  ...props
}: GlowStageProps) {
  const value = useMemo(() => ({ variant, speed, playKey }), [variant, speed, playKey])

  return (
    <GlowStageContext value={value}>
      <div
        data-glow-stage
        data-slot="glow-stage"
        className={cn('relative', className)}
        style={
          {
            '--glow': GLOW_TONES[tone].beam,
            '--glow-haze': GLOW_TONES[tone].haze,
            ...style,
          } as CSSProperties
        }
        {...props}
      >
        {children}
      </div>
    </GlowStageContext>
  )
}
