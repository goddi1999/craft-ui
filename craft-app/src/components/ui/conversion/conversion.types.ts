import type { ComponentProps, ReactNode } from 'react'

import type { UnitKind } from './conversion.units'

type CardProps = Omit<ComponentProps<'section'>, 'children' | 'onChange'>

export type PickerOption = {
  id: string
  name: string
  /** A second, quieter word, such as a language's own name for itself. */
  hint?: string
  /** One to three letters in the round mark, such as "JA" or "€". */
  mark?: string
}

/** Two ids, such as two languages or two units. */
export type Pair = { from: string; to: string }

export type Phrase = {
  text: string
  /** How to say it, for another script. */
  reading?: string
}

export type LanguageConversionProps = CardProps &
  Pair & {
    languages: readonly PickerOption[]
    source: Phrase
    translation: Phrase
    /** Called with both languages when either is chosen, and when they trade places. */
    onPairChange: (pair: Pair) => void
    /** The translation is on its way. @default false */
    pending?: boolean
    /** @default true */
    showReading?: boolean
  }

export type Amount = Pair & { value: number }

export type UnitConversionProps = CardProps &
  Amount & {
    kind: UnitKind
    onAmountChange: (amount: Amount) => void
  }

export type RatePoint = { date: Date; rate: number }

export type CurrencyConversionProps = CardProps &
  Amount & {
    currencies: readonly PickerOption[]
    /** What one unit of a shared currency buys, by id. */
    rates: Readonly<Record<string, number>>
    onAmountChange: (amount: Amount) => void
    /** The rate over time, by the name of the range. Leave it out for no chart. */
    history?: Readonly<Record<string, readonly RatePoint[]>>
    /** When the rates are from. */
    asOf?: ReactNode
  }
