import { ChevronLeft, ChevronRight, Lock, RotateCw, type LucideIcon } from 'lucide-react'
import { useState, type CSSProperties, type FormEvent } from 'react'

import { cn } from '@/lib/utils'

import { GLASS, ROUND } from './glass'
import type { VisionBrowserView } from './vision-browser.types'

type BarButtonProps = { icon: LucideIcon; label: string; onClick?: () => void }

const BarButton = ({ icon: Icon, label, onClick }: BarButtonProps) => (
  <button
    type="button"
    aria-label={label}
    disabled={!onClick}
    onClick={onClick}
    className={cn(ROUND, 'disabled:pointer-events-none disabled:opacity-30')}
  >
    <Icon aria-hidden />
  </button>
)

/** On the big screen the controls fade until someone comes near. A finger cannot, so they stay. */
const HIDDEN = 'pointer-fine:opacity-0'
const FADE = 'transition-opacity duration-300 ease-out'

type BrowserBarProps = {
  isHidden: boolean
  address: string
  query: string
  onSearch: (query: string) => void
  onBack?: () => void
  onForward?: () => void
  onReload: () => void
}

/** The bar above the window. The address turns into a search field when it is focused. */
export function BrowserBar({
  isHidden,
  address,
  query,
  onSearch,
  onBack,
  onForward,
  onReload,
}: BrowserBarProps) {
  const [draft, setDraft] = useState<string | null>(null)

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    onSearch((draft ?? query).trim())
    event.currentTarget.querySelector('input')?.blur()
  }

  return (
    <div
      data-slot="vision-browser-bar"
      className={cn(
        GLASS,
        FADE,
        isHidden && HIDDEN,
        'mx-auto rounded-full flex w-full max-w-xl items-center gap-0.5 p-1.5',
      )}
    >
      <BarButton icon={ChevronLeft} label="Back" onClick={onBack} />
      <BarButton icon={ChevronRight} label="Forward" onClick={onForward} />
      <form onSubmit={handleSubmit} className="relative h-9 min-w-0 flex-1">
        <input
          type="search"
          enterKeyHint="search"
          aria-label="Search this page"
          value={draft ?? ''}
          onFocus={() => setDraft(query)}
          onBlur={() => setDraft(null)}
          onChange={(event) => setDraft(event.target.value)}
          className="size-full rounded-full bg-foreground/5 px-4 text-center text-base outline-none transition-[background-color] duration-150 hover:bg-foreground/8 focus:bg-background/80 focus:ring-2 focus:ring-ring md:text-sm [&::-webkit-search-cancel-button]:hidden"
        />
        {draft === null && (
          <span className="pointer-events-none absolute inset-0 flex items-center justify-center gap-1.5 px-4 text-sm">
            {!query && <Lock aria-hidden className="size-3 shrink-0 opacity-60" />}
            <span className="truncate">{query || address}</span>
          </span>
        )}
      </form>
      <BarButton icon={RotateCw} label="Reload" onClick={onReload} />
    </div>
  )
}

type BrowserTabsProps = {
  isHidden: boolean
  views: VisionBrowserView[]
  current: string
  onOpen: (view: string) => void
}

/** A tab for every view with an icon: beside the window, or under it when there is no room. */
export function BrowserTabs({ isHidden, views, current, onOpen }: BrowserTabsProps) {
  const place = views.findIndex(({ value }) => value === current)
  return (
    <nav
      aria-label="Views"
      data-slot="vision-browser-tabs"
      className={cn(
        GLASS,
        FADE,
        isHidden && HIDDEN,
        'relative flex shrink-0 gap-1 self-center rounded-full p-1.5 @3xl:flex-col',
      )}
    >
      {/* the spot under the open view slides along: 44 px for a button and 4 between two */}
      <span
        aria-hidden
        style={{ '--way': `${Math.max(0, place) * 48}px` } as CSSProperties}
        className={cn(
          'absolute top-1.5 left-1.5 size-11 translate-x-(--way) rounded-full bg-foreground/10 transition-[translate,opacity] duration-400 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none @3xl:translate-x-0 @3xl:translate-y-(--way)',
          place < 0 && 'opacity-0',
        )}
      />
      {views.map(({ value, label, icon: Icon }) => (
        <button
          key={value}
          type="button"
          title={label}
          aria-label={label}
          aria-current={value === current ? 'page' : undefined}
          onClick={() => onOpen(value)}
          className={cn(ROUND, 'size-11 [&>svg]:size-5')}
        >
          {Icon && <Icon aria-hidden />}
        </button>
      ))}
    </nav>
  )
}
