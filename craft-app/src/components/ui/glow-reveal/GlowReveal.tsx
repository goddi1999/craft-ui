import { useRef } from 'react'

import { cn } from '@/lib/utils'

import './glow-reveal.css'
import type { GlowRevealProps } from './glow-reveal.types'
import { useGlowStage } from './glow-stage-context'
import { useGlowPlayback } from './use-glow-playback'

/**
 * Builds one block out of light: a soft glow gathers into its outline while the content is wiped in,
 * then the light crosses it and goes out. Give it the block's corner radius.
 */
export function GlowReveal({
  row = 0,
  item = 0,
  playKey = 0,
  className,
  children,
  ...props
}: GlowRevealProps) {
  const root = useRef<HTMLDivElement>(null)
  const { variant } = useGlowStage()
  useGlowPlayback(root, { row, item, playKey })

  return (
    <div ref={root} data-slot="glow-reveal" className={cn('relative', className)} {...props}>
      <div data-glow="content" className="h-full rounded-[inherit]">
        {children}
      </div>
      <div aria-hidden className="glow-light">
        <div data-glow="mist" className="glow-mist" />
        <div data-glow="outline" className="glow-outline" />
        {variant === 'trace' ? (
          <>
            <div className="glow-bloom">
              <div data-glow="ring" data-trace className="glow-ring">
                <div data-glow="mover" className="glow-comet" />
              </div>
            </div>
            <div data-glow="ring" data-trace className="glow-ring">
              <div data-glow="mover" className="glow-comet" />
            </div>
          </>
        ) : (
          <>
            <div className="glow-pane">
              <div data-glow="mover" className="glow-beam" />
            </div>
            <div className="glow-ring">
              <div data-glow="mover" className="glow-beam" />
            </div>
          </>
        )}
      </div>
    </div>
  )
}
