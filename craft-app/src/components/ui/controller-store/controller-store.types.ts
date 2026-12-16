import type { ComponentProps } from 'react'

import type { ModelFinish } from '@/components/ui/controller-blueprint'

export type StoreTheme = 'light' | 'dark'

export type StoreProduct = {
  id: string
  name: string
  tagline: string
  description: string
  /** Ready to show, with its currency. */
  price: string
  finish: ModelFinish
}

export type StorySection = { title?: string; text: string }

type PhoneProps = Omit<ComponentProps<'div'>, 'children'> & {
  /** Controls the appearance; leave it out to let the phone keep its own. */
  theme?: StoreTheme
  /** @default 'light' */
  defaultTheme?: StoreTheme
  onThemeChange?: (theme: StoreTheme) => void
}

export type ControllerShopProps = PhoneProps & {
  products?: readonly StoreProduct[]
  onAddToCart?: (product: StoreProduct, finish: ModelFinish) => void
}

export type ControllerStoryProps = PhoneProps & {
  /** The large vertical title, and the line above it. */
  name?: string
  platform?: string
  price?: string
  sections?: readonly StorySection[]
  onBuy?: () => void
}

/** Where a model stands in the phone: offsets of its middle from the top middle, in pixels. */
export type Place = { x: number; y: number; scale: number }
