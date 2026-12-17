import { createContext, useContext } from 'react'

import { CARD } from './bookmark-collect.constants'
import type { BookmarkCollectSlotSize } from './bookmark-collect.types'

export const BookmarkCollectSlotContext = createContext<BookmarkCollectSlotSize>({
  width: CARD,
  height: CARD,
})

/** The size of the slot a card is rendered in. */
export function useBookmarkCollectSlot() {
  return useContext(BookmarkCollectSlotContext)
}
