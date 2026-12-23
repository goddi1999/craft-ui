import { useRef } from 'react'

import { cn } from '@/lib/utils'

import { DEFAULT_HEIGHT, GLOW_COLORS } from './voice-glow.constants'
import type { VoiceGlowProps } from './voice-glow.types'
import { useVoiceGlow } from './use-voice-glow'

/**
 * A glow of colours along the bottom edge of whatever it wraps. It rises with a voice while
 * listening and sweeps from side to side while the answer is thought through. The loudness
 * comes from a microphone `stream` or from `level`.
 */
export function VoiceGlow({
  state,
  stream = null,
  level,
  look = 'pixel',
  colors = GLOW_COLORS,
  glowHeight = DEFAULT_HEIGHT,
  className,
  children,
  ...props
}: VoiceGlowProps) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const shown = state ?? (stream || level !== undefined ? 'listening' : 'idle')
  useVoiceGlow(canvas, { state: shown, stream, level, look, colors })

  return (
    <div
      data-slot="voice-glow"
      data-state={shown}
      className={cn('relative isolate overflow-hidden', className)}
      {...props}
    >
      <canvas
        ref={canvas}
        aria-hidden
        style={{ height: glowHeight }}
        className={cn(
          'pointer-events-none absolute inset-x-0 bottom-0 -z-10 w-full',
          look === 'soft' && 'origin-bottom scale-y-125 blur-md',
        )}
      />
      {children}
    </div>
  )
}
