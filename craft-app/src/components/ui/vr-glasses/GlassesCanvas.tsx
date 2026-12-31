import type { KeyboardEventHandler, RefObject } from 'react'

import { cn } from '@/lib/utils'

type GlassesCanvasProps = {
  host: RefObject<HTMLDivElement | null>
  isReady: boolean
  isWorn?: boolean
  onKeyDown: KeyboardEventHandler
}

/** The box the stage draws in. Drag it or use the arrow keys to turn the glasses. */
export const GlassesCanvas = ({ host, isReady, isWorn = false, onKeyDown }: GlassesCanvasProps) => (
  <div
    ref={host}
    data-slot="vr-glasses-canvas"
    role="img"
    aria-label="VR glasses with a dark one-piece front. Use the arrow keys to turn them."
    tabIndex={0}
    inert={isWorn}
    onKeyDown={onKeyDown}
    className={cn(
      'absolute inset-0 touch-pan-y opacity-0 outline-none select-none transition-opacity duration-300 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset',
      isReady && 'opacity-100',
      isWorn ? 'pointer-events-none' : 'cursor-grab active:cursor-grabbing',
    )}
  />
)
