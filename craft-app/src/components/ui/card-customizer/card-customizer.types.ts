import type { ComponentProps } from 'react'

/** One card colour: a CSS colour and the name screen readers hear. */
export type CardColor = { value: string; label: string }

/** What `onSave` receives. */
export type CardCustomization = { color: string; name: string }

/**
 * A coloured wallet card with a Customize button. Customize opens a grid of colour swatches
 * under the card, and the card recolours as you pick; Save keeps the colour and the nickname,
 * Escape puts them back.
 */
export type CardCustomizerProps = Omit<ComponentProps<'div'>, 'onChange'> & {
  /** Nickname on the card. @default 'Mara' */
  defaultName?: string
  /** Balance under the name, shown as given. @default '€12,480' */
  balance?: string
  /** Text the Copy Address button puts on the clipboard. */
  address?: string
  /** Colour the card starts with. @default the bright green swatch */
  defaultColor?: string
  /** The swatches, five to a row. @default 20 colours */
  colors?: CardColor[]
  /** Called on Save. */
  onSave?: (value: CardCustomization) => void
}
