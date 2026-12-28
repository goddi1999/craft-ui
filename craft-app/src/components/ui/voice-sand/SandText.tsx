import { useEffect, useRef, useState, type RefObject } from 'react'

import { cn } from '@/lib/utils'

import { LETTER_MS } from './voice-sand.constants'
import type { TextHead } from './voice-sand.types'

type SandTextProps = {
  text: string
  still: boolean
  /** Kept up to date with the place of the newest letter, null when all have arrived. */
  headRef: RefObject<TextHead | null>
}

/** Text whose letters come out of the dust one after the other. */
export function SandText({ text, still, headRef }: SandTextProps) {
  const [shown, setShown] = useState(still ? text.length : 0)
  const newest = useRef<HTMLSpanElement>(null)
  const count = still ? text.length : Math.min(shown, text.length)

  useEffect(() => {
    if (count >= text.length) {
      headRef.current = null
      return
    }
    const letter = newest.current
    headRef.current = letter
      ? { x: letter.offsetLeft + letter.offsetWidth, y: letter.offsetTop + letter.offsetHeight / 2 }
      : { x: 24, y: 32 }
    const timer = window.setTimeout(() => setShown(count + 1), LETTER_MS)
    return () => window.clearTimeout(timer)
  }, [count, headRef, text.length])

  return (
    <span aria-hidden="true">
      {[...text.matchAll(/\S+|\s+/g)].map(({ 0: word, index: start }) => {
        if (!word.trim()) return <span key={start}>{word}</span>
        return (
          <span key={start} className="inline-block">
            {Array.from(word).map((letter, index) => {
              const at = start + index
              return (
                <span
                  key={at}
                  ref={at === count - 1 ? newest : undefined}
                  className={cn(
                    'inline-block transition-[opacity,filter] duration-350 ease-out motion-reduce:transition-none',
                    at < count ? 'opacity-100 blur-none' : 'opacity-0 blur-[5px]',
                  )}
                >
                  {letter}
                </span>
              )
            })}
          </span>
        )
      })}
    </span>
  )
}
