import { RotateCcw, Square } from 'lucide-react'
import type { KeyboardEvent } from 'react'

import { cn } from '@/lib/utils'

import { CURVE_ORDER, CURVES } from './easing-rings.constants'
import type { EasingRingsCurve } from './easing-rings.types'

const ROUND =
  'grid size-9 place-items-center rounded-full bg-[#3d4250] text-white/90 transition-[transform,background-color,box-shadow] duration-150 ease-out hover:bg-[#4a5060] active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#60a5fa]'

/** The four curve buttons, a radio group with arrow-key navigation. */
export function CurvePicker({
  value,
  onChange,
}: {
  value: EasingRingsCurve
  onChange: (curve: EasingRingsCurve) => void
}) {
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const step = event.key === 'ArrowRight' || event.key === 'ArrowDown' ? 1 : event.key === 'ArrowLeft' || event.key === 'ArrowUp' ? -1 : 0
    if (!step) return
    event.preventDefault()
    const index = (CURVE_ORDER.indexOf(value) + step + CURVE_ORDER.length) % CURVE_ORDER.length
    const next = CURVE_ORDER[index]
    onChange(next)
    const group = event.currentTarget
    requestAnimationFrame(() => group.querySelector<HTMLButtonElement>(`[data-curve="${next}"]`)?.focus())
  }

  return (
    <div role="radiogroup" aria-label="Easing curve" onKeyDown={onKeyDown} className="flex items-center gap-2">
      {CURVE_ORDER.map((curve) => {
        const selected = curve === value
        return (
          <button
            key={curve}
            type="button"
            role="radio"
            aria-checked={selected}
            aria-label={CURVES[curve].label}
            title={CURVES[curve].label}
            data-curve={curve}
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange(curve)}
            className={cn(ROUND, selected && 'bg-[#4b5263] shadow-[0_0_0_2px_#3b82f6]')}
          >
            <svg viewBox="0 0 20 20" className="size-[18px]" aria-hidden="true">
              <path d={CURVES[curve].icon} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" />
            </svg>
          </button>
        )
      })}
    </div>
  )
}

export function PlayButton({ playing, onClick }: { playing: boolean; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} aria-label={playing ? 'Stop' : 'Replay'} className={ROUND}>
      {playing ? (
        <Square className="size-3.5 fill-current" aria-hidden="true" />
      ) : (
        <RotateCcw className="size-4" aria-hidden="true" />
      )}
    </button>
  )
}
