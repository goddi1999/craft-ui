import { Check, Copy, Minus, Plus, RotateCcw } from 'lucide-react'
import type { Ref } from 'react'

import { useCopy } from '@/hooks'
import { cn } from '@/lib/utils'

import type { MacBookCamera } from './macbook-pro.types'
import { cameraCode } from './macbook-pro.utils'

const button = cn(
  'grid size-11 shrink-0 place-items-center rounded-full text-neutral-300 hover:text-white',
  'transition-[color,scale] duration-150 ease-out active:scale-[0.97] motion-reduce:transition-none',
  'outline-none focus-visible:ring-2 focus-visible:ring-white/70',
)

type CameraBarProps = {
  /** The line with the coordinates. The caller writes into it, so a moving camera renders nothing. */
  lineRef: Ref<HTMLSpanElement>
  onZoom: (factor: number) => void
  onReset: () => void
  getCamera: () => MacBookCamera | undefined
}

/** Zoom, the way back, and where the camera is, with a button that copies it. */
export function CameraBar({ lineRef, onZoom, onReset, getCamera }: CameraBarProps) {
  const { copied, copy } = useCopy()
  const handleCopy = () => {
    const camera = getCamera()
    if (camera) copy(cameraCode(camera))
  }

  return (
    <div className="flex flex-wrap items-center gap-x-4 border-t border-white/10 px-2 py-1 @2xl:px-4">
      <div role="group" aria-label="Zoom" className="flex">
        <button type="button" aria-label="Zoom out" onClick={() => onZoom(0.8)} className={button}>
          <Minus className="size-4" />
        </button>
        <button type="button" aria-label="Zoom in" onClick={() => onZoom(1.25)} className={button}>
          <Plus className="size-4" />
        </button>
        <button type="button" aria-label="Reset the view" onClick={onReset} className={button}>
          <RotateCcw className="size-4" />
        </button>
      </div>
      <span
        ref={lineRef}
        data-slot="macbook-camera"
        className="min-w-0 flex-1 px-2 font-mono text-xs text-neutral-400 tabular-nums"
      />
      <button
        type="button"
        onClick={handleCopy}
        className={cn(button, 'flex w-auto items-center gap-2 px-3 text-sm')}
      >
        {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
        <span aria-live="polite">{copied ? 'Copied' : 'Copy coordinates'}</span>
      </button>
    </div>
  )
}
