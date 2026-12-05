import type { ColorPickerProps, PopoverProps } from 'react-aria-components'

export type SwatchColorEditorProps = {
  /** Add an opacity rail. @default false */
  showAlpha?: boolean
  /** Preset colours, as CSS colour strings, in a grid under the editor. */
  swatches?: string[]
  /** Classes on the editor, e.g. a width. @default 228px wide */
  className?: string
}

export type SwatchColorPickerProps = Omit<ColorPickerProps, 'children'> & SwatchColorEditorProps

export type ColorWellProps = SwatchColorPickerProps & {
  /** Names the swatch button and its popover. @default 'Color' */
  'aria-label'?: string
  /** Where the editor opens. @default 'bottom start' */
  placement?: PopoverProps['placement']
  /** Classes on the swatch button, e.g. a size. @default 32px */
  wellClassName?: string
}
