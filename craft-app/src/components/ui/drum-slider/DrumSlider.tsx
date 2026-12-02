import { useId, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'

import { cn } from '@/lib/utils'

import { DrumNumber } from './drum-slider-parts'
import { BIG_STEP, EASE_OUT } from './drum-slider.constants'
import type { DrumSliderProps } from './drum-slider.types'
import { clamp, snap } from './drum-slider.utils'

// the thumb is 1.5rem; its centre travels from one radius in to one radius short of the end
const THUMB = '1.5rem'

/**
 * A range slider whose value is read out on 3D drums: each digit rolls to the next on its own
 * ten-sided wheel as you drag. Drag or click the track, or use the arrow keys, Page Up / Down,
 * Home and End.
 */
export function DrumSlider({
  value: valueProp,
  defaultValue = 42,
  min = 0,
  max = 100,
  step = 1,
  label = 'Amount',
  hideLabel = false,
  readout = 'end',
  onValueChange,
  className,
}: DrumSliderProps) {
  const labelId = useId()
  const [inner, setInner] = useState(() => snap(defaultValue, min, max, step))
  const [dragging, setDragging] = useState(false)
  const trackRef = useRef<HTMLDivElement>(null)

  const value = valueProp === undefined ? inner : clamp(valueProp, min, max)
  const progress = max > min ? (value - min) / (max - min) : 0

  const commit = (next: number) => {
    const snapped = snap(next, min, max, step)
    if (snapped === value) return
    if (valueProp === undefined) setInner(snapped)
    onValueChange?.(snapped)
  }

  const valueAt = (clientX: number) => {
    const box = trackRef.current?.getBoundingClientRect()
    if (!box) return value
    const radius = box.height / 2
    const ratio = clamp((clientX - box.left - radius) / Math.max(1, box.width - radius * 2), 0, 1)
    return min + ratio * (max - min)
  }

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return
    event.currentTarget.setPointerCapture(event.pointerId)
    event.currentTarget.focus()
    setDragging(true)
    commit(valueAt(event.clientX))
  }

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (dragging) commit(valueAt(event.clientX))
  }

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const big = step * BIG_STEP
    const moves: Record<string, number> = {
      ArrowRight: event.shiftKey ? big : step,
      ArrowUp: event.shiftKey ? big : step,
      ArrowLeft: event.shiftKey ? -big : -step,
      ArrowDown: event.shiftKey ? -big : -step,
      PageUp: big,
      PageDown: -big,
    }
    if (event.key in moves) commit(value + moves[event.key])
    else if (event.key === 'Home') commit(min)
    else if (event.key === 'End') commit(max)
    else return
    event.preventDefault()
  }

  const centre = `calc(${THUMB} / 2 + ${progress} * (100% - ${THUMB}))`

  return (
    <div data-slot="drum-slider" className={cn('w-full max-w-[22rem] select-none text-white', className)}>
      <div className={cn('flex items-end justify-between', hideLabel && readout === 'thumb' ? 'h-0' : 'mb-3')}>
        <span id={labelId} className={cn('text-[15px] leading-none text-white/75', hideLabel && 'sr-only')}>
          {label}
        </span>
        {readout === 'end' ? <DrumNumber value={value} className="text-[22px] font-semibold" /> : null}
      </div>
      {/* room for the readout that rides above the thumb */}
      {readout === 'thumb' ? <div aria-hidden className="h-7" /> : null}

      <div
        ref={trackRef}
        role="slider"
        tabIndex={0}
        aria-labelledby={labelId}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={value}
        aria-orientation="horizontal"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={() => setDragging(false)}
        onPointerCancel={() => setDragging(false)}
        onKeyDown={onKeyDown}
        className="group relative h-6 cursor-pointer touch-none rounded-full outline-none"
      >
        {/* track and fill */}
        <span aria-hidden className="absolute inset-x-0 top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-white/[.13]" />
        <span
          aria-hidden
          className="absolute top-1/2 left-0 h-1.5 -translate-y-1/2 rounded-full bg-[#ececec]"
          style={{ width: centre }}
        />

        {readout === 'thumb' ? (
          <span
            aria-hidden
            className="absolute bottom-full mb-2 -translate-x-1/2"
            style={{ left: centre }}
          >
            <DrumNumber value={value} className="text-[17px] font-semibold" />
          </span>
        ) : null}

        <span
          aria-hidden
          className={cn(
            'absolute top-1/2 size-6 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#f4f4f4] shadow-[0_1px_3px_rgb(0_0_0/.5),inset_0_-1px_0_rgb(0_0_0/.08)] transition-[scale,box-shadow] duration-150',
            'group-focus-visible:ring-2 group-focus-visible:ring-white/50 group-focus-visible:ring-offset-2 group-focus-visible:ring-offset-black',
            dragging ? 'scale-110' : 'group-hover:scale-105',
          )}
          style={{ left: centre, transitionTimingFunction: EASE_OUT }}
        />
      </div>
    </div>
  )
}
