import { useState } from 'react'

/** The visited views and which of them is open, for the back and forward buttons. */
export function useHistory(first: string, onChange?: (view: string, before: string) => void) {
  const [{ visited, at }, setHistory] = useState({ visited: [first], at: 0 })

  const goTo = (next: { visited: string[]; at: number }) => {
    setHistory(next)
    onChange?.(next.visited[next.at], visited[at])
  }

  return {
    current: visited[at],
    open: (view: string) => {
      if (view !== visited[at]) goTo({ visited: [...visited.slice(0, at + 1), view], at: at + 1 })
    },
    back: at > 0 ? () => goTo({ visited, at: at - 1 }) : undefined,
    forward: at < visited.length - 1 ? () => goTo({ visited, at: at + 1 }) : undefined,
  }
}
