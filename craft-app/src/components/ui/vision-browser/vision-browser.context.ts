import { createContext, useContext } from 'react'

export type VisionBrowserState = {
  view: string
  /** What was typed into the bar and sent with Enter. Empty until then. */
  query: string
  search: (query: string) => void
  /** Opens a view and remembers the one before it for the back button. */
  open: (view: string) => void
}

export const VisionBrowserContext = createContext<VisionBrowserState | null>(null)

/** For components inside a `VisionBrowser`: which view is open, what was searched, and how to move. */
export function useVisionBrowser() {
  const browser = useContext(VisionBrowserContext)
  if (!browser) throw new Error('useVisionBrowser must be used inside a VisionBrowser')
  return browser
}
