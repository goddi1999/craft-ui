import { useMemo, useState, type RefObject } from 'react'

import type { StackSource } from './tunnel-gallery-stack'
import { searchItems } from './tunnel-gallery.search'
import type { TunnelGalleryItem, TunnelScreen } from './tunnel-gallery.types'
import { useDebouncedValue } from './use-debounced-value'

type Deck = { id: number; items: TunnelGalleryItem[]; leaving: boolean }

type Options = {
  items: readonly TunnelGalleryItem[]
  screens: readonly TunnelScreen[]
  query: string
  delay: number
  max: number
  stage: RefObject<HTMLDivElement | null>
  screenRefs: RefObject<(HTMLDivElement | null)[]>
}

/** Screens show up for a search only when they are lit at least this much. */
const VISIBLE = 0.55

/**
 * The corridor's search: the query settles after `delay` ms, the matching titles become a stack,
 * and a stack that is replaced or cleared stays mounted while its cards fly home. Tracks which
 * screens lent a card, so they stay dark until it is back.
 */
export function useTunnelSearch({ items, screens, query, delay, max, stage, screenRefs }: Options) {
  const settled = useDebouncedValue(query.trim(), delay)
  const [dismissed, setDismissed] = useState<string | null>(null)
  const term = settled === dismissed ? '' : settled
  const results = useMemo(() => searchItems(items, term, max), [items, term, max])

  const [shown, setShown] = useState('')
  const [decks, setDecks] = useState<Deck[]>([])
  const [nextId, setNextId] = useState(1)
  const [claims, setClaims] = useState<Record<number, number[]>>({})

  // a new settled search: the open stack flies home and the new one (if any) flies in
  if (term !== shown) {
    setShown(term)
    setNextId(nextId + 1)
    setDecks((current) => [
      ...current.map((deck) => ({ ...deck, leaving: true })),
      ...(results.length ? [{ id: nextId, items: results, leaving: false }] : []),
    ])
  }

  const ratios = useMemo(() => {
    const map = new Map<string, number>()
    for (const screen of screens) {
      if (!map.has(screen.item.id)) map.set(screen.item.id, screen.width / screen.height)
    }
    return map
  }, [screens])

  const lent = new Set(Object.values(claims).flat())

  /** The screen's rect inside the stage, in px. */
  const rectOf = (index: number): StackSource['rect'] | null => {
    const el = screenRefs.current[index]
    const box = stage.current?.getBoundingClientRect()
    if (!el || !box) return null
    const rect = el.getBoundingClientRect()
    return {
      left: rect.left - box.left,
      top: rect.top - box.top,
      width: rect.width,
      height: rect.height,
    }
  }

  /** The biggest lit screen showing `item` that no card has borrowed yet. */
  const locate = (item: TunnelGalleryItem, taken: ReadonlySet<number>): StackSource | null => {
    let best: StackSource | null = null
    screens.forEach((screen, index) => {
      if (screen.item.id !== item.id || taken.has(index) || lent.has(index)) return
      const el = screenRefs.current[index]
      if (!el || Number(el.style.opacity) < VISIBLE) return
      const rect = rectOf(index)
      if (rect && (!best || rect.width > best.rect.width)) best = { index, rect }
    })
    return best
  }

  return {
    term,
    decks,
    empty: Boolean(term) && results.length === 0,
    lent,
    ratios,
    locate,
    rectOf,
    claim: (id: number, indices: number[]) =>
      setClaims((current) => ({ ...current, [id]: indices })),
    release: (id: number) => {
      setDecks((current) => current.filter((deck) => deck.id !== id))
      setClaims((current) => {
        const next = { ...current }
        delete next[id]
        return next
      })
    },
    dismiss: () => setDismissed(settled),
  }
}
