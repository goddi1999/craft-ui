import { SearchX } from 'lucide-react'

import { cn } from '@/lib/utils'

import type { CommandPaletteSearch } from './command-palette.types'
import type { CommandSearch } from './use-command-search'

type CommandSearchResultsProps = Pick<CommandPaletteSearch, 'emptyTitle' | 'emptyDescription'> & {
  search: CommandSearch
  onFocusField: () => void
}

/** What was found. The list keeps its height, so typing moves nothing. */
export function CommandSearchResults({
  search,
  onFocusField,
  emptyTitle = 'Nothing found',
  emptyDescription = 'Try another word.',
}: CommandSearchResultsProps) {
  const { listId, scopes, scope, groups, found, marked, optionId, run, mark, chooseScope } = search

  return (
    <div className="flex flex-col p-3">
      {scopes.length > 1 ? (
        <div role="group" aria-label="Search in" className="flex gap-1 pb-1">
          {scopes.map((entry) => (
            <button
              key={entry.id}
              type="button"
              aria-pressed={entry.id === scope.id}
              onClick={() => {
                chooseScope(entry.id)
                onFocusField()
              }}
              className={cn(
                'h-9 touch-manipulation rounded-full px-4 text-sm font-medium outline-none select-none focus-visible:ring-2 focus-visible:ring-ring active:bg-muted',
                entry.id === scope.id ? 'bg-muted text-foreground' : 'text-muted-foreground',
              )}
            >
              {entry.label}
            </button>
          ))}
        </div>
      ) : null}

      <div
        id={listId}
        role="listbox"
        aria-label={scope.label}
        className="scrollbar-none h-[min(22rem,42dvh)] overflow-y-auto overscroll-contain"
      >
        {groups.map((group) => (
          <div key={group.label} role="group" aria-label={group.label} className="pb-2">
            <p aria-hidden className="px-3 py-2 text-xs font-medium text-muted-foreground">
              {group.label}
            </p>
            {group.items.map((item) => {
              const Icon = item.icon
              const isMarked = item.id === marked?.id
              return (
                <div
                  key={item.id}
                  id={optionId(item)}
                  role="option"
                  aria-selected={isMarked}
                  // a move, not an enter: a list that scrolls under a still pointer marks nothing
                  onPointerMove={() => {
                    if (!isMarked) mark(item.id)
                  }}
                  onPointerDown={() => mark(item.id)}
                  // the field keeps the focus
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => run(item)}
                  className={cn(
                    'flex min-h-11 cursor-pointer touch-manipulation items-center gap-3 rounded-2xl px-3 py-2 text-sm select-none active:bg-(--command-highlight)',
                    isMarked && 'bg-muted',
                  )}
                >
                  {Icon ? <Icon className="size-4.5 shrink-0 text-muted-foreground" /> : null}
                  <span className="min-w-0 flex-1 truncate font-medium">{item.label}</span>
                  {item.detail ? (
                    <span
                      className={cn(
                        'max-w-[45%] shrink-0 truncate',
                        isMarked ? 'text-foreground/75' : 'text-muted-foreground',
                      )}
                    >
                      {item.detail}
                    </span>
                  ) : null}
                </div>
              )
            })}
          </div>
        ))}
        {found.length === 0 ? (
          <div className="grid h-full place-content-center justify-items-center gap-1 text-center text-sm">
            <SearchX aria-hidden className="mb-2 size-6 text-muted-foreground" />
            <p className="font-medium">{emptyTitle}</p>
            <p className="text-muted-foreground">{emptyDescription}</p>
          </div>
        ) : null}
      </div>
      <p role="status" className="sr-only">
        {found.length === 0 ? emptyTitle : `${found.length} results`}
      </p>
    </div>
  )
}
