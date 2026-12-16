import type { ComponentType } from 'react'

export type GalleryCategory =
  | 'charts'
  | 'data'
  | 'animation'
  | 'scroll'
  | 'navigation'
  | 'inputs'
  | 'layout'
  | 'effects'
  | 'media'

/** What a card's copy menu puts on the clipboard. */
export type ExampleCode = {
  path: string
  snippet: string
}

export type GalleryExample = {
  /** Route segment under `/examples/` and the preview image name. */
  slug: string
  /** When the example was built (`YYYY-MM-DDTHH:MM`, local time); newest cards show first. */
  addedAt: string
  title: string
  description: string
  /** Technique label shown on the card, e.g. `CSS · Popover`. */
  tech: string
  categories: GalleryCategory[]
  page: ComponentType
}
