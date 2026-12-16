import { Fragment } from 'react'

import { Separator } from '@/components/ui/separator'

import { DemoControlLabel } from './DemoControlLabel'
import type { DemoSwatchesProps } from './demo-controls.types'

/** A colour setting: one round swatch per named colour. */
export function DemoSwatches<T extends string>({
  label,
  colors,
  separatorBefore,
  value,
  onChange,
}: DemoSwatchesProps<T>) {
  const names = Object.keys(colors) as T[]

  return (
    <div data-slot="demo-swatches" className="flex flex-col gap-2.5">
      <DemoControlLabel>{label}</DemoControlLabel>
      <div className="flex flex-wrap gap-1.5" role="group" aria-label={label}>
        {names.map((name) => (
          <Fragment key={name}>
            {name === separatorBefore && <Separator className="my-2" />}
            <button
              type="button"
              title={name}
              aria-label={name}
              aria-pressed={name === value}
              onClick={() => onChange(name)}
              className="size-7 rounded-full ring-1 ring-foreground/10 outline-none transition-transform focus-visible:ring-2 focus-visible:ring-ring active:scale-95 aria-pressed:ring-2 aria-pressed:ring-foreground aria-pressed:ring-offset-2 aria-pressed:ring-offset-background"
              style={{ backgroundColor: colors[name] }}
            />
          </Fragment>
        ))}
      </div>
    </div>
  )
}
