import { cn } from '@/lib/utils'

import type { LipSyncWord } from './buddy-lip-sync.types'

type LipSyncWordsProps = {
  words: readonly LipSyncWord[]
  /** Index of the word being said, -1 before the first. */
  current: number
  onSeek: (seconds: number) => void
  className?: string
}

/** The text, word by word. The one being said is lit; a click on a word goes there. */
export function LipSyncWords({ words, current, onSeek, className }: LipSyncWordsProps) {
  return (
    <p
      data-slot="lip-sync-words"
      className={cn('flex flex-wrap gap-x-0.5 gap-y-1 text-xs leading-5', className)}
    >
      {words.map((word, index) => (
        <button
          key={`${index}-${word.text}`}
          type="button"
          aria-current={index === current ? 'true' : undefined}
          onClick={() => onSeek(word.start)}
          className={cn(
            'rounded-sm px-1 text-muted-foreground outline-none transition-colors duration-100 focus-visible:ring-2 focus-visible:ring-ring',
            index < current && 'text-foreground/80',
            index === current && 'bg-(--lip-accent) text-black',
          )}
        >
          {word.text}
        </button>
      ))}
    </p>
  )
}
