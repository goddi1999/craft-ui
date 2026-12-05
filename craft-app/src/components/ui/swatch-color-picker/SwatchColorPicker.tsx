// Adapted from BoardUI (https://github.com/BoardUI/boardui) · MIT License
import {
  Button,
  ColorPicker,
  ColorSwatch,
  Dialog,
  DialogTrigger,
  Popover,
} from 'react-aria-components'

import { cn } from '@/lib/utils'

import { SwatchColorEditor } from './swatch-color-picker-parts'
import { POPOVER, SWATCH_EDGE } from './swatch-color-picker.constants'
import type { ColorWellProps, SwatchColorPickerProps } from './swatch-color-picker.types'

/**
 * Choose a colour by eye or by hex: a saturation/brightness field, a hue
 * rail, an optional opacity rail and a hex field, plus optional presets.
 *
 * Built on React Aria's colour components, so the colour is kept in HSB
 * while you drag (its hue survives a trip through grey), every control is
 * reachable by keyboard (arrows nudge, Shift or Page keys take bigger
 * steps), and the hex field takes any CSS colour and commits on Enter or
 * blur. Values are hex strings or React Aria `Color` objects.
 */
export function SwatchColorPicker({
  showAlpha,
  swatches,
  className,
  ...props
}: SwatchColorPickerProps) {
  return (
    <ColorPicker {...props}>
      <SwatchColorEditor showAlpha={showAlpha} swatches={swatches} className={className} />
    </ColorPicker>
  )
}

/** A round swatch that opens the same editor in a popover. */
export function ColorWell({
  'aria-label': ariaLabel = 'Color',
  placement = 'bottom start',
  showAlpha,
  swatches,
  className,
  wellClassName,
  ...props
}: ColorWellProps) {
  return (
    <ColorPicker {...props}>
      <DialogTrigger>
        <Button
          data-slot="color-well"
          aria-label={ariaLabel}
          className={cn(
            'relative size-8 shrink-0 cursor-pointer rounded-full outline-none',
            'transition-[scale] duration-150 ease-out hover:scale-110 data-[pressed]:scale-[0.97] motion-reduce:transition-none',
            'data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring data-[focus-visible]:ring-offset-2 data-[focus-visible]:ring-offset-background',
            wellClassName,
          )}
        >
          <ColorSwatch className={cn('size-full rounded-full', SWATCH_EDGE)} />
        </Button>
        <Popover placement={placement} offset={8} className={POPOVER}>
          <Dialog aria-label={ariaLabel} className="outline-none">
            <SwatchColorEditor
              showAlpha={showAlpha}
              swatches={swatches}
              className={cn('w-full', className)}
            />
          </Dialog>
        </Popover>
      </DialogTrigger>
    </ColorPicker>
  )
}
