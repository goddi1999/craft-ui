import { ChevronDown, Layers, Pin } from 'lucide-react'
import { useMemo, useState } from 'react'

import { Button } from '@/components/ui/button'
import {
  Expandable,
  ExpandableCard,
  ExpandableContent,
  ExpandableTrigger,
} from '@/components/ui/expandable'
import { cn } from '@/lib/utils'

import { DeckStats } from './DeckStats'
import { TopicBadges } from './TopicBadges'
import type { StudyDeckProps } from './study-deck.types'
import { formatDue, summarizeDeck } from './study-deck.utils'

/**
 * A flashcard deck in one card. Collapsed, it answers "what is this and is it due?"; expanded, it
 * adds progress and what to work on. One action: study.
 */
export function StudyDeck({
  title,
  description,
  cards,
  pinned = false,
  onPinnedChange,
  onStudy,
  tone = 'lime',
  now,
  recall,
  summary: given,
  clock = 'auto',
  locale,
  topicsShown = 3,
  defaultExpanded = false,
  expanded,
  onExpandedChange,
  className,
}: StudyDeckProps) {
  const at = useMemo(() => now ?? new Date(), [now])
  const summary = useMemo(
    () => ({ ...summarizeDeck(cards, at), ...given, ...(recall === undefined ? {} : { recall }) }),
    [cards, at, given, recall],
  )
  const { total, dueNow, nextDue, topics, byState } = summary
  const time = { locale, clock }
  const [open, setOpen] = useState(defaultExpanded)
  const isOpen = expanded ?? open
  // a session in Learning or Relearning was left half way: invite to pick it up
  const resuming = byState[1] + byState[3] > 0 && dueNow > 0

  const due =
    dueNow > 0
      ? `${dueNow} due now`
      : nextDue
        ? `Due ${formatDue(nextDue, at, time)}`
        : 'Up to date'
  const action =
    dueNow === 0 ? 'Study ahead' : resuming ? `Continue · ${dueNow}` : `Study ${dueNow}`

  return (
    <Expandable
      expandDirection="vertical"
      expanded={isOpen}
      onToggle={() => (onExpandedChange ? onExpandedChange(!isOpen) : setOpen(!isOpen))}
      className={cn('w-full max-w-sm', className)}
    >
      {({ isExpanded }) => (
        <ExpandableTrigger aria-label={`${title}, ${total} cards, ${due}`}>
          <ExpandableCard className="w-full" collapsedSize={{}} expandedSize={{}}>
            <div className="p-2 sm:p-3">
              <div className="flex items-start gap-3">
                <div className="min-w-0 flex-1">
                  <h3 className="truncate text-base font-semibold leading-tight">{title}</h3>
                  {description ? (
                    <p
                      className={cn(
                        'mt-1 text-sm text-muted-foreground',
                        !isExpanded && 'truncate',
                      )}
                    >
                      {description}
                    </p>
                  ) : null}
                </div>
                {onPinnedChange ? (
                  <Button
                    size="icon"
                    variant="ghost"
                    aria-pressed={pinned}
                    aria-label={pinned ? 'Unpin deck' : 'Pin deck'}
                    className="-mt-1 -mr-1 size-9 shrink-0 text-muted-foreground"
                    onClick={(event) => {
                      event.stopPropagation()
                      onPinnedChange(!pinned)
                    }}
                  >
                    <Pin
                      className={cn('size-4', pinned && 'fill-current text-foreground')}
                      aria-hidden
                    />
                  </Button>
                ) : null}
              </div>

              {topics.length > 0 ? (
                <TopicBadges topics={topics.map(({ topic }) => topic)} shown={topicsShown} />
              ) : null}

              <div className="mt-3 flex items-center gap-1.5 text-sm text-muted-foreground">
                <Layers className="size-4" aria-hidden />
                <span className="whitespace-nowrap tabular-nums">{total} cards</span>
                <span aria-hidden>·</span>
                <span
                  className={cn(
                    'truncate tabular-nums',
                    dueNow > 0 && 'font-medium text-foreground',
                  )}
                >
                  {due}
                </span>
                <ChevronDown
                  className={cn(
                    'ml-auto size-4 transition-transform duration-300',
                    isExpanded && 'rotate-180',
                  )}
                  aria-hidden
                />
              </div>

              <ExpandableContent preset="blur-sm">
                <DeckStats summary={summary} tone={tone} now={at} time={time} />
              </ExpandableContent>

              {onStudy ? (
                <Button
                  className="mt-3 h-11 w-full rounded-full"
                  onClick={(event) => {
                    event.stopPropagation()
                    onStudy()
                  }}
                >
                  {action}
                </Button>
              ) : null}
            </div>
          </ExpandableCard>
        </ExpandableTrigger>
      )}
    </Expandable>
  )
}
