import { createContext, useContext } from 'react'

export type CommandPaletteContextValue = { close: () => void }

export const CommandPaletteContext = createContext<CommandPaletteContextValue | null>(null)

/** For the content of a panel: `close()` sends the panel back into its button. */
export function useCommandPalette() {
  const palette = useContext(CommandPaletteContext)
  if (!palette) throw new Error('useCommandPalette must be used inside a CommandPalette panel')
  return palette
}
