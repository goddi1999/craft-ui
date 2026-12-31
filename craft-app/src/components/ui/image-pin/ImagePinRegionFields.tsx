import { Trash2 } from 'lucide-react'
import { useState } from 'react'

import { cn } from '@/lib/utils'

import { fitRegion } from './image-pin.geometry'
import type { ImagePinRegion, ImagePinSize } from './image-pin.types'
import { IMAGE_PIN_REGION_MIN_SIZE, resolveImagePinShape } from './image-pin.utils'

type Side = 'x' | 'y' | 'width' | 'height'
const RECT_FIELDS: readonly [Side, string][] = [
  ['width', 'Width'],
  ['height', 'Height'],
  ['x', 'Left'],
  ['y', 'Top'],
]
const CIRCLE_FIELDS: readonly [Side, string][] = [
  ['width', 'Size'],
  ['x', 'Left'],
  ['y', 'Top'],
]

export type ImagePinRegionFieldsProps = {
  region: ImagePinRegion
  image: ImagePinSize
  onChange: (next: ImagePinRegion) => void
  onDelete: () => void
  className?: string
}

/** The selected region in numbers, in image pixels: the way to size and place it without a drag. */
export function ImagePinRegionFields({
  region,
  image,
  onChange,
  onDelete,
  className,
}: ImagePinRegionFieldsProps) {
  const circle = resolveImagePinShape(region) === 'circle'
  return (
    <div
      role="group"
      aria-label="Selected region"
      data-slot="image-pin-region-fields"
      className={cn('flex flex-wrap items-center gap-2', className)}
    >
      {(circle ? CIRCLE_FIELDS : RECT_FIELDS).map(([side, label]) => (
        <NumberField
          key={`${region.id}-${side}`}
          label={label}
          value={region[side]}
          min={side === 'x' || side === 'y' ? 0 : IMAGE_PIN_REGION_MIN_SIZE}
          max={side === 'x' || side === 'width' ? image.width : image.height}
          onChange={(value) => {
            const next = { ...region, [side]: value }
            if (circle && side === 'width') next.height = value
            onChange(fitRegion(next, image))
          }}
        />
      ))}
      <button
        type="button"
        onClick={onDelete}
        className="flex h-11 items-center gap-2 rounded-full bg-muted px-4 text-sm font-medium outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring"
      >
        <Trash2 className="size-4" />
        Delete
      </button>
    </div>
  )
}

type NumberFieldProps = {
  label: string
  value: number
  min: number
  max: number
  onChange: (value: number) => void
}

function NumberField({ label, value, min, max, onChange }: NumberFieldProps) {
  // what is being typed, which may not be a usable number yet
  const [draft, setDraft] = useState<string | null>(null)
  return (
    <label className="flex h-11 items-center gap-2 rounded-full bg-muted pr-3 pl-4 text-sm text-muted-foreground focus-within:ring-2 focus-within:ring-ring">
      {label}
      <input
        type="number"
        inputMode="numeric"
        min={min}
        max={Math.round(max)}
        value={draft ?? Math.round(value)}
        onChange={(event) => {
          setDraft(event.target.value)
          const next = event.target.valueAsNumber
          if (next >= min && next <= max) onChange(next)
        }}
        onBlur={() => setDraft(null)}
        className="w-16 bg-transparent text-base text-foreground tabular-nums outline-none"
      />
    </label>
  )
}
