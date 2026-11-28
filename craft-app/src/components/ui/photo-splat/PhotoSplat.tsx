import { useRef } from 'react'

import { cn } from '@/lib/utils'

import type { PhotoSplatProps } from './photo-splat.types'
import { useSplatStage } from './use-splat-stage'

/**
 * A stage for a single-photo Gaussian splat: drag to orbit, right-drag or two
 * fingers to pan, scroll or pinch to move closer. Children render above the
 * canvas, for captions, spinners or a custom cursor.
 */
export function PhotoSplat({
  source,
  sway = true,
  onReady,
  onError,
  className,
  children,
  ...props
}: PhotoSplatProps) {
  const hostRef = useRef<HTMLDivElement>(null)
  useSplatStage(hostRef, { source, sway, onReady, onError })

  return (
    <div
      data-slot="photo-splat"
      className={cn('relative isolate overflow-hidden bg-black', className)}
      {...props}
    >
      <div ref={hostRef} className="absolute inset-0" />
      {children}
    </div>
  )
}
