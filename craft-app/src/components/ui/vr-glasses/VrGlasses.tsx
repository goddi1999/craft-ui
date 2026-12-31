import { cn } from '@/lib/utils'

import { GlassesCanvas } from './GlassesCanvas'
import { useGlassesStage } from './use-glasses-stage'
import type { VrGlassesProps } from './vr-glasses.types'

/** Only the glasses, on a clear ground: they float, can be dragged, and spin when asked to. */
export function VrGlasses({ spins = 0, className, ...props }: VrGlassesProps) {
  const { host, isReady, handleKeyDown } = useGlassesStage({ spins })

  return (
    <div
      data-slot="vr-glasses"
      data-ready={isReady}
      className={cn('relative isolate aspect-video w-full overflow-hidden', className)}
      {...props}
    >
      <GlassesCanvas host={host} isReady={isReady} onKeyDown={handleKeyDown} />
    </div>
  )
}
