import { useImperativeHandle, useRef, type Ref } from 'react'

import { cn } from '@/lib/utils'

import { MOUTH_SHAPES, SHAPE_GROUPS } from './buddy-lip-sync.constants'
import type { MouthShapeName, MouthValues } from './buddy-lip-sync.types'

export type ShapePanelHandle = {
  /** Moves every slider to the mouth on show, without rendering React. */
  show: (values: MouthValues) => void
}

type ShapePanelProps = {
  handleRef: Ref<ShapePanelHandle>
  onChange: (name: MouthShapeName, value: number) => void
  className?: string
}

type Row = { fill: HTMLElement; mark: HTMLElement; output: HTMLElement; input: HTMLInputElement }

/** The sliders of the rig in percent. They follow the mouth while it speaks, and can be dragged. */
export function ShapePanel({ handleRef, onChange, className }: ShapePanelProps) {
  const rows = useRef(new Map<MouthShapeName, Partial<Row>>())
  const part = (name: MouthShapeName, key: keyof Row) => (element: HTMLElement | null) => {
    const row = rows.current.get(name) ?? {}
    rows.current.set(name, { ...row, [key]: element ?? undefined })
  }

  useImperativeHandle(handleRef, () => ({
    show: (values) =>
      MOUTH_SHAPES.forEach((shape) => {
        const { fill, mark, output, input } = rows.current.get(shape.name) ?? {}
        const value = values[shape.name]
        const percent = Math.round(value * 100)
        const signed = 'signed' in shape
        if (fill) fill.style.transform = `scaleX(${signed ? value / 2 : value})`
        if (mark) mark.style.left = `${signed ? 50 + value * 50 : value * 100}%`
        if (output) output.textContent = signed ? String(percent) : `${percent}%`
        if (input && document.activeElement !== input) input.value = String(percent)
      }),
  }))

  return (
    <div
      data-slot="lip-sync-shapes"
      className={cn('flex flex-col gap-3 rounded-xl bg-muted/40 p-2.5', className)}
    >
      {SHAPE_GROUPS.map((group) => (
        <fieldset key={group} className="flex flex-col gap-1">
          <legend className="mb-1.5 px-1.5 text-xs font-medium text-foreground">{group}</legend>
          {MOUTH_SHAPES.filter((shape) => shape.group === group).map((shape) => {
            const signed = 'signed' in shape
            return (
              <label
                key={shape.name}
                className="relative flex h-7 items-center justify-between gap-2 overflow-hidden rounded-md bg-muted/60 px-2 text-[0.6875rem] text-muted-foreground has-focus-visible:ring-2 has-focus-visible:ring-ring"
              >
                <span
                  ref={part(shape.name, 'fill')}
                  aria-hidden
                  className={cn(
                    'absolute inset-y-0 w-full origin-left bg-foreground/12',
                    signed ? 'left-1/2' : 'left-0',
                  )}
                  style={{ transform: 'scaleX(0)' }}
                />
                <span
                  ref={part(shape.name, 'mark')}
                  aria-hidden
                  className="absolute inset-y-1 -ml-px w-0.5 rounded-full bg-(--lip-accent)"
                  style={{ left: signed ? '50%' : '0%' }}
                />
                <span className="relative truncate">{shape.label}</span>
                <output
                  ref={part(shape.name, 'output')}
                  className="relative font-mono text-foreground tabular-nums"
                >
                  {signed ? '0' : '0%'}
                </output>
                <input
                  ref={part(shape.name, 'input')}
                  type="range"
                  min={signed ? -100 : 0}
                  max={100}
                  defaultValue={0}
                  aria-label={shape.label}
                  onChange={(event) => onChange(shape.name, Number(event.target.value) / 100)}
                  className="absolute inset-0 size-full cursor-ew-resize touch-pan-y opacity-0"
                />
              </label>
            )
          })}
        </fieldset>
      ))}
    </div>
  )
}
