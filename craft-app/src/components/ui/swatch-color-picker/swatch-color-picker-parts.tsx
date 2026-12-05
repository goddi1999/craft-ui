import type { KeyboardEvent } from 'react'
import {
  ColorArea,
  ColorField,
  ColorSlider,
  ColorSwatch,
  ColorSwatchPicker,
  ColorSwatchPickerItem,
  ColorThumb,
  Input,
  SliderTrack,
} from 'react-aria-components'

import { cn } from '@/lib/utils'

import {
  ARIA_FOCUS_RING,
  CHECKERBOARD,
  HAIRLINE,
  SWATCH_EDGE,
  THUMB,
} from './swatch-color-picker.constants'
import type { SwatchColorEditorProps } from './swatch-color-picker.types'

// React Aria commits the hex field on blur only; Enter commits it too while
// keeping focus in the field.
const handleHexKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
  if (event.key !== 'Enter') return
  const input = event.currentTarget
  input.blur()
  input.focus()
}

/** The editor controls, bound to the nearest React Aria `ColorPicker`. */
export function SwatchColorEditor({
  showAlpha = false,
  swatches,
  className,
}: SwatchColorEditorProps) {
  return (
    <div
      data-slot="swatch-color-editor"
      className={cn('flex w-[228px] max-w-full flex-col gap-2.5', className)}
    >
      <ColorArea
        colorSpace="hsb"
        xChannel="saturation"
        yChannel="brightness"
        className="relative aspect-[3/2] w-full shrink-0 cursor-crosshair rounded-2xl"
      >
        <span aria-hidden className={cn(HAIRLINE, 'rounded-2xl')} />
        <ColorThumb className={cn(THUMB, ARIA_FOCUS_RING)} />
      </ColorArea>

      <ColorSlider colorSpace="hsb" channel="hue" className="w-full">
        <SliderTrack className="relative h-3 w-full cursor-pointer rounded-full">
          <span aria-hidden className={cn(HAIRLINE, 'rounded-full')} />
          <ColorThumb className={cn(THUMB, ARIA_FOCUS_RING, 'top-1/2')} />
        </SliderTrack>
      </ColorSlider>

      {showAlpha && (
        <ColorSlider channel="alpha" className="w-full">
          <div className={cn('relative h-3 w-full rounded-full', CHECKERBOARD)}>
            <SliderTrack className="relative h-3 w-full cursor-pointer rounded-full">
              <span aria-hidden className={cn(HAIRLINE, 'rounded-full')} />
              <ColorThumb className={cn(THUMB, ARIA_FOCUS_RING, 'top-1/2')} />
            </SliderTrack>
          </div>
        </ColorSlider>
      )}

      <div className="flex items-center gap-2">
        <ColorSwatch className={cn('relative size-8 shrink-0 rounded-full', SWATCH_EDGE)} />
        <ColorField aria-label="Hex color" className="min-w-0 flex-1">
          <Input
            dir="ltr"
            spellCheck={false}
            onKeyDown={handleHexKeyDown}
            className={cn(
              'h-8 w-full min-w-0 rounded-lg bg-muted px-2.5 font-mono text-[13px] text-foreground uppercase',
              'ring-2 ring-transparent outline-none ring-inset transition-[background-color,box-shadow] duration-150 ease-out',
              'focus:bg-background focus:ring-ring',
            )}
          />
        </ColorField>
      </div>

      {swatches?.length ? (
        <ColorSwatchPicker aria-label="Presets" className="grid grid-cols-7 gap-1.5 pt-0.5">
          {swatches.map((swatch) => (
            <ColorSwatchPickerItem
              key={swatch}
              color={swatch}
              className={cn(
                'group/swatch relative aspect-square w-full cursor-pointer rounded-full',
                'transition-[scale] duration-150 ease-out hover:scale-110 active:scale-[0.97] motion-reduce:transition-none',
                ARIA_FOCUS_RING,
              )}
            >
              <ColorSwatch className={cn('size-full rounded-full', SWATCH_EDGE)} />
              {/* Selected: a white ring inside a dark hairline reads on any colour. */}
              <span
                aria-hidden
                className="pointer-events-none absolute inset-0 rounded-full opacity-0 shadow-[inset_0_0_0_2px_#fff,inset_0_0_0_3px_rgb(0_0_0/0.25)] transition-opacity duration-150 group-data-[selected]/swatch:opacity-100"
              />
            </ColorSwatchPickerItem>
          ))}
        </ColorSwatchPicker>
      ) : null}
    </div>
  )
}
