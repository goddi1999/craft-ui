import { DemoControlLabel } from '@/components/shared/demo-controls'
import { LIQUID_COLOR_NAMES, LiquidFill, type LiquidColor } from '@/components/ui/liquid-fill'
import { cn } from '@/lib/utils'

type ColorSwatchesProps = {
  value: LiquidColor
  /** How full the swatches are. */
  level: number
  onChange: (color: LiquidColor) => void
}

/** Every colour as a small glass of its own. */
export function ColorSwatches({ value, level, onChange }: ColorSwatchesProps) {
  return (
    <div role="group" aria-label="Color" className="flex flex-col gap-2.5">
      <DemoControlLabel>Color</DemoControlLabel>
      <div className="flex flex-wrap gap-2">
        {LIQUID_COLOR_NAMES.map((color) => (
          <button
            key={color}
            type="button"
            title={color}
            aria-label={color}
            aria-pressed={color === value}
            onClick={() => onChange(color)}
            className={cn(
              'rounded-full p-1 ring-2 ring-transparent transition-[scale,box-shadow] duration-150 ease-out outline-none focus-visible:ring-ring active:scale-[0.97]',
              color === value && 'ring-foreground',
            )}
          >
            <span aria-hidden className="block">
              <LiquidFill
                value={level}
                label={color}
                color={color}
                showValue={false}
                className="size-9"
              />
            </span>
          </button>
        ))}
      </div>
    </div>
  )
}
