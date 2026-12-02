import type { ReactNode } from 'react'

export type ProductPick = {
  id: string
  title: string
  /** Unit price in whole currency units, e.g. `35` for $35.00. */
  price: number
  /** The product image. `<BookCover>` draws a placeholder cover. */
  cover: ReactNode
}

/** Where the flow is. `done` shows the "Checkout completed" line until the next pick. */
export type ProductPicksStage = 'browsing' | 'loading' | 'checkout' | 'processing' | 'paid' | 'done'

/**
 * A row of product cards inside a chat reply. Tap the + on a card to pick it: its outline turns
 * green with a check, and a Buy button slides in under the row. Buy opens a compact checkout
 * sheet with quantities and the total; Pay runs a short processing state and ends in a
 * "Checkout completed" line. Built from a chat-app shopping flow.
 */
export type ProductPicksProps = {
  products: ProductPick[]
  /** Who sells them; shown above the row with a small mark. */
  vendor?: string
  /** Word for one item and many, used on the Buy button. @default ['item', 'items'] */
  noun?: [one: string, many: string]
  /** ISO 4217 code for prices. @default 'USD' */
  currency?: string
  /** How long the Buy button spins before the sheet opens, in ms. @default 650 */
  loadingMs?: number
  /** How long Pay spins before success, in ms. @default 1400 */
  processingMs?: number
  /** Called after a successful payment with the ids and quantities bought. */
  onCheckout?: (lines: { id: string; quantity: number }[]) => void
  className?: string
}

export type BookCoverProps = {
  title: string
  /** Background: any CSS background, e.g. a gradient. */
  background: string
  /** Title and motif colour. */
  ink: string
  motif?: 'type' | 'branch' | 'ring' | 'dots'
  className?: string
}
