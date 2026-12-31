import { Search } from 'lucide-react'
import type { RefObject } from 'react'

import type { CommandSearch } from './use-command-search'

type CommandSearchFieldProps = {
  inputRef: RefObject<HTMLInputElement | null>
  search: CommandSearch
  isOpen: boolean
}

/** The bar as an input. It lies over the items and takes their place while the search is open. */
export function CommandSearchField({ inputRef, search, isOpen }: CommandSearchFieldProps) {
  const { scope, marked, query, listId, optionId, type, handleKeyDown } = search

  return (
    <label
      inert={!isOpen}
      data-slot="command-palette-field"
      className="absolute inset-0 flex cursor-text items-center gap-3 rounded-full px-5 sm:px-6"
    >
      <Search aria-hidden className="size-5 shrink-0 text-muted-foreground" />
      <input
        ref={inputRef}
        role="combobox"
        aria-label={scope.placeholder}
        aria-expanded={isOpen}
        aria-controls={isOpen ? listId : undefined}
        aria-activedescendant={isOpen && marked ? optionId(marked) : undefined}
        aria-autocomplete="list"
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="none"
        spellCheck={false}
        enterKeyHint="go"
        placeholder={scope.placeholder}
        value={query}
        onChange={(event) => type(event.target.value)}
        onKeyDown={handleKeyDown}
        className="h-full min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted-foreground"
      />
    </label>
  )
}
