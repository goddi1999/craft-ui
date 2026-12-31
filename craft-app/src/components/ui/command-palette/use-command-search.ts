import { useId, useState } from 'react'
import type { KeyboardEvent } from 'react'

import type { CommandPaletteSearch, CommandSearchItem } from './command-palette.types'

function matches({ label, detail = '', keywords = '' }: CommandSearchItem, words: string[]) {
  const text = `${label} ${detail} ${keywords}`.toLowerCase()
  return words.every((word) => text.includes(word))
}

/** What the field in the bar and the results in the panel share. */
export function useCommandSearch({ scopes, onRun }: CommandPaletteSearch, close: () => void) {
  const id = useId()
  const [scopeId, setScopeId] = useState(scopes[0].id)
  const [query, setQuery] = useState('')
  const [markedId, setMarkedId] = useState<string | null>(null)

  const scope = scopes.find((entry) => entry.id === scopeId) ?? scopes[0]
  const words = query.toLowerCase().split(/\s+/).filter(Boolean)
  const groups = scope.groups
    .map((group) => ({ ...group, items: group.items.filter((item) => matches(item, words)) }))
    .filter((group) => group.items.length > 0)
  const found = groups.flatMap((group) => group.items)
  // the first result is marked until the user marks another one that is still there
  const marked = found.find((item) => item.id === markedId) ?? found.at(0)
  const optionId = (item: CommandSearchItem) => `${id}-${item.id}`

  const type = (text: string) => {
    setQuery(text)
    setMarkedId(null)
  }

  const run = (item: CommandSearchItem) => {
    close()
    onRun(item)
  }

  const markAt = (index: number) => {
    const item = found.at(index % found.length)
    if (!item) return
    setMarkedId(item.id)
    document.getElementById(optionId(item))?.scrollIntoView({ block: 'nearest' })
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.nativeEvent.isComposing) return
    const index = marked ? found.indexOf(marked) : -1
    if (event.key === 'ArrowDown') markAt(index + 1)
    else if (event.key === 'ArrowUp') markAt(index - 1)
    else if (event.key === 'Enter' && marked) run(marked)
    // the first Escape clears the field, the next one brings the bar back
    else if (event.key === 'Escape' && query) {
      event.stopPropagation()
      type('')
    } else return
    event.preventDefault()
  }

  return {
    listId: `${id}-list`,
    scopes,
    scope,
    query,
    groups,
    found,
    marked,
    optionId,
    type,
    run,
    mark: setMarkedId,
    chooseScope: (next: string) => {
      setScopeId(next)
      setMarkedId(null)
    },
    handleKeyDown,
  }
}

export type CommandSearch = ReturnType<typeof useCommandSearch>
