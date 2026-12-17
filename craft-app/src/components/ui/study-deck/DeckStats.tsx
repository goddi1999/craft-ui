import { Brain, CalendarClock, TrendingDown } from 'lucide-react'

import { GlowProgress, type GlowProgressTone } from '@/components/ui/glow-progress'

import type { DeckSummary, DeckTimeFormat } from './study-deck.types'
import { formatDue } from './study-deck.utils'

type DeckStatsProps = {
  summary: DeckSummary
  tone: GlowProgressTone
  now: Date
  time: DeckTimeFormat
}

/** The expanded part: how many cards are still to learn, then three facts a learner asks for. */
export function DeckStats({ summary, tone, now, time }: DeckStatsProps) {
  const { total, learned, recall, nextDue, weakest, dueNow } = summary
  // the meta row already says how many are due; here comes what follows them
  const left = total - learned

  return (
    <div className="space-y-4 pt-1">
      <div>
        <div className="mb-2 text-sm font-medium">
          {left === 0 ? 'All learned' : `${left} left`}
        </div>
        <GlowProgress value={learned} max={Math.max(total, 1)} tone={tone} size="sm" />
      </div>

      <ul className="space-y-2 text-sm">
        <li className="flex items-center gap-2">
          <Brain className="size-4 shrink-0 text-muted-foreground" aria-hidden />
          <span>
            {recall === null ? (
              'No reviews yet'
            ) : (
              <>
                Recall now{' '}
                <strong className="font-semibold tabular-nums">{Math.round(recall * 100)}%</strong>
              </>
            )}
          </span>
        </li>
        <li className="flex items-center gap-2">
          <CalendarClock className="size-4 shrink-0 text-muted-foreground" aria-hidden />
          <span>
            {nextDue
              ? `${dueNow > 0 ? 'Then' : 'Next review'} ${formatDue(nextDue, now, time)}`
              : 'Nothing more scheduled'}
          </span>
        </li>
        {weakest ? (
          <li className="flex items-center gap-2">
            <TrendingDown className="size-4 shrink-0 text-muted-foreground" aria-hidden />
            <span>
              Needs work: <strong className="font-semibold">{weakest.topic}</strong>
              <span className="text-muted-foreground"> · {weakest.lapses} forgotten</span>
            </span>
          </li>
        ) : null}
      </ul>
    </div>
  )
}
